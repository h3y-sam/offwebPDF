import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, ShieldCheck, ArrowLeft, Linkedin } from 'lucide-react';
import { siteConfig } from '../utils/siteConfig';

const Contact: React.FC = () => {
  const hasRealEmail = siteConfig.supportEmail.includes('@');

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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 text-xs font-bold">
            <Mail className="w-4 h-4" /> Support &amp; Inquiries
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Contact {siteConfig.brandName} Support &amp; Maintainer
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Have a bug report, feature request, licensing question, or privacy audit inquiry? Reach out directly to <strong>{siteConfig.authorName}</strong> using the channels below.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
            <Mail className="w-6 h-6 text-rose-500" />
            <h2 className="font-bold text-slate-900 dark:text-white text-lg">Direct Email Support</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              For general inquiries, security disclosures, takedown requests, or Pro license assistance:
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {hasRealEmail ? (
                <a href={`mailto:${siteConfig.supportEmail}`} className="text-rose-600 dark:text-rose-400 underline">
                  {siteConfig.supportEmail}
                </a>
              ) : (
                <span className="text-rose-600 dark:text-rose-400">{siteConfig.supportEmail}</span>
              )}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Please do not attach confidential PDFs to support emails—describe the browser version and error steps instead.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
            <Linkedin className="w-6 h-6 text-blue-600" />
            <h2 className="font-bold text-slate-900 dark:text-white text-lg">Connect on LinkedIn</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Message the creator ({siteConfig.authorName}) directly on LinkedIn for partnerships, feedback, or technical questions:
            </p>
            <p className="text-sm font-bold">
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-600 dark:text-rose-400 underline"
              >
                {siteConfig.linkedinLabel}
              </a>
            </p>
          </div>
        </section>

        <section className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300 text-sm">
            <ShieldCheck className="w-4 h-4" /> Reminder About Document Privacy
          </div>
          <p className="text-xs sm:text-sm text-emerald-900/80 dark:text-emerald-200/80 leading-relaxed">
            Because {siteConfig.brandName} never uploads or stores files on a server, we cannot recover deleted or unsaved PDFs from past browser sessions. Review our <Link to="/how-it-works" className="underline font-semibold">How It Works</Link> and <Link to="/privacy" className="underline font-semibold">Privacy Policy</Link> pages for full architectural details.
          </p>
        </section>

        <div className="flex items-center gap-4 text-xs font-bold text-slate-600 dark:text-slate-300">
          <MessageSquare className="w-4 h-4 text-slate-400" />
          <Link to="/about" className="hover:text-rose-500 underline">About {siteConfig.brandName}</Link>
          <Link to="/terms" className="hover:text-rose-500 underline">Terms of Service</Link>
          <Link to="/blog" className="hover:text-rose-500 underline">Read Our Guides</Link>
        </div>
      </article>
    </div>
  );
};

export default Contact;
