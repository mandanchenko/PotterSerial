import React, { useState } from 'react';
import { Loader2, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import { CATALOG_CATEGORIES } from '../../data/defaults.ts';
import { adminFetch, adminUploadFile } from './AdminApi.ts';
import type { Product, ProductVariant } from '../../types.ts';

interface AdminProductsTabProps {
  token: string;
  products: Product[];
  currencySymbol: string;
  onRefresh: () => void;
}

function emptyProduct(): Product {
  return {
    id: '',
    slug: '',
    title: '',
    category: CATALOG_CATEGORIES[0],
    shortDescription: '',
    fullDescription: '',
    imageUrl: '',
    badge: '',
    basePrice: 180,
    maxBasePrice: 240,
    turnaround: '5–8 business days',
    inStock: true,
    sortOrder: 10,
    specs: ['Scale: 1:6 cold-cast polystone resin'],
    variants: [
      {
        id: 'var-default',
        label: 'Collector Edition',
        sku: 'SH-NEW-01',
        minPrice: 180,
        maxPrice: 210,
        turnaround: '5–8 business days',
      },
    ],
  };
}

export const AdminProductsTab: React.FC<AdminProductsTabProps> = ({
  token,
  products,
  currencySymbol,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [message, setMessage] = useState('');

  const handleUploadImage = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setMessage('');
    try {
      const { url } = await adminUploadFile('/api/admin/upload', token, file);
      setEditing({ ...editing, imageUrl: url });
      setMessage('Image uploaded successfully.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMessage('');
    try {
      if (editing.id) {
        await adminFetch(`/api/admin/products/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        setMessage(`Updated "${editing.title}".`);
      } else {
        await adminFetch('/api/admin/products', token, {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        setMessage(`Created "${editing.title}".`);
      }
      setEditing(null);
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    setMessage('');
    try {
      await adminFetch(`/api/admin/products/${id}`, token, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setMessage('Product deleted.');
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = async () => {
    setSaving(true);
    setMessage('');
    try {
      await adminFetch('/api/admin/products/restore-defaults', token, { method: 'POST' });
      setConfirmRestore(false);
      setEditing(null);
      setMessage('Default SeriallHarry catalog restored.');
      onRefresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setSaving(false);
    }
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editing) return;
    const next = editing.variants.map((v, i) => (i === idx ? { ...v, ...patch } : v));
    setEditing({ ...editing, variants: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Catalog Editions ({products.length})
        </h3>
        <div className="flex items-center gap-2">
          {confirmRestore ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="h-9 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Confirm Restore
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestore(false)}
                className="h-9 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setEditing(emptyProduct())}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {message ? (
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">{message}</p>
      ) : null}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#2563EB]/40 bg-white/95 dark:bg-slate-900/90 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {editing.id ? `Edit: ${editing.title}` : 'New Catalog Product'}
            </h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {CATALOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Badge / Edition Note</label>
              <input
                type="text"
                value={editing.badge}
                onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                placeholder="e.g. Edition of 250"
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium mb-1">Turnaround</label>
                <input
                  type="text"
                  value={editing.turnaround}
                  onChange={(e) => setEditing({ ...editing, turnaround: e.target.value })}
                  className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Image URL + Upload */}
          <div>
            <label className="block text-xs font-medium mb-1">Product Image URL or Upload</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                placeholder="/uploads/... or /src/assets/images/..."
                className="flex-1 rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
              />
              <label className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-900/15 dark:border-white/15 px-3.5 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer shrink-0">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadImage(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Short Description</label>
              <textarea
                rows={2}
                value={editing.shortDescription}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Full Description</label>
              <textarea
                rows={2}
                value={editing.fullDescription}
                onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={editing.inStock}
              onChange={(e) => setEditing({ ...editing, inStock: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            <span>Available in stock (uncheck to mark Waitlist)</span>
          </label>

          {/* Specs editor */}
          <div>
            <label className="block text-xs font-medium mb-1">
              Specifications (one line per bullet)
            </label>
            <textarea
              rows={3}
              value={editing.specs.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  specs: e.target.value.split('\n').map((s) => s.trim()),
                })
              }
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>

          {/* Variants editor */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold">Variants & Price Ranges</label>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    variants: [
                      ...editing.variants,
                      {
                        id: `var-${Date.now()}`,
                        label: 'New Variant',
                        sku: `SH-${editing.variants.length + 1}`,
                        minPrice: editing.basePrice || 150,
                        maxPrice: editing.maxBasePrice || 200,
                        turnaround: editing.turnaround,
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                + Add Variant
              </button>
            </div>

            {editing.variants.map((variant, idx) => (
              <div
                key={variant.id || idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-lg border border-slate-900/10 dark:border-white/10 p-2.5"
              >
                <input
                  type="text"
                  value={variant.label}
                  onChange={(e) => updateVariant(idx, { label: e.target.value })}
                  placeholder="Variant label"
                  className="sm:col-span-4 rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={variant.sku}
                  onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                  placeholder="SKU"
                  className="sm:col-span-2 rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="number"
                  value={variant.minPrice}
                  onChange={(e) => updateVariant(idx, { minPrice: Number(e.target.value) || 0 })}
                  placeholder="Min"
                  className="sm:col-span-2 rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="number"
                  value={variant.maxPrice}
                  onChange={(e) => updateVariant(idx, { maxPrice: Number(e.target.value) || 0 })}
                  placeholder="Max"
                  className="sm:col-span-2 rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                />
                <div className="sm:col-span-2 flex items-center gap-1">
                  <input
                    type="text"
                    value={variant.turnaround}
                    onChange={(e) => updateVariant(idx, { turnaround: e.target.value })}
                    placeholder="Days"
                    className="min-w-0 flex-1 rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                  />
                  {editing.variants.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          variants: editing.variants.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 rounded-lg border border-slate-900/15 dark:border-white/15 px-4 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Product</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="flex gap-4 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4"
          >
            <img
              src={product.imageUrl}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="h-20 w-24 shrink-0 rounded-lg object-cover bg-slate-200 dark:bg-slate-800"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                #{product.sortOrder} · {product.category} · {product.inStock ? 'In Stock' : 'Waitlist'}
              </div>
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                {product.title}
              </div>
              <div className="font-mono tabular-nums text-xs text-[#2563EB] dark:text-[#22D3EE] mt-1">
                {currencySymbol}{product.basePrice}–{currencySymbol}{product.maxBasePrice} ·{' '}
                {product.variants.length} variant(s)
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing({ ...product })}
                  className="h-8 rounded-md border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  Edit
                </button>
                {confirmDeleteId === product.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="h-8 rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-8 rounded-md border border-slate-900/15 dark:border-white/15 px-2.5 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(product.id)}
                    aria-label={`Delete ${product.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
