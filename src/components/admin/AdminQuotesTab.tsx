import React, { useState } from 'react';
import { Loader2, Save, Search, Trash2 } from 'lucide-react';
import { adminFetch } from './AdminApi.ts';
import type { CustomQuoteRecord, QuoteStatus } from '../../types.ts';

interface AdminQuotesTabProps {
  token: string;
  quotes: CustomQuoteRecord[];
  currencySymbol: string;
  onRefresh: () => void;
}

const QUOTE_STATUSES: QuoteStatus[] = [
  'new',
  'quoted',
  'approved',
  'in_progress',
  'completed',
  'archived',
];

export const AdminQuotesTab: React.FC<AdminQuotesTabProps> = ({
  token,
  quotes,
  currencySymbol,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [drafts, setDrafts] = useState<Record<number, { status: QuoteStatus; note: string }>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const filtered = quotes.filter((quote) => {
    if (statusFilter !== 'all' && quote.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      quote.quoteNumber.toLowerCase().includes(q) ||
      quote.customerName.toLowerCase().includes(q) ||
      quote.customerPhone.toLowerCase().includes(q) ||
      quote.characterOrScene.toLowerCase().includes(q)
    );
  });

  const getDraft = (quote: CustomQuoteRecord) =>
    drafts[quote.id] || { status: quote.status, note: quote.studioNote };

  const handleSave = async (quote: CustomQuoteRecord) => {
    const draft = getDraft(quote);
    setSavingId(quote.id);
    setMessage('');
    try {
      await adminFetch(`/api/admin/quotes/${quote.id}`, token, {
        method: 'PUT',
        body: JSON.stringify({
          status: draft.status,
          studioNote: draft.note,
        }),
      });
      setMessage(`Updated ${quote.quoteNumber}`);
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update quote');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (quote: CustomQuoteRecord) => {
    setSavingId(quote.id);
    setMessage('');
    try {
      await adminFetch(`/api/admin/quotes/${quote.id}`, token, {
        method: 'DELETE',
      });
      setConfirmDeleteId(null);
      setMessage(`Deleted ${quote.quoteNumber}`);
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to delete quote');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quote code, client, character/scene..."
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses ({quotes.length})</option>
          {QUOTE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {message ? (
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">{message}</p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 p-8 text-center text-sm text-slate-500">
          No commission quotes or callback requests yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((quote) => {
            const draft = getDraft(quote);
            return (
              <div
                key={quote.id}
                className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {quote.quoteNumber}
                      </span>
                      <span>·</span>
                      <span>{quote.source === 'callback' ? 'Quick Callback' : 'Cost Calculator'}</span>
                      <span>·</span>
                      <span>{new Date(quote.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {quote.characterOrScene}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {quote.customerName} · <span className="font-mono">{quote.customerPhone}</span>
                      {quote.customerEmail ? ` · ${quote.customerEmail}` : ''}
                    </div>
                    {quote.source === 'calculator' ? (
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {quote.commissionType.replace('_', ' ')} · Scale {quote.scaleFormat} · Finish{' '}
                        {quote.finishTier}
                        {quote.ledLighting ? ' · LED Lighting' : ''}
                        {quote.numberedPlaque ? ' · Brass Plaque' : ''}
                      </div>
                    ) : null}
                    {quote.notes ? (
                      <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200">
                        Client notes: {quote.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <div className="text-base font-bold text-[#2563EB] dark:text-[#22D3EE]">
                      {currencySymbol}{quote.estimatedMin}–{currencySymbol}{quote.estimatedMax}
                    </div>
                    <div className="text-xs text-slate-500">{quote.turnaround}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-900/8 dark:border-white/8">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Status
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [quote.id]: { ...draft, status: e.target.value as QuoteStatus },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                    >
                      {QUOTE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-6">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Internal Studio Note
                    </label>
                    <input
                      type="text"
                      value={draft.note}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [quote.id]: { ...draft, note: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="md:col-span-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={savingId === quote.id}
                      onClick={() => handleSave(quote)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                    >
                      {savingId === quote.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Save</span>
                    </button>

                    {confirmDeleteId === quote.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(quote)}
                          className="h-9 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 rounded-lg border border-slate-900/15 dark:border-white/15 px-2.5 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(quote.id)}
                        aria-label={`Delete ${quote.quoteNumber}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
