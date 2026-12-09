import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../utils/siteConfig';

const Terms: React.FC = () => {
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

      <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-6">
        <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
            <FileText className="w-4 h-4" /> Terms of Service
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {siteConfig.brandName} Terms of Service &amp; Acceptable Use
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Last updated: December 9, 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Client-Side Software Scope</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {siteConfig.brandName} provides browser-based document manipulation tools executed locally on your device. By accessing or using {siteConfig.brandName}, you agree to these Terms of Service. Because documents are processed locally in your browser memory, you retain sole ownership, custody, and backup responsibility for your files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Lawful &amp; Authorized Document Use</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            You agree to use tools such as Unlock PDF, Redact PDF, Sign PDF, and OCR PDF only on documents you own or are legally authorized to modify. You must not use {siteConfig.brandName} to infringe intellectual property rights, forge signatures, or bypass unauthorized security controls.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Accuracy &amp; Redaction Verification</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Before relying on any output for legal, medical, financial, or compliance purposes, always verify the exported file in a PDF viewer. In particular, visual redaction boxes drawn over PDF text must be flattened or rasterized if you require irreversible removal of underlying selectable text—see our <Link to="/how-it-works" className="text-rose-600 dark:text-rose-400 underline">How It Works</Link> guide and <Link to="/blog/how-to-redact-a-pdf-properly" className="text-rose-600 dark:text-rose-400 underline">PDF Redaction Guide</Link>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Disclaimer of Warranties &amp; Liability</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {siteConfig.brandName} is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability, fitness for a particular regulatory standard, or freedom from browser memory constraints on very large files. Always keep original backups of important documents prior to editing, repairing, or compressing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Contact</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Questions about these terms can be sent via our <Link to="/contact" className="text-rose-600 dark:text-rose-400 underline font-semibold">Contact page</Link>.
          </p>
        </section>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <Link to="/privacy" className="hover:text-rose-500 underline">Privacy Policy</Link>
          <Link to="/about" className="hover:text-rose-500 underline">About {siteConfig.brandName}</Link>
        </div>
      </article>
    </div>
  );
};

export default Terms;
