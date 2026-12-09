import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');

const seoRoutes = JSON.parse(fs.readFileSync(path.join(rootDir, 'seoRoutes.json'), 'utf8'));
const toolGuides = JSON.parse(fs.readFileSync(path.join(rootDir, 'toolGuides.json'), 'utf8'));
const blogPosts = JSON.parse(fs.readFileSync(path.join(rootDir, 'blogPosts.json'), 'utf8'));
const templateHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const navHeaderHtml = `<header class="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between border-b border-slate-200">
        <a href="/" class="text-xl font-bold text-slate-900">PDFXpert</a>
        <nav aria-label="Primary Navigation" class="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
          <a href="/">Home</a>
          <a href="/tools">All PDF Tools</a>
          <a href="/tools/merge">Merge PDF</a>
          <a href="/tools/compress">Compress PDF</a>
          <a href="/blog">Guides &amp; Blog</a>
          <a href="/how-it-works">How It Works</a>
          <a href="/about">About</a>
          <a href="/privacy">Privacy</a>
          <a href="/contact">Contact</a>
        </nav>
      </header>`;

function buildRelatedLinks(currentRoute) {
  const entries = Object.entries(seoRoutes).filter(
    ([route, meta]) => route !== currentRoute && route.startsWith('/tools/') && meta.inSitemap
  );
  const currentCategory = seoRoutes[currentRoute]?.category;
  const sameCategory = entries.filter(([, meta]) => meta.category === currentCategory).slice(0, 5);
  const others = entries.filter(([, meta]) => meta.category !== currentCategory).slice(0, Math.max(0, 8 - sameCategory.length));
  return [...sameCategory, ...others]
    .map(([route, meta]) => `<li><a href="${route}" class="font-semibold text-rose-600">${escapeHtml(meta.h1)}</a> — ${escapeHtml(meta.description)}</li>`)
    .join('\n          ');
}

