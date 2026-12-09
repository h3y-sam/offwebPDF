import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Calendar, ShieldCheck } from 'lucide-react';
import blogPosts from '../blogPosts.json';
import NotFound from './NotFound';
import { formatSiteText } from '../utils/siteConfig';

const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return <NotFound />;
  }

  return (
    <div className="min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All Guides
        </Link>
        <Link
          to={post.primaryTool.to}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition-colors"
        >
          {formatSiteText(post.primaryTool.label)} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-8">
        <header className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 font-bold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {formatSiteText(post.h1)}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {formatSiteText(post.description)}
          </p>
        </header>

        <div className="space-y-7">
          {post.sections.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {formatSiteText(section.heading)}
              </h2>
              {section.paragraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {formatSiteText(para)}
                </p>
              ))}
            </section>
          ))}
        </div>

        <section className="p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" /> Ready to try it offline?
            </div>
            <p className="text-xs sm:text-sm text-emerald-900/80 dark:text-emerald-200/80">
              Run this workflow directly in your browser with zero file uploads.
            </p>
          </div>
          <Link
            to={post.primaryTool.to}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors"
          >
            {formatSiteText(post.primaryTool.label)} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>

        <section className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Related Tools &amp; Guides</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {post.relatedLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-rose-600 dark:text-rose-400 font-semibold hover:underline">
                  → {formatSiteText(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
};

export default BlogPost;
