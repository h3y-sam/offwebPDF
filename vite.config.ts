import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import { onRequestPost as activateHandler } from './functions/api/licenses/activate';
import { onRequestPost as verifyHandler } from './functions/api/licenses/verify';
import { onRequestPost as adminGenerateHandler } from './functions/api/licenses/admin/generate';
import { onRequestGet as adminListHandler } from './functions/api/licenses/admin/list';
import { onRequestPost as adminRevokeHandler } from './functions/api/licenses/admin/revoke';
import type { KVNamespaceLike, PagesContext } from './functions/api/licenses/_shared';

const siteConfig = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'siteConfig.json'), 'utf8')
);

const PLACEHOLDER_TOKENS = ['YOURDOMAIN', 'YOUR_EMAIL', 'YOUR_LINKEDIN_SLUG'];

function assertNoPlaceholders(configObj: Record<string, unknown>) {
  const serialized = JSON.stringify(configObj);
  const found = PLACEHOLDER_TOKENS.filter((token) => serialized.includes(token));
  if (found.length > 0) {
    throw new Error(
      `[Build Guard] siteConfig.json still contains placeholder value(s): ${found.join(', ')}. Replace them with your live domain, email, and LinkedIn slug before building for production.`
    );
  }
}

function injectSiteConfigHtml() {
  return {
    name: 'inject-site-config-html',
    configResolved(resolvedConfig: { command: string }) {
      if (resolvedConfig.command === 'build') {
        assertNoPlaceholders(siteConfig);
      }
    },
    transformIndexHtml(html: string) {
      return html
        .replace(/\{\{BRAND_NAME\}\}/g, siteConfig.brandName)
        .replace(/\{\{BASE_URL\}\}/g, siteConfig.baseUrl)
        .replace(/\{\{SUPPORT_EMAIL\}\}/g, siteConfig.supportEmail)
        .replace(/\{\{AUTHOR_NAME\}\}/g, siteConfig.authorName)
        .replace(/\{\{TAGLINE\}\}/g, siteConfig.tagline);
    },
  };
}

function createFileKvShim(kvFilePath: string): KVNamespaceLike {
  const readStore = (): Record<string, string> => {
    try {
      if (!fs.existsSync(kvFilePath)) return {};
      return JSON.parse(fs.readFileSync(kvFilePath, 'utf8'));
    } catch {
      return {};
    }
  };
  const writeStore = (store: Record<string, string>) => {
    fs.mkdirSync(path.dirname(kvFilePath), { recursive: true });
    fs.writeFileSync(kvFilePath, JSON.stringify(store, null, 2), 'utf8');
  };

  return {
    async get(key: string) {
      return readStore()[key] ?? null;
    },
    async put(key: string, value: string) {
      const store = readStore();
      store[key] = value;
      writeStore(store);
    },
    async delete(key: string) {
      const store = readStore();
      delete store[key];
      writeStore(store);
    },
    async list(options?: { prefix?: string; limit?: number; cursor?: string }) {
      const prefix = options?.prefix || '';
      const keys = Object.keys(readStore())
        .filter((k) => k.startsWith(prefix))
        .map((name) => ({ name }));
      return { keys, list_complete: true };
    },
  };
}

function localLicensesDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-licenses-dev-api',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      const kvShim = createFileKvShim(path.resolve(__dirname, '.secrets/local-licenses-kv.json'));
      const secretFile = path.resolve(__dirname, '.secrets/admin-secret.txt');

      const getAdminSecret = () => {
        if (env.ADMIN_SECRET?.trim()) return env.ADMIN_SECRET.trim();
        if (fs.existsSync(secretFile)) return fs.readFileSync(secretFile, 'utf8').trim();
        return undefined;
      };

      const routes: Record<string, { method: string; handler: (ctx: PagesContext) => Promise<Response> }> = {
        '/api/licenses/activate': { method: 'POST', handler: activateHandler },
        '/api/licenses/verify': { method: 'POST', handler: verifyHandler },
        '/api/licenses/admin/generate': { method: 'POST', handler: adminGenerateHandler },
        '/api/licenses/admin/list': { method: 'GET', handler: adminListHandler },
        '/api/licenses/admin/revoke': { method: 'POST', handler: adminRevokeHandler },
      };

      server.middlewares.use(async (req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        const route = routes[reqPath];
        if (!route) return next();

        if (req.method !== route.method) {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, message: 'Method Not Allowed' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const bodyBuf = Buffer.concat(chunks);
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v);
          }

          const webReq = new Request(`http://localhost${req.url || reqPath}`, {
            method: req.method,
            headers,
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : bodyBuf,
          });

          const response = await route.handler({
            request: webReq,
            env: {
              LICENSES_KV: kvShim,
              ADMIN_SECRET: getAdminSecret(),
              LICENSE_SIGNING_SECRET: env.LICENSE_SIGNING_SECRET || 'LOCAL_DEV_SIGNING_SECRET',
            },
          });

          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, message: String(err) }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), injectSiteConfigHtml(), localLicensesDevPlugin(env)],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/pdf-lib')) {
              return 'vendor-pdf-lib';
            }
            if (id.includes('node_modules/pdfjs-dist')) {
              return 'vendor-pdfjs';
            }
            if (id.includes('node_modules/jszip')) {
              return 'vendor-jszip';
            }
          },
        },
      },
    },
  };
});