function buildTrustBody(route, meta) {
  const trustLinks = `<p class="text-sm text-slate-600">Explore our <a href="/tools" class="text-rose-600 underline">All PDF Tools</a> directory, read our <a href="/blog" class="text-rose-600 underline">Guides &amp; Blog</a>, or review <a href="/about" class="text-rose-600 underline">About</a>, <a href="/how-it-works" class="text-rose-600 underline">How It Works</a>, <a href="/privacy" class="text-rose-600 underline">Privacy Policy</a>, <a href="/terms" class="text-rose-600 underline">Terms of Service</a>, and <a href="/contact" class="text-rose-600 underline">Contact</a>.</p>`;

  if (route === '/about') {
    return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">PDFXpert is an open, browser-native PDF and document toolkit created by developer h3y.sam to give individuals, students, freelancers, and privacy-conscious teams a fast offline alternative to upload-based PDF websites.</p>
        <h2 class="text-2xl font-bold text-slate-900">Why Zero-Upload Architecture Matters</h2>
        <p class="text-sm text-slate-600">Conventional online PDF converters upload your contracts, tax returns, identity documents, and medical records to remote cloud servers. Using modern JavaScript, WebAssembly, HTML5 Canvas, and isolated WebWorkers, PDFXpert performs merging, splitting, compression, interactive form creation, visual comparison, and passport photo tiling locally inside your browser sandboxed RAM. Nothing leaves your computer, tablet, or phone.</p>
        <h2 class="text-2xl font-bold text-slate-900">Open-Source Foundations &amp; Core Commitments</h2>
        <p class="text-sm text-slate-600">Built with React, TypeScript, pdf-lib, pdfjs-dist, JSZip, and Tesseract.js, PDFXpert is installable as an offline Progressive Web App across Windows, macOS, Linux, iOS, and Android. We clearly document every external static asset fetch—including fonts, worker bundles, and first-run OCR language files—so technical users can audit network requests with full confidence.</p>
        ${trustLinks}
      </main>
    </div>`;
  }

  if (route === '/how-it-works') {
    return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        <h2 class="text-2xl font-bold text-slate-900">Verify Zero Uploads in Browser DevTools</h2>
        <ol class="list-decimal pl-5 space-y-2 text-sm text-slate-600">
          <li>Open any tool such as Merge PDF or Compress PDF and press F12 to open DevTools Network inspection.</li>
          <li>Check Preserve log, clear existing requests, and drop a test PDF into the tool.</li>
          <li>Confirm zero POST or PUT document upload requests occur—all outputs generate from local blob URLs in browser memory.</li>
          <li>Switch Network throttling to Offline after page load and verify core tools continue running without internet access.</li>
        </ol>
        <h2 class="text-2xl font-bold text-slate-900">Honest Transparency Audit</h2>
        <p class="text-sm text-slate-600">User documents never leave your device. Static UI scripts, fonts, and pdf.worker.min.mjs load from CDNs so tools can run locally. OCR PDF downloads Tesseract English traineddata on first use, then executes OCR locally in browser memory. AI PDF Chat uses deterministic local text extraction and keyword scoring without external LLM APIs. Visual redaction boxes cover content visually; rasterize via PDF to JPG and JPG to PDF to remove underlying vector text.</p>
        ${trustLinks}
      </main>
    </div>`;
  }

  if (route === '/contact') {
    return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        <h2 class="text-2xl font-bold text-slate-900">Direct Email Support &amp; Security Inquiries</h2>
        <p class="text-sm text-slate-600">Send support questions, privacy audit inquiries, takedown notices, licensing requests, or security disclosures directly to <a href="mailto:support@pdfxpert.pages.dev" class="text-rose-600 underline font-semibold">support@pdfxpert.pages.dev</a>. When reporting a browser bug, please include your operating system, browser version, and steps to reproduce—never attach confidential PDFs or private personal scans to support emails.</p>
        <h2 class="text-2xl font-bold text-slate-900">GitHub Issues &amp; Open Feature Requests</h2>
        <p class="text-sm text-slate-600">You can also report rendering bugs, inspect source commits, or suggest new client-side tools publicly on <a href="https://github.com/h3y-sam/PDFXpert/issues" class="text-rose-600 underline font-semibold">github.com/h3y-sam/PDFXpert/issues</a>. Please note that because PDFXpert never uploads or retains user documents on remote servers, our team has zero access to past browser sessions and cannot recover deleted or unsaved local files.</p>
        <h2 class="text-2xl font-bold text-slate-900">What to Include When Reporting a Bug</h2>
        <p class="text-sm text-slate-600">Helpful bug reports specify whether the issue occurred on desktop or mobile, which PDF tool was open (such as Merge PDF, Compress PDF, Passport Photo Sheet Maker, or Fillable Form Builder), approximate file size in megabytes, and any message shown in the Browser DevTools Console. That helps us reproduce client-side memory or rendering edge cases quickly without needing your private PDF.</p>
        ${trustLinks}
      </main>
    </div>`;
  }

  if (route === '/terms') {
    return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        <h2 class="text-2xl font-bold text-slate-900">Client-Side Software Scope &amp; Lawful Use</h2>
        <p class="text-sm text-slate-600">PDFXpert provides browser-based document utilities executed locally on your own hardware. Because documents remain strictly in your browser memory, you retain sole ownership, custody, and backup responsibility for every file processed. You agree to use tools such as Unlock PDF, Redact PDF, Sign PDF, and OCR PDF only on documents you own or are legally authorized to modify.</p>
        <h2 class="text-2xl font-bold text-slate-900">Redaction Verification &amp; Warranty Disclaimer</h2>
        <p class="text-sm text-slate-600">Always inspect exported PDFs in a viewer before submitting legal, medical, financial, or regulatory records. Visual redaction rectangles overlay page content without stripping underlying vector text streams unless you flatten or rasterize the PDF via PDF to JPG and JPG to PDF. PDFXpert is provided as is without warranties of uninterrupted availability or freedom from device memory limits.</p>
        ${trustLinks}
      </main>
    </div>`;
  }

  return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
        <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        <h2 class="text-2xl font-bold text-slate-900">Zero Cloud Document Uploads</h2>
        <p class="text-sm text-slate-600">PDFXpert executes PDF merging, splitting, compression, OCR, electronic signing, redaction, interactive form building, visual diff comparison, and universal format conversions locally inside your web browser using WebAssembly, HTML5 Canvas, and isolated WebWorkers. Unlike traditional cloud PDF websites, your confidential contracts, tax forms, medical records, and personal scans are never transmitted across the internet or stored on any third-party server.</p>
        <h2 class="text-2xl font-bold text-slate-900">Static Assets, Offline Operation &amp; Local Memory Cleanup</h2>
        <p class="text-sm text-slate-600">To run locally, your browser fetches static application scripts, fonts, worker modules, and—only when using OCR PDF—Tesseract English language models. User documents stay strictly in temporary browser RAM during processing, download directly from local blob URLs, and are released automatically when you close or refresh the browser tab.</p>
        ${trustLinks}
      </main>
    </div>`;
}

function buildBlogIndexBody(meta) {
  const cards = blogPosts
    .map(
      (post) => `<article class="space-y-2 border-b border-slate-200 pb-6">
          <p class="text-xs font-bold uppercase text-rose-600">${escapeHtml(post.category)} • ${escapeHtml(post.readTime)}</p>
          <h2 class="text-2xl font-bold text-slate-900"><a href="/blog/${post.slug}">${escapeHtml(post.h1)}</a></h2>
          <p class="text-sm text-slate-600">${escapeHtml(post.description)}</p>
          <p class="text-xs font-bold"><a href="/blog/${post.slug}" class="text-rose-600 underline">Read Full Guide</a> • <a href="${post.primaryTool.to}" class="text-slate-700 underline">${escapeHtml(post.primaryTool.label)}</a></p>
        </article>`
    )
    .join('\n        ');

  return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <header class="space-y-3">
          <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
          <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
        </header>
        <section class="space-y-6">
        ${cards}
        </section>
      </main>
    </div>`;
}

