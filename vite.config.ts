import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), injectSiteConfigHtml()],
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
    },
  };
});
