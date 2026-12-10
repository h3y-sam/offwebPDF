import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'vite';

const rootDir = process.cwd();
const PORT = 3106;
const CDP_PORT = 9237;
const BASE_URL = `http://localhost:${PORT}`;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge binary for headless browser tests.');
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout calling ${method}`));
      }, 20000);
      this.pending.set(id, {
        resolve: (val) => { clearTimeout(timer); resolve(val); },
        reject: (err) => { clearTimeout(timer); reject(err); },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalAsync(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Unknown browser eval exception';
      throw new Error(desc);
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function collectAllRoutes() {
  const appSrc = fs.readFileSync(path.join(rootDir, 'App.tsx'), 'utf8');
  const routeSet = new Set();
  for (const m of appSrc.matchAll(/<Route\s+path="([^"]+)"/g)) {
    const r = m[1];
    if (r === '*' || r.includes('*') || r.includes(':')) continue;
    routeSet.add(r);
  }
  const blogPosts = JSON.parse(fs.readFileSync(path.join(rootDir, 'blogPosts.json'), 'utf8'));
  for (const post of blogPosts) {
    routeSet.add(`/blog/${post.slug}`);
  }
  return [...routeSet];
}

async function main() {
  const chromeBin = findChrome();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'offwebpdf-cdp-'));
  const kvBackupPath = path.join(rootDir, '.secrets', 'local-licenses-kv.json');
  const hadKvBefore = fs.existsSync(kvBackupPath);
  const prevKvContent = hadKvBefore ? fs.readFileSync(kvBackupPath, 'utf8') : null;

  console.log('1) Starting Vite test server on port', PORT, '...');
  const viteServer = await createServer({
    server: { port: PORT, strictPort: true },
    logLevel: 'silent',
  });
  await viteServer.listen();
  console.log('   Vite ready at', BASE_URL);

  console.log('2) Launching headless browser...');
  const chromeProc = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-allow-origins=*',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1280,800',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  let chromeStderr = '';
  chromeProc.stderr?.on('data', (d) => {
    if (chromeStderr.length < 2000) chromeStderr += d.toString();
  });

  let client;
  try {
    let targets;
    try {
      targets = await waitForJson(`http://127.0.0.1:${CDP_PORT}/json/list`, 20000);
      console.log('   CDP targets found:', targets.length);
    } catch (e) {
      throw new Error(`${e.message} (chrome stderr: ${chromeStderr.slice(0, 500)})`);
    }
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Could not obtain Chrome DevTools WebSocket URL');
    }

    client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();
    await client.send('Runtime.enable');
    await client.send('Page.enable');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    console.log('   Navigating to', BASE_URL);
    await client.send('Page.navigate', { url: `${BASE_URL}/` });

    // Wait for initial React mount (wait for React-rendered search bar, allowing cold Vite CSS compile)
    try {
      await client.evalAsync(`new Promise((resolve, reject) => {
        const deadline = Date.now() + 30000;
        const tick = () => {
          if (document.querySelector('input[aria-label="Search PDF tools"]') && document.querySelector('header')) return resolve(true);
          if (Date.now() > deadline) return reject(new Error('Initial React mount timeout: ' + document.body.innerText.slice(0, 200)));
          setTimeout(tick, 100);
        };
        tick();
      })`);
    } catch (e) {
      const errs = client.events.filter((ev) => ev.method === 'Runtime.exceptionThrown').map((ev) => ev.params?.exceptionDetails?.exception?.description || ev.params?.exceptionDetails?.text);
      throw new Error(`${e.message} | exceptions: ${JSON.stringify(errs)}`);
    }

    // Check Header UI layout at 1280x800 (zero right-edge clipping)
    const layoutCheck = await client.evalAsync(`(() => {
      const docOverflow = document.documentElement.scrollWidth > window.innerWidth;
      const header = document.querySelector('header');
      const headerRect = header.getBoundingClientRect();
      const clipped = [];
      for (const el of header.querySelectorAll('a, button')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > window.innerWidth + 1 || r.left < -1) {
          clipped.push({ text: el.textContent.trim(), left: r.left, right: r.right });
        }
      }
      const navEl = header.querySelector('nav');
      const actionsEl = header.querySelector(':scope > div > div > div:last-child');
      const navOverlap =
        navEl && actionsEl
          ? navEl.getBoundingClientRect().right > actionsEl.getBoundingClientRect().left - 4
          : false;
      return {
        docOverflow,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        headerHeight: headerRect.height,
        clipped,
        navOverlap,
      };
    })()`);

    if (layoutCheck.docOverflow || layoutCheck.clipped.length > 0 || layoutCheck.navOverlap) {
      throw new Error(`Header/viewport overflow or overlap detected: ${JSON.stringify(layoutCheck)}`);
    }
    console.log('   [PASS] Desktop 1280x800 header & viewport fit cleanly (0 clipped controls)');

    // Check Mobile 375x812 Home UI layout & interactive elements (search tray, category pill, FAQ accordion)
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    const mobileCheck = await client.evalAsync(`(async () => {
      const scrollW = document.documentElement.scrollWidth;
      const innerW = window.innerWidth;
      const header = document.querySelector('header');
      const clipped = [];
      for (const el of header.querySelectorAll('a, button')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > innerW + 1 || r.left < -1) clipped.push(el.textContent.trim());
      }
      const searchInput = document.querySelector('input[aria-label="Search PDF tools"]');
      if (!searchInput) throw new Error('Missing mobile search input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(searchInput, 'merge');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 80));
      const hasTray = document.body.innerText.includes('View all');
      setter.call(searchInput, '');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));

      const faqBtn = document.querySelector('button[aria-expanded]');
      const expandedBefore = faqBtn?.getAttribute('aria-expanded');
      faqBtn?.click();
      await new Promise(r => setTimeout(r, 50));
      const expandedAfter = faqBtn?.getAttribute('aria-expanded');
      return { scrollW, innerW, clipped, hasTray, expandedBefore, expandedAfter };
    })()`);
    if (mobileCheck.scrollW > mobileCheck.innerW || mobileCheck.clipped.length > 0 || !mobileCheck.hasTray || mobileCheck.expandedBefore === mobileCheck.expandedAfter) {
      throw new Error(`Mobile 375x812 UI check failed: ${JSON.stringify(mobileCheck)}`);
    }
    console.log('   [PASS] Mobile 375x812 layout, instant search tray, and FAQ accordion passed (0 overflow)');

    // Restore desktop viewport for full route sweep
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Route accessibility sweep across ALL App routes
    const routes = collectAllRoutes();
    console.log(`3) Testing accessibility & lazy-chunk rendering of all ${routes.length} routes...`);

    const exceptions = [];
    const checkRoute = async (route) => {
      const prevExceptions = client.events.filter((e) => e.method === 'Runtime.exceptionThrown').length;
      const res = await client.evalAsync(`(async () => {
        window.history.pushState({}, '', ${JSON.stringify(route)});
        window.dispatchEvent(new PopStateEvent('popstate'));
        const deadline = Date.now() + 12000;
        while (Date.now() < deadline) {
          const h1 = document.querySelector('main h1');
          const spinner = document.body.innerText.includes('Loading tool...');
          if (h1 && h1.textContent.trim().length > 0 && !spinner) {
            const text = document.body.innerText;
            return {
              route: ${JSON.stringify(route)},
              h1: h1.textContent.trim(),
              is404: text.includes('Page not found'),
              isBoundaryError: text.includes('Something went wrong'),
            };
          }
          await new Promise(r => setTimeout(r, 60));
        }
        return { route: ${JSON.stringify(route)}, timeout: true, bodySnippet: document.body.innerText.slice(0, 200) };
      })()`);

      const newExceptions = client.events.filter((e) => e.method === 'Runtime.exceptionThrown').slice(prevExceptions);
      if (newExceptions.length > 0) {
        exceptions.push({ route, exceptions: newExceptions.map((e) => e.params?.exceptionDetails?.text || 'error') });
      }
      if (res.timeout || res.is404 || res.isBoundaryError) {
        throw new Error(`Route ${route} failed: ${JSON.stringify(res)}`);
      }
      return res;
    };

    for (const route of routes) {
      await checkRoute(route);
    }
    if (exceptions.length > 0) {
      throw new Error(`Runtime exceptions encountered on routes: ${JSON.stringify(exceptions)}`);
    }
    console.log(`   [PASS] All ${routes.length} routes rendered cleanly with valid <h1>, zero 404s, and zero runtime errors!`);

    // Also do a direct hard navigation check on /admin to prove direct URL load works cleanly
    await client.send('Page.navigate', { url: `${BASE_URL}/admin` });
    await client.evalAsync(`new Promise((resolve, reject) => {
      const deadline = Date.now() + 10000;
      const tick = () => {
        const h1 = document.querySelector('main h1');
        if (h1 && h1.textContent.includes('Customer Activation Code Generator')) return resolve(true);
        if (Date.now() > deadline) return reject(new Error('Direct /admin load failed: ' + document.body.innerText.slice(0, 150)));
        setTimeout(tick, 80);
      };
      tick();
    })`);
    console.log('   [PASS] Direct hard navigation to /admin loads Owner Key Studio cleanly!');

    // Part 4: Execute ALL real PDF logic in browser context (real pdf-lib, pdf.worker, canvas, RC4 encrypt, unlock, redaction!)
    console.log('4) Executing real PDF operations inside Chromium against services/pdfService.ts...');
    const localOwnerToken = fs.existsSync(path.join(rootDir, '.secrets', 'owner-signing-key.jwk'))
      ? execFileSync(process.execPath, ['scripts/license-cli.mjs', 'sign-owner', '--tier=enterprise', '--label=QA'], { encoding: 'utf8' }).trim()
      : '';
    const pdfResults = await client.evalAsync(`(async () => {
      const { PDFDocument, StandardFonts, rgb } = await import('/node_modules/pdf-lib/dist/pdf-lib.esm.js');
      const svc = await import('/services/pdfService.ts');

      async function makeSamplePdf(title, bodyText) {
        const doc = await PDFDocument.create();
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const p1 = doc.addPage([400, 600]);
        p1.drawText(title + ' Page 1', { x: 40, y: 500, size: 18, font, color: rgb(0, 0, 0) });
        const p2 = doc.addPage([400, 600]);
        p2.drawText(bodyText + ' SECRET_REDACT_TOKEN', { x: 40, y: 500, size: 16, font, color: rgb(0, 0, 0) });
        const bytes = await doc.save();
        return new File([bytes], title + '.pdf', { type: 'application/pdf' });
      }

      async function makeSampleFormPdf() {
        const doc = await PDFDocument.create();
        const page = doc.addPage([400, 400]);
        const form = doc.getForm();
        const tf = form.createTextField('username');
        tf.setText('Sachin');
        tf.addToPage(page, { x: 50, y: 300, width: 200, height: 30 });
        return new File([await doc.save()], 'form.pdf', { type: 'application/pdf' });
      }

      async function makeCanvasImageFile(name, mimeType) {
        const c = document.createElement('canvas');
        c.width = 120;
        c.height = 80;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(0, 0, 120, 80);
        const blob = await new Promise((res) => c.toBlob(res, mimeType, 0.9));
        return new File([blob], name, { type: mimeType });
      }

      const fileA = await makeSamplePdf('DocA', 'AlphaText');
      const fileB = await makeSamplePdf('DocB', 'BetaText');
      const formFile = await makeSampleFormPdf();
      const pngFile = await makeCanvasImageFile('test.png', 'image/png');
      const jpgFile = await makeCanvasImageFile('test.jpg', 'image/jpeg');

      // 1. getPageCount
      const pageCount = await svc.getPageCount(fileA);
      if (pageCount !== 2) throw new Error('getPageCount failed: ' + pageCount);

      // 2. mergePDFs
      const mergedBytes = await svc.mergePDFs([{ file: fileA, rotation: 0 }, { file: fileB, rotation: 90 }]);
      const mergedDoc = await PDFDocument.load(mergedBytes);
      if (mergedDoc.getPageCount() !== 4) throw new Error('mergePDFs page count mismatch');

      // 3. splitPDF & splitPDFMultiple
      const split1 = await svc.splitPDF(fileA, [1]);
      if ((await PDFDocument.load(split1)).getPageCount() !== 1) throw new Error('splitPDF failed');
      const splitMulti = await svc.splitPDFMultiple(fileA, [[0], [1]], 'split');
      if (splitMulti.length !== 2) throw new Error('splitPDFMultiple failed');

      // 4. assemblePDF (Reorder pages)
      const assembled = await svc.assemblePDF([{ file: fileA, pageIndex: 1 }, { file: fileB, pageIndex: 0 }]);
      if ((await PDFDocument.load(assembled)).getPageCount() !== 2) throw new Error('assemblePDF failed');

      // 5. rotatePDF & rotatePDFPages
      const rotatedAll = await svc.rotatePDF(fileA, 90);
      if ((await PDFDocument.load(rotatedAll)).getPage(0).getRotation().angle !== 90) throw new Error('rotatePDF failed');
      const rotMap = new Map([[0, 180]]);
      const rotatedSel = await svc.rotatePDFPages(fileA, rotMap);
      if ((await PDFDocument.load(rotatedSel)).getPage(0).getRotation().angle !== 180) throw new Error('rotatePDFPages failed');

      // 6. deletePages
      const deleted = await svc.deletePages(fileA, [0]);
      if ((await PDFDocument.load(deleted)).getPageCount() !== 1) throw new Error('deletePages failed');

      // 7. cropPDF
      const cropped = await svc.cropPDF(fileA, { top: 20, bottom: 20, left: 10, right: 10 });
      const cropBox = (await PDFDocument.load(cropped)).getPage(0).getCropBox();
      if (cropBox.width !== 380 || cropBox.height !== 560) throw new Error('cropPDF box mismatch: ' + JSON.stringify(cropBox));

      // 8. textToPDF & extractTextFromPDF
      const txtPdfBytes = await svc.textToPDF('Hello Offline Engine');
      const extractedTxt = await svc.extractTextFromPDF(new File([txtPdfBytes], 'txt.pdf', { type: 'application/pdf' }));
      if (!extractedTxt.includes('Hello Offline Engine')) throw new Error('textToPDF/extractTextFromPDF mismatch');

      // 9. renderPageToImage (JPEG + PNG)
      const jpegUrl = await svc.renderPageToImage(fileA, 1, 1.0, 'jpeg');
      const pngUrl = await svc.renderPageToImage(fileA, 1, 1.0, 'png');
      if (!jpegUrl.startsWith('data:image/jpeg') || !pngUrl.startsWith('data:image/png')) throw new Error('renderPageToImage format mismatch');

      // 10. imagesToPDF
      const imgPdfBytes = await svc.imagesToPDF([pngFile, jpgFile]);
      if ((await PDFDocument.load(imgPdfBytes)).getPageCount() !== 2) throw new Error('imagesToPDF failed');

      // 11. compressPDF
      const compressedBytes = await svc.compressPDF(fileA, 0.5);
      if ((await PDFDocument.load(compressedBytes)).getPageCount() !== 2) throw new Error('compressPDF failed');

      // 12. watermarkPDF (text + image)
      const wmText = await svc.watermarkPDF(fileA, { type: 'text', text: 'DRAFT', opacity: 0.4, rotation: 45, size: 32, position: 'center', color: '#f43f5e' });
      const wmImg = await svc.watermarkPDF(fileA, { type: 'image', imageFile: pngFile, opacity: 0.5, rotation: 0, size: 0.5, position: 'bottom-right' });
      if ((await PDFDocument.load(wmText)).getPageCount() !== 2 || (await PDFDocument.load(wmImg)).getPageCount() !== 2) throw new Error('watermarkPDF failed');

      // 13. addPageNumbers & editMetadata & flattenPDF & repairPDF
      const numbered = await svc.addPageNumbers(fileA);
      const numTxt = await svc.extractTextFromPDF(new File([numbered], 'num.pdf', { type: 'application/pdf' }));
      if (!numTxt.includes('Page 1')) throw new Error('addPageNumbers failed');

      const metaBytes = await svc.editMetadata(fileA, { title: 'TestTitle', author: 'Sachin', subject: 'QA', keywords: ['pdf', 'offline'] });
      const metaDoc = await PDFDocument.load(metaBytes);
      if (metaDoc.getTitle() !== 'TestTitle' || metaDoc.getAuthor() !== 'Sachin') throw new Error('editMetadata failed');

      const flattened = await svc.flattenPDF(formFile);
      const flatDoc = await PDFDocument.load(flattened);
      if (flatDoc.getForm().getFields().length !== 0) throw new Error('flattenPDF failed');

      const repaired = await svc.repairPDF(fileA);
      if ((await PDFDocument.load(repaired)).getPageCount() !== 2) throw new Error('repairPDF failed');

      // 14. protectPDF (RC4 128-bit) & unlockPDF
      const protectedBytes = await svc.protectPDF(fileA, 'MySecret99');
      let unencryptedLoadThrew = false;
      try {
        await PDFDocument.load(protectedBytes);
      } catch {
        unencryptedLoadThrew = true;
      }
      if (!unencryptedLoadThrew) throw new Error('protectPDF output was NOT encrypted!');

      const protectedFile = new File([protectedBytes], 'locked.pdf', { type: 'application/pdf' });
      let wrongPwThrew = false;
      try {
        await svc.unlockPDF(protectedFile, 'WrongPassword');
      } catch {
        wrongPwThrew = true;
      }
      if (!wrongPwThrew) throw new Error('unlockPDF accepted wrong password!');

      const unlockedBytes = await svc.unlockPDF(protectedFile, 'MySecret99');
      const unlockedDoc = await PDFDocument.load(unlockedBytes);
      if (unlockedDoc.getPageCount() !== 2) throw new Error('unlockPDF page count mismatch');

      // 15. True Rasterized Redaction (modifyPDF with rasterizeRedactions: true)
      const redactedBytes = await svc.modifyPDF(
        fileA,
        [{ pageIndex: 1, type: 'rectangle', x: 20, y: 470, width: 350, height: 60, color: '#000000' }],
        400,
        { rasterizeRedactions: true, rasterScale: 1.5 }
      );
      const redactedText = await svc.extractTextFromPDF(new File([redactedBytes], 'redacted.pdf', { type: 'application/pdf' }));
      if (redactedText.includes('SECRET_REDACT_TOKEN')) {
        throw new Error('Rasterized redaction left searchable secret text behind!');
      }

      // 16. generateZip
      const zipBlob = await svc.generateZip([
        { name: 'a.pdf', data: split1 },
        { name: 'b.pdf', data: rotatedAll },
      ]);
      if (!zipBlob || zipBlob.size < 100) throw new Error('generateZip failed');

      // 17. Pro Activation in Browser via Owner Key (read dynamically from local .secrets if present; always test invalid rejection)
      const prem = await import('/services/premiumService.ts');
      const invalidRes = await prem.PremiumService.activateCode('OWP1.eyJ0IjoiZW50ZXJwcmlzZSJ9.invalid');
      if (invalidRes.success) throw new Error('Invalid owner signature was accepted!');
      const ownerToken = ${JSON.stringify(localOwnerToken)};
      if (ownerToken) {
        const actRes = await prem.PremiumService.activateCode(ownerToken);
        if (!actRes.success || actRes.license?.tier !== 'enterprise') {
          throw new Error('Owner activation in browser failed: ' + JSON.stringify(actRes));
        }
        prem.PremiumService.resetLicense();
      }

      return { passedCount: 17, protectedSize: protectedBytes.length, unlockedSize: unlockedBytes.length, zipSize: zipBlob.size };
    })()`);

    console.log('   [PASS] All 17 real PDF/Crypto/Pro engine suites passed in Chrome:', pdfResults);

    // Part 5: Online Single-Use KV + Admin Secret + Revocation API checks
    console.log('5) Verifying License API endpoints (single-use device binding & revocation)...');
    const adminSecretPath = path.join(rootDir, '.secrets', 'admin-secret.txt');
    const adminSecret = fs.existsSync(adminSecretPath)
      ? fs.readFileSync(adminSecretPath, 'utf8').trim()
      : 'test-secret';

    const rUnauth = await fetch(`${BASE_URL}/api/licenses/admin/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 1 }),
    });
    if (rUnauth.status !== 401) throw new Error(`Expected 401 on unauth admin request, got ${rUnauth.status}`);

    const rGen = await fetch(`${BASE_URL}/api/licenses/admin/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminSecret}` },
      body: JSON.stringify({ count: 2, tier: 'pro', note: 'Automated Suite' }),
    });
    const genData = await rGen.json();
    if (!rGen.ok || !genData.success || genData.codes?.length !== 2) {
      throw new Error(`Admin generate failed: ${JSON.stringify(genData)}`);
    }
    const testCode = genData.codes[0].code;

    const rActA = await fetch(`${BASE_URL}/api/licenses/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: testCode, deviceId: 'qa-device-alpha' }),
    });
    if (rActA.status !== 200) throw new Error(`First device activate failed: ${rActA.status}`);

    const rActB = await fetch(`${BASE_URL}/api/licenses/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: testCode, deviceId: 'qa-device-beta' }),
    });
    if (rActB.status !== 409) throw new Error(`Expected 409 when sharing code on second device, got ${rActB.status}`);

    const rRevoke = await fetch(`${BASE_URL}/api/licenses/admin/revoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminSecret}` },
      body: JSON.stringify({ code: testCode }),
    });
    if (rRevoke.status !== 200) throw new Error(`Revoke failed: ${rRevoke.status}`);

    const rVerify = await fetch(`${BASE_URL}/api/licenses/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: testCode, deviceId: 'qa-device-alpha', source: 'online' }),
    });
    const verifyData = await rVerify.json();
    if (verifyData.valid !== false || verifyData.reason !== 'revoked') {
      throw new Error(`Expected revoked verification result, got ${JSON.stringify(verifyData)}`);
    }
    console.log('   [PASS] License API single-use lock (409) & revocation checks passed!');

    // Part 6: Verify dist/ prerendered HTML files (if dist exists)
    const distDir = path.join(rootDir, 'dist');
    if (fs.existsSync(distDir)) {
      const htmlFiles = [];
      const walk = (d) => {
        for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, ent.name);
          if (ent.isDirectory()) walk(full);
          else if (ent.name.endsWith('.html') && !ent.name.startsWith('google')) htmlFiles.push(full);
        }
      };
      walk(distDir);
      const badDist = [];
      for (const f of htmlFiles) {
        const html = fs.readFileSync(f, 'utf8');
        if (/YOURDOMAIN|YOUR_EMAIL|YOUR_LINKEDIN|cdn\.tailwindcss\.com/.test(html) || !/<h1\b/i.test(html)) {
          badDist.push(path.relative(distDir, f));
        }
      }
      if (badDist.length > 0) throw new Error(`Invalid dist HTML files: ${badDist.join(', ')}`);
      const cssFiles = fs.readdirSync(path.join(distDir, 'assets')).filter((f) => f.endsWith('.css'));
      if (cssFiles.length === 0) throw new Error('Expected compiled Tailwind CSS file in dist/assets/');
      console.log(`6) [PASS] Verified ${htmlFiles.length} prerendered dist/**/*.html files + compiled CSS (${cssFiles.join(', ')})`);
    }

    console.log('\nALL AUTOMATED TESTS PASSED!');
  } finally {
    try {
      await Promise.race([client?.send('Browser.close'), new Promise((r) => setTimeout(r, 1500))]);
    } catch {
      // ignore
    }
    client?.close();
    try {
      if (process.platform === 'win32' && chromeProc.pid) {
        spawn('taskkill', ['/PID', String(chromeProc.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        chromeProc.kill('SIGKILL');
      }
    } catch {
      // ignore
    }
    try {
      viteServer.httpServer?.closeAllConnections?.();
      await Promise.race([
        viteServer.close(),
        new Promise((r) => setTimeout(r, 2000)),
      ]);
    } catch {
      // ignore
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore Windows locked temp profile cleanup
    }
    if (hadKvBefore && prevKvContent !== null) {
      fs.writeFileSync(kvBackupPath, prevKvContent, 'utf8');
    } else {
      try {
        fs.rmSync(kvBackupPath, { force: true });
      } catch {
        // ignore
      }
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\nTEST SUITE FAILED:', err);
    process.exit(1);
  });
