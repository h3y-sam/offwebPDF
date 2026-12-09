import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, WifiOff, Eye, Terminal, AlertTriangle, ArrowLeft } from 'lucide-react';

const HowItWorks: React.FC = () => {
  return (
    <div className="min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Tools
        </Link>
      </div>

      <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-8">
        <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <Cpu className="w-4 h-4" /> Technical Verification &amp; Architecture
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How PDFXpert Works Offline &amp; How to Verify Zero Uploads
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Don&apos;t take any website&apos;s privacy claim on faith. Here is the exact technical architecture powering PDFXpert, how to verify in Browser DevTools that zero files leave your device, and a complete audit of every external request the app can make.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-rose-500" /> Step-by-Step: Verify Zero Uploads in DevTools
          </h2>
          <ol className="list-decimal pl-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <li>Open any tool—for example <Link to="/tools/merge" className="text-rose-600 dark:text-rose-400 underline font-semibold">Merge PDF</Link> or <Link to="/tools/compress" className="text-rose-600 dark:text-rose-400 underline font-semibold">Compress PDF</Link>—in Chrome, Edge, Firefox, or Safari.</li>
            <li>Press <strong>F12</strong> (or <strong>Ctrl+Shift+I</strong> / <strong>Cmd+Option+I</strong>) and click the <strong>Network</strong> tab.</li>
            <li>Check <strong>Preserve log</strong> and click the Clear button (🚫) to empty earlier page-load entries.</li>
            <li>Drop a test PDF into the tool and run the merge, compression, or comparison operation.</li>
            <li>Inspect the Network log: you will see <strong>zero POST/PUT uploads</strong> containing your PDF bytes. Downloads appear as local <code>blob:</code> URLs created directly in your browser RAM.</li>
            <li>For an even stricter test, switch the Network throttle dropdown to <strong>Offline</strong> (or disconnect Wi-Fi) after the page loads and run core tools—they continue working without internet access.</li>
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <WifiOff className="w-5 h-5 text-blue-500" /> Client-Side Execution Stack
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white">PDF Structure &amp; Rendering</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>pdf-lib</strong> builds, merges, rotates, watermarks, crops, and constructs fillable AcroForm PDFs in memory. <strong>pdfjs-dist</strong> renders pages to HTML5 Canvas inside isolated WebWorkers for previews, visual diffs, and raster compression.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white">Packaging, OCR &amp; Offline PWA</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>JSZip</strong> bundles batch outputs into downloadable ZIP archives client-side. A Service Worker caches the app shell so core tools launch offline once visited.
              </p>
            </div>
          </div>
        </section>

        <section className="p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-3">
          <h2 className="text-lg font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Honest Transparency Audit: What Network Requests Actually Happen
          </h2>
          <p className="text-sm text-amber-900/90 dark:text-amber-100/90 leading-relaxed">
            A credible privacy guarantee requires stating both what stays local and what static assets the browser fetches:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-amber-900/90 dark:text-amber-100/90 leading-relaxed">
            <li><strong>User documents never leave your device:</strong> No PDF, image, password, signature, or text extracted from your document is sent to any PDFXpert server or third-party AI API.</li>
            <li><strong>Static code &amp; font assets:</strong> When loading pages online, your browser downloads static UI scripts, Tailwind styling, Google Fonts, and the <code>pdf.worker.min.mjs</code> worker bundle from CDNs so the code can execute locally.</li>
            <li><strong>OCR language model download (first OCR run only):</strong> The <Link to="/tools/ocr" className="underline font-semibold">OCR PDF</Link> tool uses <code>Tesseract.js</code>, which downloads its WebAssembly core and English traineddata model (<code>eng.traineddata</code>) from CDN on first use, then recognizes text locally inside your browser without uploading your scanned pages.</li>
            <li><strong>AI PDF Chat, Summarize &amp; Translate tools:</strong> The <Link to="/tools/chat-pdf" className="underline font-semibold">AI PDF Chat</Link> and <Link to="/tools/summarize-pdf" className="underline font-semibold">AI PDF Summarizer</Link> run deterministic local text extraction and keyword/sentence scoring inside your browser—no external OpenAI or Gemini API calls are made, and translation mode runs as a local client-side simulation rather than a remote translation API.</li>
            <li><strong>Visual Redaction boxes:</strong> Drawing black boxes in <Link to="/tools/redact-pdf" className="underline font-semibold">Redact PDF</Link> adds opaque rectangle overlays on top of PDF content. If your PDF contains selectable vector text underneath and requires irreversible compliance redaction, rasterize/flatten the exported PDF (for example via PDF to JPG → JPG to PDF or Compress PDF raster mode).</li>
          </ul>
        </section>

        <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
          <Link to="/blog/how-to-check-pdf-tool-is-not-uploading-files" className="text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Read Full DevTools Walkthrough Guide →
          </Link>
          <Link to="/privacy" className="text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Privacy Policy →
          </Link>
        </div>
      </article>
    </div>
  );
};

export default HowItWorks;
