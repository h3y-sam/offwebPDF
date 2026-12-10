import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  Cpu,
  Search,
  ChevronDown,
  X,
} from 'lucide-react';
import { TOOLS, getIcon } from '../constants';
import ToolCard from '../components/ToolCard';
import { ToolCategory } from '../types';
import { siteConfig } from '../utils/siteConfig';

const HOME_FAQS = [
  {
    q: 'Do my PDFs leave my computer or phone?',
    a: 'No. Merging, compressing, editing, comparing, redacting, and building forms execute locally in your browser memory without uploading files to servers.',
  },
  {
    q: 'Can I use OffwebPDF without Wi-Fi or mobile data?',
    a: 'Yes. Once visited, OffwebPDF caches its app shell, PDF.js worker, and self-hosted English OCR packs via a Service Worker so core PDF tools work completely offline.',
  },
  {
    q: 'How does PDF Keyword Q&A work?',
    a: 'It extracts text locally with PDF.js and runs keyword-relevance matching inside your browser—no document text is sent to remote LLM APIs.',
  },
];

const Home: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const toolsGridRef = useRef<HTMLElement>(null);

  const categories = [
    { id: 'all', label: 'All Tools', count: TOOLS.length },
    { id: 'popular', label: 'Popular', count: TOOLS.filter((t) => t.popular).length },
    { id: ToolCategory.ORGANIZE, label: 'Organize', count: TOOLS.filter((t) => t.category === ToolCategory.ORGANIZE).length },
    { id: ToolCategory.OPTIMIZE, label: 'Optimize', count: TOOLS.filter((t) => t.category === ToolCategory.OPTIMIZE).length },
    { id: ToolCategory.EDIT, label: 'Edit & Sign', count: TOOLS.filter((t) => t.category === ToolCategory.EDIT).length },
    { id: ToolCategory.CONVERT_TO, label: 'To PDF', count: TOOLS.filter((t) => t.category === ToolCategory.CONVERT_TO).length },
    { id: ToolCategory.CONVERT_FROM, label: 'From PDF', count: TOOLS.filter((t) => t.category === ToolCategory.CONVERT_FROM).length },
    { id: ToolCategory.SECURITY, label: 'Security', count: TOOLS.filter((t) => t.category === ToolCategory.SECURITY).length },
  ];

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesSearch =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'popular') return tool.popular;
      return tool.category === selectedCategory;
    });
  }, [searchQuery, selectedCategory]);

  const quickSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (tool) =>
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [searchQuery]);

  const jumpToGrid = () => {
    toolsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col w-full overflow-x-clip">
      {/* Hero Section */}
      <section className="relative pt-5 pb-8 sm:pt-10 sm:pb-12 lg:pt-14 lg:pb-16 px-4 sm:px-6 lg:px-8 w-full overflow-hidden">
        {/* Soft Background Glowing Blobs (lighter on mobile for smoother paint) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-15%] w-64 h-64 sm:w-[480px] sm:h-[480px] bg-rose-500/10 dark:bg-rose-600/10 rounded-full blur-[80px] sm:blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-15%] w-64 h-64 sm:w-[480px] sm:h-[480px] bg-orange-500/10 dark:bg-orange-600/10 rounded-full blur-[80px] sm:blur-[120px]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-rose-100/90 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800/80 text-rose-800 dark:text-rose-200 text-[11px] sm:text-xs font-bold mb-3.5 sm:mb-5 animate-fade-in shadow-sm">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
            </span>
            <span className="sm:hidden">100% Offline • Zero Cloud Uploads</span>
            <span className="hidden sm:inline">100% Client-Side Private • Zero Files Uploaded to Cloud</span>
          </div>

          {/* Heading */}
          <h1 className="text-[1.85rem] leading-[1.15] sm:text-5xl lg:text-[3.5rem] font-black tracking-tight text-slate-900 dark:text-white mb-3 sm:mb-5">
            Free Offline PDF Tools:{' '}
            <span className="block sm:inline text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-rose-600 to-orange-500">
              Merge, Compress, Edit &amp; Sign PDFs in Your Browser
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-700 dark:text-slate-200 max-w-2xl mx-auto mb-5 sm:mb-8 leading-relaxed font-normal">
            Private, no-upload document tools powered by local browser WebAssembly. Work on contracts, tax forms, and passport photos without sending files to cloud servers.
          </p>

          {/* Live Search & Instant Quick Launch Bar */}
          <div className="max-w-2xl mx-auto mb-5 sm:mb-6 relative">
            <div className="relative flex items-center shadow-lg shadow-slate-200/60 dark:shadow-none rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus-within:ring-2 focus-within:ring-rose-500/40 transition-shadow">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3.5 sm:left-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
              <input
                type="search"
                inputMode="search"
                aria-label="Search PDF tools"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools (merge, compress, sign, OCR...)"
                className="w-full pl-10 sm:pl-12 pr-10 py-3.5 sm:py-4 bg-transparent text-slate-900 dark:text-white text-sm sm:text-base outline-none font-medium placeholder:text-slate-500 dark:placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="mr-2.5 p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Instant Search Results Tray (huge time saver on mobile keyboards) */}
            {quickSearchMatches.length > 0 && (
              <div className="mt-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl overflow-hidden text-left divide-y divide-slate-100 dark:divide-slate-700/70">
                {quickSearchMatches.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-rose-50/70 dark:hover:bg-slate-700/60 active:bg-rose-100/70 transition-colors touch-manipulation"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0 ${tool.color}`}>
                        {getIcon(tool.icon, 'w-4 h-4')}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                          {tool.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {tool.description}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-500 shrink-0" />
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={jumpToGrid}
                  className="w-full py-2.5 px-4 text-center text-xs font-bold text-rose-600 dark:text-rose-400 bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  View all {filteredTools.length} matching tool{filteredTools.length !== 1 ? 's' : ''} below ↓
                </button>
              </div>
            )}

            {/* Quick Action Shortcuts (horizontal swipe rail on mobile, centered wrap on desktop) */}
            <div className="flex sm:flex-wrap items-center sm:justify-center gap-2 mt-3.5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400 font-bold shrink-0">Quick:</span>
              {[
                { to: '/tools/merge', label: '⚡ Merge PDF', aria: 'Quick jump to Merge PDF tool' },
                { to: '/tools/compress', label: '⚡ Compress', aria: 'Quick jump to Compress PDF tool' },
                { to: '/tools/bulk-pdf', label: '⚡ Batch PDF', aria: 'Quick jump to Batch PDF Automation' },
                { to: '/tools/edit-pdf', label: '⚡ Sign & Edit', aria: 'Quick jump to Sign and Edit PDF tool' },
                { to: '/tools/scan', label: '⚡ Camera Scan', aria: 'Quick jump to Camera Document Scanner' },
                { to: '/tools/chat-pdf', label: '⚡ Keyword Q&A', aria: 'Quick jump to Local PDF Search and Q&A tool' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-label={item.aria}
                  className="px-3.5 py-2 sm:py-1.5 rounded-full bg-slate-100 hover:bg-rose-50 active:scale-95 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-400 transition-all whitespace-nowrap shrink-0 touch-manipulation border border-slate-200/70 dark:border-slate-700/70"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Trust Guarantees (clean 3-col compact bar on mobile, spacious flex on desktop) */}
          <div className="pt-5 sm:pt-7 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 sm:flex sm:flex-wrap justify-center gap-2 sm:gap-10 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Offline Private</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
              <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Zero Uploads</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Instant Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tools Grid Section */}
      <section
        ref={toolsGridRef}
        className="py-8 sm:py-12 bg-slate-50/60 dark:bg-slate-900/60 border-t border-slate-200/60 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          {/* Header & Category Filter Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 mb-5 sm:mb-8">
            <div className="flex items-baseline justify-between lg:block">
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Explore PDF Tools
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 sm:mt-1">
                {filteredTools.length} tool{filteredTools.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Horizontal Swipe Category Pills on Mobile, Wrap on Desktop */}
            <div className="-mx-3.5 px-3.5 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
              <div className="inline-flex sm:flex sm:flex-wrap gap-1.5 p-1.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation flex items-center gap-1.5 ${
                      selectedCategory === cat.id
                        ? 'bg-rose-500 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        selectedCategory === cat.id
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {cat.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2-Column Compact Grid on Mobile, Scaling to 4-Column on Desktop */}
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="p-10 sm:p-16 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 max-w-md mx-auto">
              <Search className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 dark:text-white text-base">No tools found</h3>
              <p className="text-xs text-slate-500 mt-1">
                Try searching for another keyword or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 px-5 py-2.5 bg-rose-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-transform"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How it Works / Privacy Pillar Section */}
      <section className="py-12 sm:py-16 bg-white dark:bg-slate-900 border-t border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
              Airplane-Mode Safe
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              How {siteConfig.brandName} Keeps You Safe
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-2">
              Unlike other PDF websites that upload your confidential documents to remote servers, {siteConfig.brandName} runs entirely on your device.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex md:block items-start gap-4 space-y-0 md:space-y-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-1">1. Zero Cloud Uploads</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Your files never travel across the internet. All byte streams stay in local RAM sandbox memory.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex md:block items-start gap-4 space-y-0 md:space-y-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-1">2. Multi-Core WebWorkers</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Processes PDF rendering, merging, and local search at native CPU speed without lag.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex md:block items-start gap-4 space-y-0 md:space-y-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-1">3. Instant Downloads</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  No waiting in server queues. Download generated files immediately as memory blobs with 1 click.
                </p>
              </div>
            </div>
          </div>

          {/* Why OffwebPDF vs Cloud Sites + Offline Verification */}
          <div className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-3 sm:space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Why {siteConfig.brandName} vs Cloud PDF Sites
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Traditional cloud PDF sites upload your unencrypted files to remote servers and enforce daily limits. {siteConfig.brandName} keeps documents inside local browser RAM—ideal for contracts, IDs, financial PDFs, and offline travel workflows.
              </p>
              <Link
                to="/blog/ilovepdf-vs-smallpdf-vs-offline-alternatives"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline py-1"
              >
                Read Cloud vs Offline Privacy Comparison <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-3 sm:space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Is It Really Offline? Verify in 30 Seconds
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Open Browser DevTools (Network tab) before dropping a PDF into Merge or Compress—you will observe zero document upload POST requests. Read our transparent audit covering static CDN assets and first-run OCR language packs.
              </p>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline py-1"
              >
                See Step-by-Step DevTools Verification <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Interactive Homepage FAQ Accordion (mobile-friendly tap expand/collapse, 3-col cards on desktop) */}
          <div className="mt-8 sm:mt-10 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h3>
              <Link to="/blog" className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline">
                Browse All PDF Guides &amp; Blog →
              </Link>
            </div>

            {/* Interactive Accordion for Mobile */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-700/70">
              {HOME_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm text-slate-900 dark:text-white py-1 touch-manipulation"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-rose-500' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2 pr-4">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 3-Column Grid for Desktop */}
            <div className="hidden md:grid md:grid-cols-3 gap-6 text-sm">
              {HOME_FAQS.map((item) => (
                <div key={item.q} className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 dark:text-white">{item.q}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
