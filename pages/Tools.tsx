import React, { useState, useMemo } from 'react';
import { TOOLS } from '../constants';
import ToolCard from '../components/ToolCard';
import { ToolCategory } from '../types';
import { Search, Sparkles, X } from 'lucide-react';

const Tools: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const categories = Object.values(ToolCategory);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((t) => {
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (activeCategory === 'all') return true;
      return t.category === activeCategory;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen py-6 sm:py-12 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Full Document Power Suite
        </div>
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2.5 sm:mb-3">
          Every PDF &amp; Document Tool You Need
        </h1>
        <p className="text-xs sm:text-base text-slate-600 dark:text-slate-400">
          100% offline, privacy-guaranteed tools to merge, split, compress, edit, convert, and scan documents.
        </p>

        {/* Live Search Bar */}
        <div className="relative max-w-xl mx-auto mt-5 flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus-within:ring-2 focus-within:ring-rose-500/40">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 text-slate-400 pointer-events-none" />
          <input
            type="search"
            inputMode="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all tools..."
            className="w-full pl-11 pr-10 py-3.5 bg-transparent text-slate-900 dark:text-white text-sm outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="mr-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Swipe Category Pills on Mobile, Centered Wrap on Desktop */}
      <div className="-mx-3.5 px-3.5 sm:mx-0 sm:px-0 mb-6 sm:mb-10 overflow-x-auto no-scrollbar sm:flex sm:justify-center">
        <div className="inline-flex sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 active:scale-95 touch-manipulation ${
              activeCategory === 'all'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-rose-300'
            }`}
          >
            All Tools ({TOOLS.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 active:scale-95 touch-manipulation ${
                activeCategory === cat
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-rose-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped or Filtered View */}
      {activeCategory === 'all' && !searchQuery ? (
        <div className="space-y-9 sm:space-y-12">
          {categories.map((category) => {
            const categoryTools = TOOLS.filter((t) => t.category === category);
            if (categoryTools.length === 0) return null;

            return (
              <div key={category} className="animate-fade-in">
                <div className="flex items-center justify-between pb-2.5 sm:pb-3 mb-4 sm:mb-5 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {category}
                  </h2>
                  <span className="text-xs font-semibold text-slate-400">
                    {categoryTools.length} tool{categoryTools.length > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                  {categoryTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : filteredTools.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 animate-fade-in">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="p-10 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 max-w-md mx-auto">
          <Search className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 dark:text-white text-base">No tools matched</h3>
          <p className="text-xs text-slate-500 mt-1">Try a different keyword or view all tools.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="mt-4 px-5 py-2.5 bg-rose-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-transform"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Tools;
