import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  ShieldAlert,
  RefreshCw,
  Ban,
  LogOut,
  Sparkles,
  Users,
  Eye,
  EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { siteConfig } from '../utils/siteConfig';

const ADMIN_SAVED_KEY = 'offwebpdf_owner_saved_secret';

interface LicenseRecord {
  code: string;
  tier: 'pro' | 'enterprise';
  status: 'unused' | 'active' | 'revoked';
  note?: string;
  createdAt: string;
  activatedAt?: string;
  deviceId?: string;
  revokedAt?: string;
}

const OwnerAdmin: React.FC = () => {
  const [adminSecret, setAdminSecret] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showSecret, setShowSecret] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [newlyGenerated, setNewlyGenerated] = useState<LicenseRecord[]>([]);

  // Generator controls
  const [tier, setTier] = useState<'pro' | 'enterprise'>('pro');
  const [count, setCount] = useState<number>(5);
  const [note, setNote] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unused' | 'active' | 'revoked'>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const fetchLicenses = async (secretToUse: string, silent = false) => {
    setLoading(true);
    try {
      const res = await fetch('/api/licenses/admin/list', {
        headers: { Authorization: `Bearer ${secretToUse}` },
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        licenses?: LicenseRecord[];
      };

      if (!res.ok || !data.success) {
        if (!silent) toast.error(data.message || 'Authentication failed.');
        if (res.status === 401) localStorage.removeItem(ADMIN_SAVED_KEY);
        setIsUnlocked(false);
        return false;
      }

      setLicenses(data.licenses || []);
      setIsUnlocked(true);
      return true;
    } catch {
      if (!silent) toast.error('Unable to reach /api/licenses/admin/list.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADMIN_SAVED_KEY);
      if (saved && saved.trim()) {
        setAdminSecret(saved.trim());
        fetchLicenses(saved.trim(), true);
      }
    } catch {
      // ignore storage error
    }
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = adminSecret.trim();
    if (!cleaned) return;
    const ok = await fetchLicenses(cleaned);
    if (ok) {
      try {
        if (rememberDevice) {
          localStorage.setItem(ADMIN_SAVED_KEY, cleaned);
        } else {
          localStorage.removeItem(ADMIN_SAVED_KEY);
        }
      } catch {
        // ignore storage error
      }
      toast.success('Owner Key Studio unlocked.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/licenses/admin/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSecret.trim()}`,
        },
        body: JSON.stringify({ count, tier, note }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        codes?: LicenseRecord[];
      };

      if (!res.ok || !data.success || !data.codes) {
        toast.error(data.message || 'Failed to generate codes.');
        return;
      }

      setNewlyGenerated(data.codes);
      setLicenses((prev) => [...data.codes!, ...prev]);
      setNote('');
      toast.success(`Generated ${data.codes.length} ${tier.toUpperCase()} activation code(s).`);
    } catch {
      toast.error('Request failed while generating codes.');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (code: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/licenses/admin/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSecret.trim()}`,
        },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        record?: LicenseRecord;
      };
      if (!res.ok || !data.success) {
        toast.error(data.message || 'Failed to revoke code.');
        return;
      }

      setLicenses((prev) =>
        prev.map((item) => (item.code === code && data.record ? data.record : item))
      );
      toast.success(`Revoked ${code}.`);
    } catch {
      toast.error('Failed to revoke code.');
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (value: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCode(label || value);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error('Copy failed');
    }
  };

  const filteredLicenses = licenses.filter(
    (l) => statusFilter === 'all' || l.status === statusFilter
  );

  const counts = {
    all: licenses.length,
    unused: licenses.filter((l) => l.status === 'unused').length,
    active: licenses.filter((l) => l.status === 'active').length,
    revoked: licenses.filter((l) => l.status === 'revoked').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-[75vh]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs font-bold mb-2">
            <KeyRound className="w-3.5 h-3.5" /> {siteConfig.brandName} Owner Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Customer Activation Code Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Generate single-use Pro / Enterprise activation keys for customers, inspect bound devices, and revoke shared or refunded keys.
          </p>
        </div>

        {isUnlocked && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchLicenses(adminSecret.trim())}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-rose-400"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={() => {
                localStorage.removeItem(ADMIN_SAVED_KEY);
                setIsUnlocked(false);
                setAdminSecret('');
                setLicenses([]);
                setNewlyGenerated([]);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock &amp; Forget
            </button>
          </div>
        )}
      </div>

      {!isUnlocked ? (
        <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="text"
              name="username"
              value={`${siteConfig.brandName.toLowerCase()}-owner`}
              autoComplete="username"
              readOnly
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mb-2">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Enter Owner Admin Secret
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Enter the <code className="font-mono">ADMIN_SECRET</code> password you configured in Cloudflare Pages (or <code className="font-mono">.secrets/admin-secret.txt</code> in local dev). Your browser password manager can save it automatically.
            </p>
            <div>
              <label htmlFor="admin-secret-input" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Admin Password / Secret
              </label>
              <div className="relative">
                <input
                  id="admin-secret-input"
                  name="password"
                  type={showSecret ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={adminSecret}
                  onChange={(e) => setAdminSecret(e.target.value)}
                  placeholder="Enter your ADMIN_SECRET..."
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-rose-500 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowSecret((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                >
                  {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="rounded border-slate-300 text-rose-500 focus:ring-rose-500"
              />
              <span>Keep unlocked on this browser (saved locally)</span>
            </label>
            <button
              type="submit"
              disabled={loading || !adminSecret.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-rose-500/20"
            >
              {loading ? 'Verifying...' : 'Unlock Key Generator'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Generate Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-500" /> Generate New Customer Activation Codes
            </h2>
            <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Account Tier
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'pro' | 'enterprise')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                >
                  <option value="pro">Pro (100 files / batch)</option>
                  <option value="enterprise">Enterprise (500 files / batch)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  How Many Codes (1–50)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={count}
                  onChange={(e) => setCount(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Customer Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Order #104 / Customer Batch"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Generate {count} Code{count > 1 ? 's' : ''}
              </button>
            </form>

            {newlyGenerated.length > 0 && (
              <div className="mt-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                    Ready to share with customers ({newlyGenerated.length} single-use code{newlyGenerated.length > 1 ? 's' : ''}):
                  </span>
                  <button
                    onClick={() =>
                      copyText(newlyGenerated.map((c) => c.code).join('\n'), 'ALL_NEW')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    {copiedCode === 'ALL_NEW' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy All
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {newlyGenerated.map((rec) => (
                    <div
                      key={rec.code}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800"
                    >
                      <code className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                        {rec.code}
                      </code>
                      <button
                        onClick={() => copyText(rec.code)}
                        className="p-1.5 text-slate-500 hover:text-rose-500"
                        title="Copy code"
                      >
                        {copiedCode === rec.code ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* License Registry Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" /> Issued License Registry ({counts.all})
              </h2>

              <div className="flex flex-wrap gap-2">
                {(['all', 'unused', 'active', 'revoked'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                      statusFilter === st
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {st} ({counts[st]})
                  </button>
                ))}
              </div>
            </div>

            {filteredLicenses.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-500">
                No activation codes in this view yet. Generate your first customer codes above.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-4 font-bold">Activation Code</th>
                      <th className="py-2.5 pr-4 font-bold">Tier</th>
                      <th className="py-2.5 pr-4 font-bold">Status</th>
                      <th className="py-2.5 pr-4 font-bold">Customer Note</th>
                      <th className="py-2.5 pr-4 font-bold">Bound Device</th>
                      <th className="py-2.5 pr-4 font-bold">Created / Activated</th>
                      <th className="py-2.5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredLicenses.map((item) => (
                      <tr key={item.code}>
                        <td className="py-3 pr-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {item.code}
                        </td>
                        <td className="py-3 pr-4 uppercase font-bold text-slate-600 dark:text-slate-300">
                          {item.tier}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                              item.status === 'unused'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                : item.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                          {item.note || '—'}
                        </td>
                        <td className="py-3 pr-4 font-mono text-slate-500 dark:text-slate-400">
                          {item.deviceId ? `${item.deviceId.slice(0, 12)}...` : 'Unbound'}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          <div>{new Date(item.createdAt).toLocaleDateString()}</div>
                          {item.activatedAt && (
                            <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                              Act: {new Date(item.activatedAt).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() => copyText(item.code)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold"
                          >
                            {copiedCode === item.code ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            Copy
                          </button>
                          {item.status !== 'revoked' && (
                            <button
                              onClick={() => handleRevoke(item.code)}
                              disabled={loading}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/60 hover:bg-red-100 text-red-600 dark:text-red-400 font-semibold"
                            >
                              <Ban className="w-3 h-3" /> Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerAdmin;
