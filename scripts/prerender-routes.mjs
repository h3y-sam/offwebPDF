import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const routesPath = path.join(rootDir, 'seoRoutes.json');

const seoRoutes = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
const templateHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRelatedLinks(currentRoute) {
  const entries = Object.entries(seoRoutes).filter(
    ([route, meta]) => route !== currentRoute && route !== '/' && meta.inSitemap
  );
  const currentCategory = seoRoutes[currentRoute]?.category;
  const sameCategory = entries.filter(([, meta]) => meta.category === currentCategory).slice(0, 6);
  const others = entries.filter(([, meta]) => meta.category !== currentCategory).slice(0, Math.max(0, 8 - sameCategory.length));
  return [...sameCategory, ...others]
    .map(([route, meta]) => `<li><a href="${route}" class="font-semibold text-rose-600">${escapeHtml(meta.h1)}</a> — ${escapeHtml(meta.description)}</li>`)
    .join('\n          ');
}

function buildRouteBody(route, meta) {
  const relatedLinksHtml = buildRelatedLinks(route);
  const isDirectory = route === '/tools';
  const isPrivacy = route === '/privacy';

  if (isDirectory) {
    const allToolItems = Object.entries(seoRoutes)
      .filter(([r]) => r.startsWith('/tools/'))
      .map(([r, m]) => `<li><a href="${r}" class="font-bold text-rose-600">${escapeHtml(m.h1)}</a> — ${escapeHtml(m.description)}</li>`)
      .join('\n          ');

    return `<div id="root">
      <header class="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between border-b border-slate-200">
        <a href="/" class="text-xl font-bold text-slate-900">PDFXpert</a>
        <nav aria-label="Primary Navigation" class="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
          <a href="/">Home</a>
          <a href="/tools/merge">Merge PDF</a>
          <a href="/tools/compress">Compress PDF</a>
          <a href="/tools/edit-pdf">Edit PDF</a>
          <a href="/tools/chat-pdf">AI PDF Chat</a>
          <a href="/privacy">Privacy Policy</a>
        </nav>
      </header>
      <main class="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <section class="space-y-4">
          <p class="text-xs font-bold uppercase tracking-wider text-rose-600">Full Document Power Suite</p>
          <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
          <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
          <p class="text-sm text-slate-600">${escapeHtml(meta.summary)} Every tool below processes documents directly in browser RAM with zero server transmission, instant exports, and offline PWA support.</p>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-bold text-slate-900">Complete Client-Side PDF Tool Directory</h2>
          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          ${allToolItems}
          </ul>
        </section>
      </main>
    </div>`;
  }

  if (isPrivacy) {
    return `<div id="root">
      <header class="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between border-b border-slate-200">
        <a href="/" class="text-xl font-bold text-slate-900">PDFXpert</a>
        <nav aria-label="Primary Navigation" class="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
          <a href="/">Home</a>
          <a href="/tools">All PDF Tools</a>
          <a href="/tools/merge">Merge PDF</a>
          <a href="/tools/compress">Compress PDF</a>
          <a href="/tools/edit-pdf">Edit PDF</a>
        </nav>
      </header>
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        <h2 class="text-2xl font-bold text-slate-900">Zero Cloud File Uploads</h2>
        <p class="text-sm text-slate-600">PDFXpert executes PDF merging, splitting, compression, OCR, electronic signing, redaction, interactive form building, and universal format conversions locally inside your web browser using WebAssembly and isolated WebWorkers. Unlike traditional cloud PDF websites, your confidential contracts, tax forms, medical records, and personal scans are never transmitted across the internet or stored on any third-party server.</p>
        <h2 class="text-2xl font-bold text-slate-900">Offline Operation and Local Memory Cleanup</h2>
        <p class="text-sm text-slate-600">When you open a file in any PDFXpert workspace, the browser reads the bytes directly into temporary local RAM and generates output downloads via local object URLs. As soon as you close or refresh the browser tab, temporary document buffers are released automatically by your browser engine. Because PDFXpert installs as a Progressive Web App with a local service worker cache, you can disconnect from Wi-Fi or switch into airplane mode and keep working securely.</p>
        <h2 class="text-2xl font-bold text-slate-900">Browser Preferences and Optional Pro Licensing</h2>
        <p class="text-sm text-slate-600">PDFXpert does not require user registration, accounts, or server-side tracking cookies to use its core tools. Only non-document preferences such as your light or dark theme selection and optional offline license activation details remain inside your browser localStorage on your own device. Explore our <a href="/tools" class="text-rose-600 underline">complete PDF tool suite</a>, try <a href="/tools/merge" class="text-rose-600 underline">Merge PDF</a>, <a href="/tools/compress" class="text-rose-600 underline">Compress PDF</a>, or <a href="/tools/redact-pdf" class="text-rose-600 underline">Redact PDF</a>.</p>
      </main>
    </div>`;
  }

  return `<div id="root">
      <header class="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between border-b border-slate-200">
        <a href="/" class="text-xl font-bold text-slate-900">PDFXpert</a>
        <nav aria-label="Primary Navigation" class="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
          <a href="/">Home</a>
          <a href="/tools">All PDF Tools</a>
          <a href="/tools/merge">Merge PDF</a>
          <a href="/tools/compress">Compress PDF</a>
          <a href="/tools/edit-pdf">Edit PDF</a>
          <a href="/privacy">Privacy Policy</a>
        </nav>
      </header>
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs font-semibold text-slate-600">
          <a href="/">Home</a> / <a href="/tools">Tools</a> / <span>${escapeHtml(meta.category)}</span>
        </nav>
        <section class="space-y-4">
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-700">100% Client-Side Privacy Guaranteed • ${escapeHtml(meta.category)}</p>
          <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
          <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
          <p class="text-sm text-slate-600">${escapeHtml(meta.summary)} Unlike cloud PDF websites that upload sensitive files to remote servers, PDFXpert processes every byte locally inside your browser using WebAssembly and WebWorkers.</p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-bold text-slate-900">How This Offline Browser Tool Works</h2>
          <ol class="list-decimal pl-5 space-y-2 text-sm text-slate-600">
            <li>Select or drag and drop your document directly from your device without waiting for network uploads.</li>
            <li>Adjust tool options and run local in-browser WebAssembly processing at native hardware speed.</li>
            <li>Download your finished output immediately as a local memory blob with zero watermarks or server retention.</li>
          </ol>
          <p class="text-sm text-slate-600">Works offline once cached via our Progressive Web App service worker. Learn more about our zero-upload guarantee on our <a href="/privacy" class="text-rose-600 underline">Privacy Policy</a> page.</p>
        </section>
        <section class="space-y-3 border-t border-slate-200 pt-6">
          <h2 class="text-xl font-bold text-slate-900">Related Offline PDF Tools</h2>
          <ul class="space-y-2 text-sm">
          ${relatedLinksHtml}
          </ul>
        </section>
      </main>
    </div>`;
}

