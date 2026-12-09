import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import blogPosts from '../blogPosts.json';
import { siteConfig, formatSiteText } from '../utils/siteConfig';

const Blog: React.FC = () => {
  return (
    <div className="min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5" /> Offline PDF Guides &amp; Security Walkthroughs
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {siteConfig.brandName} Blog &amp; Practical Document Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Learn how to merge confidential files safely, hit strict 1MB or 100KB PDF limits, verify zero-upload claims in DevTools, redact documents properly, and print passport photos at home.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {blogPosts.map((post) => (
          <article
            key={post.slug}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-rose-300 dark:hover:border-rose-700 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {post.readTime}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                <Link to={`/blog/${post.slug}`} className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                  {formatSiteText(post.h1)}
                </Link>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {formatSiteText(post.description)}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
              <Link
                to={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:underline"
              >
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to={post.primaryTool.to}
                className="text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
              >
                {formatSiteText(post.primaryTool.label)}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="p-6 rounded-3xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">
            Want to inspect how {siteConfig.brandName} keeps documents in local browser memory?
          </p>
        </div>
        <Link
          to="/how-it-works"
          className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-rose-600 text-white text-xs font-bold shrink-0 hover:opacity-90 transition-opacity"
        >
          View Technical Verification
        </Link>
      </section>
    </div>
  );
};

export default Blog;
