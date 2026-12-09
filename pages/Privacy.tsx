import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Cpu, EyeOff, ArrowLeft } from 'lucide-react';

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

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-8">
        <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" /> 100% Client-Side Architecture
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            PDFXpert Privacy Policy &amp; Zero-Upload Guarantee
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            PDFXpert processes every document locally inside your web browser. Your files never leave your device, are never transmitted to any remote server, and are never stored by us.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Lock className="w-5 h-5 text-rose-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Zero Cloud File Uploads</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Merging, splitting, compressing, OCR, redaction, signing, and format conversions run directly in browser RAM using WebAssembly and WebWorkers.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Cpu className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Offline PWA Execution</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Once loaded, PDFXpert works even in airplane mode via its local Service Worker cache, ensuring uninterrupted privacy for confidential documents.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <EyeOff className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Local Browser Preferences</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Only non-document settings such as theme preference and optional offline license activation are saved in your browser&apos;s localStorage.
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
      </div>
    </div>
  );
};

export default Privacy;