function buildJsonLd(route, meta) {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: meta.h1,
        url: meta.canonical,
        description: meta.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All (Web, Windows, macOS, Linux, iOS, Android)',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://pdfxpert.pages.dev/',
          },
          ...(route !== '/tools' && route !== '/privacy'
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Tools',
                  item: 'https://pdfxpert.pages.dev/tools',
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: meta.h1,
                  item: meta.canonical,
                },
              ]
            : [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: meta.h1,
                  item: meta.canonical,
                },
              ]),
        ],
      },
    ],
  };
  return JSON.stringify(schema, null, 2);
}

let generatedCount = 0;

for (const [route, meta] of Object.entries(seoRoutes)) {
  if (route === '/') continue;

  let html = templateHtml;
  const escapedTitle = escapeHtml(meta.title);
  const escapedDesc = escapeHtml(meta.description);
  const escapedCanonical = escapeHtml(meta.canonical);

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapedDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapedCanonical}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapedCanonical}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapedDesc}" />`
  );
  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${escapedCanonical}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapedDesc}" />`
  );
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${buildJsonLd(route, meta)}\n    </script>`
  );
  const rootRegex = /<!-- PRERENDER_ROOT_START -->[\s\S]*?<!-- PRERENDER_ROOT_END -->/;
  if (!rootRegex.test(html)) {
    throw new Error('PRERENDER_ROOT markers not found in dist/index.html');
  }
  html = html.replace(
    rootRegex,
    `<!-- PRERENDER_ROOT_START -->\n    ${buildRouteBody(route, meta)}\n    <!-- PRERENDER_ROOT_END -->`
  );

  const relPath = route.replace(/^\//, '') + '.html';
  const outPath = path.join(distDir, relPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  generatedCount += 1;
}

// Generate synchronized sitemap.xml into both public/ and dist/
const today = '2026-12-09';
const sitemapUrls = Object.entries(seoRoutes)
  .filter(([, meta]) => meta.inSitemap)
  .map(([, meta]) => {
    return `  <url>\n    <loc>${meta.canonical}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${meta.changefreq || 'weekly'}</changefreq>\n    <priority>${meta.priority || '0.8'}</priority>\n  </url>`;
  })
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Prerendered ${generatedCount} static HTML routes and updated sitemap.xml.`);
