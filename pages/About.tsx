import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, Code2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../utils/siteConfig';

const About: React.FC = () => {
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" /> {siteConfig.tagline}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            About {siteConfig.brandName} &amp; Why We Built an Offline PDF Suite
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {siteConfig.brandName} is an open, browser-native PDF and document toolkit created by developer <strong>{siteConfig.authorName}</strong> to give everyday users, students, freelancers, and privacy-conscious teams a reliable alternative to upload-based PDF websites.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Why Zero-Upload Architecture Matters</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Most popular PDF web utilities work by uploading your tax returns, employment contracts, ID scans, or medical paperwork to remote cloud servers, running command-line conversions in a data center, and asking you to trust automated deletion timers.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Modern web browsers no longer need a server to manipulate PDFs. Using client-side JavaScript, WebAssembly, HTML5 Canvas, and WebWorkers, {siteConfig.brandName} runs PDF merging, splitting, compression, page organization, form creation, visual comparison, and passport photo tiling directly inside your browser&apos;s sandboxed memory.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Cpu className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Local Client-Side Execution</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your documents stay on your laptop, desktop, or phone. Read our <Link to="/how-it-works" className="text-rose-600 dark:text-rose-400 underline font-semibold">Technical Verification Guide</Link> to inspect network requests yourself in DevTools.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <Code2 className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Open-Source Foundations</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Built with React, TypeScript, <code>pdf-lib</code>, <code>pdfjs-dist</code>, <code>JSZip</code>, and <code>Tesseract.js</code>—and installable as an offline Progressive Web App.
            </p>
          </div>
        </section>

        <section className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Core Commitments</h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /><span><strong>No document uploads:</strong> PDFs, images, and spreadsheets are read and processed strictly in browser memory.</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /><span><strong>Transparent network behavior:</strong> We clearly document every external asset (fonts, worker scripts, and optional OCR traineddata) so you know exactly what requests your browser makes.</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /><span><strong>Accessible everywhere:</strong> Works on Windows, macOS, Linux, Android, and iOS without desktop installers.</span></li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
            <Link to="/how-it-works" className="text-rose-600 dark:text-rose-400 hover:underline">How It Works (DevTools Check) →</Link>
            <Link to="/privacy" className="text-rose-600 dark:text-rose-400 hover:underline">Privacy Policy →</Link>
            <Link to="/contact" className="text-rose-600 dark:text-rose-400 hover:underline">Contact {siteConfig.authorName} →</Link>
          </div>
        </section>
      </article>
    </div>
  );
};

export default About;
