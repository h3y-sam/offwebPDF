import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getIcon } from '../constants';
import { ToolConfig } from '../types';

interface ToolCardProps {
  tool: ToolConfig;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  return (
    <Link
      to={tool.path}
      aria-label={`${tool.title}: ${tool.description}`}
      className="group relative bg-white dark:bg-slate-800/90 p-3.5 sm:p-5 lg:p-6 rounded-2xl sm:rounded-3xl shadow-sm hover:shadow-xl hover:shadow-rose-500/10 border border-slate-200/80 dark:border-slate-700/60 hover:border-rose-300 dark:hover:border-rose-500/50 active:scale-[0.98] sm:hover:-translate-y-1 transition-all duration-200 flex flex-col h-full overflow-hidden touch-manipulation"
    >
      {/* Top row: Icon & Badges */}
      <div className="flex items-start justify-between gap-2 mb-2.5 sm:mb-4">
        <div
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center shrink-0 sm:group-hover:scale-110 group-hover:bg-rose-50 dark:group-hover:bg-rose-950/40 transition-all duration-200 ${tool.color}`}
        >
          {getIcon(tool.icon, 'w-5 h-5 sm:w-6 sm:h-6')}
        </div>

        {tool.popular && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-300/80 dark:border-rose-800/60 shrink-0">
            <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rose-600 dark:text-rose-400" />
            <span className="hidden xs:inline sm:inline">Popular</span>
          </span>
        )}
      </div>

      {/* Category tag (hidden on ultra-compact mobile to reduce visual clutter) */}
      <span className="hidden sm:inline-block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
        {tool.category}
      </span>

      {/* Title & Description */}
      <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 dark:text-white mb-1 sm:mb-2 leading-snug group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
        {tool.title}
      </h3>
      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3 sm:mb-5 flex-grow line-clamp-2">
        {tool.description}
      </p>

      {/* Bottom CTA */}
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-rose-600 dark:text-rose-400 pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-700/60">
        <span>Open Tool</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};

export default ToolCard;
