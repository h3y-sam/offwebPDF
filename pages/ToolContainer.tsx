import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Home, CheckCircle2, HelpCircle, BookOpen, ArrowRight } from 'lucide-react';
import toolGuides from '../toolGuides.json';
import { formatSiteText } from '../utils/siteConfig';

interface ToolGuideData {
  intro: string;
  howToTitle: string;
  steps: string[];
  useCases: string[];
  limitsAndTips: string;
  offlineVsCloud: string;
  faqs: { q: string; a: string }[];
  relatedTools: { to: string; label: string }[];
  relatedGuides: { to: string; label: string }[];
}

const ALIAS_GUIDE_MAP: Record<string, string> = {
  '/tools/sign-pdf': '/tools/edit-pdf',
  '/tools/optimize-pdf': '/tools/compress',
  '/tools/extract-pages': '/tools/split',
  '/tools/diff-pdf': '/tools/compare-pdf',
  '/tools/create-form': '/tools/form-builder',
  '/tools/fillable-form': '/tools/form-builder',
  '/tools/ai-assistant': '/tools/chat-pdf',
  '/tools/summarize-pdf': '/tools/chat-pdf',
  '/tools/translate-pdf': '/tools/chat-pdf',
  '/tools/passport-photo': '/tools/passport-photo-maker',
  '/tools/print-photo': '/tools/passport-photo-maker',
};

interface ToolContainerProps {
  title: string;
  description: string;
  category?: string;
  children: React.ReactNode;
  actionArea?: React.ReactNode;
  maxWidth?: '4xl' | '5xl' | '6xl' | '7xl' | 'full';
}

const ToolContainer: React.FC<ToolContainerProps> = ({
  title,
  description,
  children,
  actionArea,
  maxWidth = '5xl',
}) => {
  const { pathname } = useLocation();
  const normalizedPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const guideKey = ALIAS_GUIDE_MAP[normalizedPath] || normalizedPath;
  const guide = (toolGuides as Record<string, ToolGuideData>)[guideKey];

  const maxWidthClass = {
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    'full': 'max-w-full',
  }[maxWidth] || 'max-w-5xl';

  return (
    <div className="min-h-[85vh] py-4 sm:py-8 md:py-10 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Breadcrumbs & Back Navigation */}
      <div className="flex items-center justify-between gap-3 mb-4 sm:mb-8 animate-fade-in">
        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-rose-500 transition-colors shrink-0"
          >
            <Home className="w-3.5 h-3.5" /> <span className="hidden xs:inline">Home</span>
          </Link>
          <span className="shrink-0">/</span>
          <Link
            to="/tools"
            className="hover:text-rose-500 transition-colors shrink-0"
          >
            Tools
          </Link>
          <span className="shrink-0">/</span>
          <span className="text-slate-800 dark:text-white font-bold truncate max-w-[120px] sm:max-w-xs md:max-w-md">{title}</span>
        </div>

        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700 text-slate-700 hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-400 text-xs font-bold active:scale-95 transition-all shadow-sm shrink-0 touch-manipulation"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">All </span>Tools
        </Link>
      </div>

      {/* Tool Header */}
      <div className="max-w-3xl mx-auto text-center mb-5 sm:mb-8 animate-slide-up px-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-[11px] font-bold mb-2.5 sm:mb-3">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> 100% Client-Side Privacy • Zero Cloud Uploads
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2 sm:mb-3">
          {title}
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
          {guide ? formatSiteText(guide.intro) : description}
        </p>
      </div>

      {/* Main Action Area Container */}
      <div className={`${maxWidthClass} mx-auto animate-slide-up`} style={{ animationDelay: '0.05s' }}>
        <div className="bg-white dark:bg-slate-900/90 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden border border-slate-200/80 dark:border-slate-700/80 p-4 sm:p-6 md:p-8 lg:p-10 transition-colors">
          {children}
        </div>

        {actionArea && (
          <div className="mt-6 sm:mt-8 flex justify-center">{actionArea}</div>
        )}
      </div>

      {/* Tool Guide, Use Cases, Limits, Comparison & FAQs */}
      {guide ? (
        <section className={`${maxWidthClass} mx-auto mt-14 space-y-10 text-slate-700 dark:text-slate-300`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{formatSiteText(guide.howToTitle)}</h2>
              <ol className="list-decimal pl-5 space-y-2.5 text-sm leading-relaxed">
                {guide.steps.map((step, i) => (
                  <li key={i}>{formatSiteText(step)}</li>
                ))}
              </ol>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Common Use Cases</h2>
              <ul className="space-y-3 text-sm leading-relaxed">
                {guide.useCases.map((uc, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
                    <span>{formatSiteText(uc)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-100/80 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Limits, Browser Support &amp; Tips</h2>
              <p className="text-sm leading-relaxed">{formatSiteText(guide.limitsAndTips)}</p>
            </div>

            <div className="bg-slate-100/80 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Why Offline vs Cloud PDF Tools</h2>
              <p className="text-sm leading-relaxed">{formatSiteText(guide.offlineVsCloud)}</p>
              <Link to="/how-it-works" className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline">
                Verify zero uploads in DevTools <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-rose-500" /> Frequently Asked Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {guide.faqs.map((faq, i) => (
                <div key={i} className="space-y-1.5">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">{formatSiteText(faq.q)}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{formatSiteText(faq.a)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Related Offline PDF Tools</h2>
              <div className="flex flex-wrap gap-2 text-xs">
                {guide.relatedTools.map((rt) => (
                  <Link
                    key={rt.to}
                    to={rt.to}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 font-semibold hover:border-rose-300 active:scale-95 transition-all touch-manipulation"
                  >
                    {formatSiteText(rt.label)} <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-rose-500" /> Related Guides
              </h2>
              <div className="flex flex-wrap gap-2 text-xs">
                {guide.relatedGuides.map((rg) => (
                  <Link
                    key={rg.to}
                    to={rg.to}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 font-semibold hover:border-rose-300 active:scale-95 transition-all touch-manipulation"
                  >
                    {formatSiteText(rg.label)} <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className={`${maxWidthClass} mx-auto mt-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Local Browser Execution</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {title} runs inside your browser memory without uploading documents to external servers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-bold shrink-0">
            <Link to="/how-it-works" className="text-rose-600 dark:text-rose-400 hover:underline">How It Works →</Link>
            <Link to="/blog" className="text-rose-600 dark:text-rose-400 hover:underline">Read Guides →</Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default ToolContainer;
