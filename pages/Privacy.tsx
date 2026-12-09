import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Cpu, EyeOff, ArrowLeft } from 'lucide-react';
import { siteConfig } from '../utils/siteConfig';

const Privacy: React.FC = () => {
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
            <ShieldCheck className="w-4 h-4" /> 100% Client-Side Document Handling
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {siteConfig.brandName} Privacy Policy &amp; Zero-Upload Guarantee
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {siteConfig.brandName} processes every user document locally inside your web browser. Your PDFs, images, and extracted text never leave your device and are never transmitted to or stored on any {siteConfig.brandName} server.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Lock className="w-5 h-5 text-rose-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Zero Document Cloud Uploads</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Merging, splitting, compressing, form building, visual comparison, signing, and local AI text indexing run inside browser RAM using JavaScript, HTML5 Canvas, and WebWorkers.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Cpu className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Self-Hosted Workers &amp; OCR</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              PDF.js workers and Tesseract WASM + English traineddata models are self-hosted on this domain under <code>/assets/</code> and cached locally for offline use—your files never leave your browser.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <EyeOff className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Local Browser Storage Only</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Only non-document settings such as theme preference and optional offline Pro activation are kept in your browser&apos;s <code>localStorage</code>.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Automatic Memory Cleanup</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Closing or refreshing the tab immediately releases all temporary object URLs and in-memory document buffers on your device.
            </p>
          </div>
        </section>

        <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
          <Link to="/how-it-works" className="text-rose-600 dark:text-rose-400 hover:underline">Verify With DevTools →</Link>
          <Link to="/terms" className="text-rose-600 dark:text-rose-400 hover:underline">Terms of Service →</Link>
          <Link to="/contact" className="text-rose-600 dark:text-rose-400 hover:underline">Contact Us →</Link>
        </div>
      </article>
    </div>
  );
};

export default Privacy;
