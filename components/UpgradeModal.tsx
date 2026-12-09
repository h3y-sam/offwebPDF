import React, { useState, useEffect } from 'react';
import { usePremium } from '../context/PremiumContext';
import { siteConfig } from '../utils/siteConfig';
import {
  Sparkles,
  ShieldCheck,
  Check,
  Zap,
  Lock,
  Layers,
  FileCheck,
  X,
  KeyRound,
  RefreshCw,
} from 'lucide-react';

export default function UpgradeModal() {
  const {
    isPro,
    tier,
    license,
    bulkLimit,
    isUpgradeModalOpen,
    closeUpgradeModal,
    activateCode,
    resetLicense,
  } = usePremium();

  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'plans' | 'activate'>(isPro ? 'plans' : 'activate');

  useEffect(() => {
    if (isUpgradeModalOpen) {
      setStatusError(null);
      setActiveTab(isPro ? 'plans' : 'activate');
    }
  }, [isUpgradeModalOpen, isPro]);

  if (!isUpgradeModalOpen) return null;

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setLoading(true);
    setStatusError(null);
    const res = await activateCode(codeInput);
    setLoading(false);
    if (res.success) {
      setCodeInput('');
      setActiveTab('plans');
    } else {
      setStatusError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8">
        {/* Top Header Banner */}
        <div className="relative px-6 py-6 sm:px-8 sm:py-8 bg-gradient-to-r from-rose-500 via-rose-600 to-orange-500 text-white">
          <button
            onClick={closeUpgradeModal}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-black/10 hover:bg-black/20 rounded-full transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> {siteConfig.brandName} Pro Account
            </span>
            {isPro && (
              <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> {tier.toUpperCase()} Active ({bulkLimit} Files/Batch)
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Unlock High-Volume Batch Processing (10+ PDFs)
          </h2>
          <p className="mt-2 text-sm sm:text-base text-rose-100 max-w-xl">
            Free accounts can process single PDFs and batches up to 10 files. Activate a Pro license key to process 100+ PDF files per batch across Bulk Automation, Merge, Compress, PDF-to-Word, Reorder, and Images-to-PDF.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 sm:px-8 pt-4">
          <button
            onClick={() => setActiveTab('plans')}
            className={`pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === 'plans'
                ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Free vs Pro Features
          </button>
          <button
            onClick={() => setActiveTab('activate')}
            className={`pb-3 px-4 font-semibold text-sm border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'activate'
                ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-4 h-4" /> Enter Activation Code
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {activeTab === 'plans' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Free Tier */}
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-slate-900 dark:text-white">Free Account</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-slate-700 dark:text-slate-300">
                      Default
                    </span>
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mb-4">$0</p>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> All single-file PDF tools included
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Up to <b>10 files</b> per batch run
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> 100% client-side local privacy
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Self-hosted English Tesseract OCR
                    </li>
                  </ul>
                </div>

                {/* Pro Tier */}
                <div className="p-5 rounded-2xl border-2 border-rose-500 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 relative shadow-sm">
                  <div className="absolute -top-3 right-4 px-2.5 py-0.5 bg-rose-600 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                    Pro Only
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-rose-500" /> Pro Account
                    </h3>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 rounded">
                      Activation Key
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {isPro ? `${tier.toUpperCase()} ACTIVE` : 'License Key'}
                    </span>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2 font-medium">
                      <Zap className="w-4 h-4 text-rose-500 shrink-0" /> <b>100+ files per batch</b> (500 Enterprise)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Batch PDF Automation (10+ files &amp; ZIP)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Unlimited 10+ batch in Merge, Compress, Word, Images &amp; Reorder
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Free + Paid tools unlocked in one account
                    </li>
                  </ul>
                </div>
              </div>

              {isPro ? (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                        {tier === 'enterprise' ? 'Enterprise / Owner Access Active' : 'Pro Account Active'} — Up to {bulkLimit} files per batch
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-mono">
                        Key ID: {license?.couponCode || 'ACTIVE'} • Activated:{' '}
                        {license?.activatedAt ? new Date(license.activatedAt).toLocaleDateString() : 'Active'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={resetLicense}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-red-500 dark:text-slate-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Deactivate Key
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={() => setActiveTab('activate')}
                    className="w-full sm:flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-bold shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" /> Enter Pro Activation Code
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'activate' && (
            <div className="space-y-5">
              <form onSubmit={handleActivate} className="space-y-3">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Enter Your Activation Code
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => {
                        setCodeInput(e.target.value);
                        if (statusError) setStatusError(null);
                      }}
                      placeholder="OWP-PRO-XXXX-XXXX-XXXX"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !codeInput.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2 shrink-0"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Activate Pro
                  </button>
                </div>

                {statusError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3 py-2 rounded-xl">
                    {statusError}
                  </p>
                )}
              </form>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                <Lock className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
                  <p>
                    <b>Single-Use Device Binding:</b> Customer activation codes (`OWP-PRO-...` / `OWP-ENT-...`) are verified against our license service and bound to one browser installation to prevent unauthorized sharing.
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    All PDF processing remains 100% local in your browser—activation checks only the license key and anonymous installation ID, never your documents.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Security Badges */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> 100% Client-Side PDF Processing
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-500" /> Up to 100–500 Files Per Batch in Pro
            </div>
            <div className="flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-orange-500" /> Single-Use License Protection
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