function buildBlogPostBody(post) {
  const sectionsHtml = post.sections
    .map(
      (s) => `<section class="space-y-3">
          <h2 class="text-2xl font-bold text-slate-900">${escapeHtml(s.heading)}</h2>
          ${s.paragraphs.map((p) => `<p class="text-sm text-slate-600">${escapeHtml(p)}</p>`).join('\n          ')}
        </section>`
    )
    .join('\n        ');

  const linksHtml = post.relatedLinks
    .map((l) => `<li><a href="${l.to}" class="text-rose-600 font-semibold underline">${escapeHtml(l.label)}</a></li>`)
    .join('\n          ');

  return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs font-semibold text-slate-600">
          <a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtml(post.category)}</span>
        </nav>
        <article class="space-y-6">
          <header class="space-y-3">
            <p class="text-xs font-bold uppercase text-rose-600">${escapeHtml(post.category)} • ${escapeHtml(post.publishedAt)} • ${escapeHtml(post.readTime)}</p>
            <h1 class="text-4xl font-black text-slate-900">${escapeHtml(post.h1)}</h1>
            <p class="text-base text-slate-700">${escapeHtml(post.description)}</p>
          </header>
          ${sectionsHtml}
          <section class="border-t border-slate-200 pt-6 space-y-3">
            <h2 class="text-xl font-bold text-slate-900">Related Tools &amp; Guides</h2>
            <ul class="space-y-2 text-sm">
              ${linksHtml}
            </ul>
          </section>
        </article>
      </main>
    </div>`;
}

function buildRouteBody(route, meta) {
  if (route === '/tools') {
    const allToolItems = Object.entries(seoRoutes)
      .filter(([r]) => r.startsWith('/tools/'))
      .map(([r, m]) => `<li><a href="${r}" class="font-bold text-rose-600">${escapeHtml(m.h1)}</a> — ${escapeHtml(m.description)}</li>`)
      .join('\n          ');

    return `<div id="root">${navHeaderHtml}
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

  if (['/about', '/how-it-works', '/contact', '/terms', '/privacy'].includes(route)) {
    return buildTrustBody(route, meta);
  }

  if (route === '/blog') {
    return buildBlogIndexBody(meta);
  }

  if (route.startsWith('/blog/')) {
    const slug = route.replace('/blog/', '');
    const post = blogPosts.find((p) => p.slug === slug);
    if (post) return buildBlogPostBody(post);
  }

  const guide = toolGuides[route];
  if (guide) {
    const stepsHtml = guide.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('\n            ');
    const useCasesHtml = guide.useCases.map((u) => `<li>${escapeHtml(u)}</li>`).join('\n            ');
    const faqsHtml = guide.faqs
      .map((f) => `<div class="space-y-1"><h3 class="font-bold text-slate-900 text-sm">${escapeHtml(f.q)}</h3><p class="text-sm text-slate-600">${escapeHtml(f.a)}</p></div>`)
      .join('\n            ');
    const relatedToolsHtml = guide.relatedTools
      .map((rt) => `<li><a href="${rt.to}" class="font-semibold text-rose-600 underline">${escapeHtml(rt.label)}</a></li>`)
      .join('\n            ');
    const relatedGuidesHtml = guide.relatedGuides
      .map((rg) => `<li><a href="${rg.to}" class="font-semibold text-rose-600 underline">${escapeHtml(rg.label)}</a></li>`)
      .join('\n            ');

    return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs font-semibold text-slate-600">
          <a href="/">Home</a> / <a href="/tools">Tools</a> / <span>${escapeHtml(meta.category)}</span>
        </nav>
        <section class="space-y-4">
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-700">100% Client-Side Privacy • ${escapeHtml(meta.category)}</p>
          <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
          <p class="text-base text-slate-700">${escapeHtml(guide.intro)}</p>
        </section>
        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-slate-900">${escapeHtml(guide.howToTitle)}</h2>
          <ol class="list-decimal pl-5 space-y-2 text-sm text-slate-600">
            ${stepsHtml}
          </ol>
        </section>
        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-slate-900">Common Use Cases</h2>
          <ul class="list-disc pl-5 space-y-2 text-sm text-slate-600">
            ${useCasesHtml}
          </ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-bold text-slate-900">Limits, Browser Support &amp; Tips</h2>
          <p class="text-sm text-slate-600">${escapeHtml(guide.limitsAndTips)}</p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-bold text-slate-900">Why Offline vs Cloud PDF Tools</h2>
          <p class="text-sm text-slate-600">${escapeHtml(guide.offlineVsCloud)} <a href="/how-it-works" class="text-rose-600 underline">Verify zero uploads in DevTools</a>.</p>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${faqsHtml}
          </div>
        </section>
        <section class="space-y-3 border-t border-slate-200 pt-6">
          <h2 class="text-xl font-bold text-slate-900">Related Offline PDF Tools &amp; Guides</h2>
          <ul class="space-y-2 text-sm">
            ${relatedToolsHtml}
            ${relatedGuidesHtml}
          </ul>
        </section>
      </main>
    </div>`;
  }

  const relatedLinksHtml = buildRelatedLinks(route);
  return `<div id="root">${navHeaderHtml}
      <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs font-semibold text-slate-600">
          <a href="/">Home</a> / <a href="/tools">Tools</a> / <span>${escapeHtml(meta.category)}</span>
        </nav>
        <section class="space-y-4">
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-700">100% Client-Side Privacy • ${escapeHtml(meta.category)}</p>
          <h1 class="text-4xl font-black text-slate-900">${escapeHtml(meta.h1)}</h1>
          <p class="text-base text-slate-700">${escapeHtml(meta.description)}</p>
          <p class="text-sm text-slate-600">${escapeHtml(meta.summary)} Unlike cloud PDF websites that upload sensitive files to remote servers, PDFXpert processes documents locally inside your browser using WebAssembly and WebWorkers.</p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-bold text-slate-900">How This Offline Browser Tool Works</h2>
          <p class="text-sm text-slate-600">Select or drag your file directly from your computer or phone, configure tool settings, and download the finished document straight from browser RAM. Verify zero uploads anytime on our <a href="/how-it-works" class="text-rose-600 underline">How It Works</a> page or browse our <a href="/blog" class="text-rose-600 underline">PDF Privacy Guides</a>.</p>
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
  if (route.startsWith('/blog/')) {
    const slug = route.replace('/blog/', '');
    const post = blogPosts.find((p) => p.slug === slug);
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: meta.h1,
            description: meta.description,
            datePublished: post?.publishedAt || '2026-12-09',
            author: { '@type': 'Organization', name: 'PDFXpert' },
            mainEntityOfPage: meta.canonical,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pdfxpert.pages.dev/' },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pdfxpert.pages.dev/blog' },
              { '@type': 'ListItem', position: 3, name: meta.h1 },
            ],
          },
        ],
      },
      null,
      2
    );
  }

  const graph = [
    {
      '@type': 'WebApplication',
      name: meta.h1,
      url: meta.canonical,
      description: meta.description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pdfxpert.pages.dev/' },
        ...(route.startsWith('/tools/')
          ? [
              { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://pdfxpert.pages.dev/tools' },
              { '@type': 'ListItem', position: 3, name: meta.h1 },
            ]
          : [{ '@type': 'ListItem', position: 2, name: meta.h1 }]),
      ],
    },
  ];

  const guide = toolGuides[route];
  if (guide && Array.isArray(guide.faqs) && guide.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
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
