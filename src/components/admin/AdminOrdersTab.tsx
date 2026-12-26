import React, { useState } from 'react';
import { Loader2, Save, Search, Trash2 } from 'lucide-react';
import { adminFetch } from './AdminApi.ts';
import type { OrderRecord, OrderStatus } from '../../types.ts';

interface AdminOrdersTabProps {
  token: string;
  orders: OrderRecord[];
  currencySymbol: string;
  onRefresh: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'ready',
  'completed',
  'cancelled',
];

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  token,
  orders,
  currencySymbol,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [drafts, setDrafts] = useState<Record<number, { status: OrderStatus; note: string }>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const filtered = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerPhone.toLowerCase().includes(q) ||
      order.shippingAddress.toLowerCase().includes(q)
    );
  });

  const getDraft = (order: OrderRecord) =>
    drafts[order.id] || { status: order.status, note: order.workshopNote };

  const handleSave = async (order: OrderRecord) => {
    const draft = getDraft(order);
    setSavingId(order.id);
    setMessage('');
    try {
      await adminFetch(`/api/admin/orders/${order.id}`, token, {
        method: 'PUT',
        body: JSON.stringify({
          status: draft.status,
          workshopNote: draft.note,
        }),
      });
      setMessage(`Saved ${order.orderNumber}`);
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update order');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (order: OrderRecord) => {
    setSavingId(order.id);
    setMessage('');
    try {
      await adminFetch(`/api/admin/orders/${order.id}`, token, {
        method: 'DELETE',
      });
      setConfirmDeleteId(null);
      setMessage(`Deleted ${order.orderNumber}`);
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to delete order');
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
            placeholder="Search order code, collector name, phone..."
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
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
          No orders match your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const draft = getDraft(order);
            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {order.orderNumber}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleString()} · {order.customerName} ·{' '}
                      <span className="font-mono">{order.customerPhone}</span>
                      {order.customerEmail ? ` · ${order.customerEmail}` : ''}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      Ship to: {order.shippingAddress}
                      {order.postalCode ? `, ${order.postalCode}` : ''}
                      {order.deliveryNotes ? ` (Note: ${order.deliveryNotes})` : ''}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-base font-bold text-[#2563EB] dark:text-[#22D3EE]">
                      {currencySymbol}{order.total.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500">
                      Subtotal {currencySymbol}{order.subtotal.toFixed(2)} + Ship{' '}
                      {order.shippingFee === 0
                        ? 'Free'
                        : `${currencySymbol}${order.shippingFee.toFixed(2)}`}
                    </div>
                  </div>
                </div>

                {/* Line items */}
                <div className="rounded-lg bg-slate-900/[0.04] dark:bg-white/[0.04] p-3 space-y-1 text-xs">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-3">
                      <span>
                        {item.title} ({item.variantLabel}) ×{item.quantity}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {currencySymbol}{item.lineTotal.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Controls */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Status
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, status: e.target.value as OrderStatus },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-6">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Public Dispatch / Studio Note (shown in Order Tracker)
                    </label>
                    <input
                      type="text"
                      value={draft.note}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, note: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="md:col-span-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => handleSave(order)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                    >
                      {savingId === order.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Save</span>
                    </button>

                    {confirmDeleteId === order.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(order)}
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
                        onClick={() => setConfirmDeleteId(order.id)}
                        aria-label={`Delete ${order.orderNumber}`}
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
