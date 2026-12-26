import React, { useMemo, useState } from 'react';
import { Globe, Loader2, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import { CATALOG_CATEGORIES } from '../../data/defaults.ts';
import { LANGUAGE_OPTIONS, localizeProduct } from '../../data/translations.ts';
import { adminFetch, adminUploadFile } from './AdminApi.ts';
import type {
  Language,
  Product,
  ProductTranslation,
  ProductVariant,
  SecondaryLanguage,
} from '../../types.ts';

interface AdminProductsTabProps {
  token: string;
  products: Product[];
  currencySymbol: string;
  onRefresh: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100';
const TEXTAREA_CLASS =
  'w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100';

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
    translations: {},
  };
}

function hasCustomTranslation(product: Product, lang: SecondaryLanguage): boolean {
  const tr = product.translations?.[lang];
  if (!tr) return false;
  return Object.keys(tr).length > 0;
}

export const AdminProductsTab: React.FC<AdminProductsTabProps> = ({
  token,
  products,
  currencySymbol,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<Product | null>(null);
  const [editLang, setEditLang] = useState<Language>('en');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [message, setMessage] = useState('');

  const localizedEditing = useMemo(
    () => (editing ? localizeProduct(editing, editLang, { preserveEmptyOverrides: true }) : null),
    [editing, editLang]
  );

  const openEditor = (product: Product) => {
    setEditing({
      ...product,
      specs: [...product.specs],
      variants: product.variants.map((v) => ({ ...v })),
      translations: product.translations
        ? JSON.parse(JSON.stringify(product.translations))
        : {},
    });
    setEditLang('en');
    setMessage('');
  };

  const updateLocalizedProductField = <
    K extends keyof Omit<ProductTranslation, 'variantLabels'>,
  >(
    key: K,
    value: NonNullable<ProductTranslation[K]>
  ) => {
    setEditing((prev) => {
      if (!prev) return prev;
      if (editLang === 'en') {
        return { ...prev, [key]: value };
      }
      const secLang: SecondaryLanguage = editLang;
      const existingMap = prev.translations || {};
      const existingLang = existingMap[secLang] || {};
      return {
        ...prev,
        translations: {
          ...existingMap,
          [secLang]: {
            ...existingLang,
            [key]: value,
          },
        },
      };
    });
  };

  const updateVariantLabel = (variantId: string, idx: number, value: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      if (editLang === 'en') {
        const next = prev.variants.map((v, i) => (i === idx ? { ...v, label: value } : v));
        return { ...prev, variants: next };
      }
      const secLang: SecondaryLanguage = editLang;
      const existingMap = prev.translations || {};
      const existingLang = existingMap[secLang] || {};
      return {
        ...prev,
        translations: {
          ...existingMap,
          [secLang]: {
            ...existingLang,
            variantLabels: {
              ...(existingLang.variantLabels || {}),
              [variantId]: value,
            },
          },
        },
      };
    });
  };

  const clearProductLangOverrides = (lang: SecondaryLanguage) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const nextTranslations = { ...(prev.translations || {}) };
      delete nextTranslations[lang];
      return { ...prev, translations: nextTranslations };
    });
    const label = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.native || lang.toUpperCase();
    setMessage(`Cleared ${label} overrides for this product. Click Save Product to apply.`);
  };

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

    // Ensure base EN title exists even if admin created a new product starting on UK/BE tab
    const fallbackTitle =
      editing.title.trim() ||
      editing.translations?.uk?.title?.trim() ||
      editing.translations?.be?.title?.trim() ||
      '';
    if (!fallbackTitle) {
      setMessage('Please enter a product title before saving.');
      return;
    }

    const payload: Product = {
      ...editing,
      title: editing.title.trim() || fallbackTitle,
    };

    setSaving(true);
    setMessage('');
    try {
      if (payload.id) {
        await adminFetch(`/api/admin/products/${payload.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMessage(`Updated "${payload.title}" across all languages.`);
      } else {
        await adminFetch('/api/admin/products', token, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMessage(`Created "${payload.title}".`);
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

  const removeVariant = (idx: number) => {
    if (!editing) return;
    const removed = editing.variants[idx];
    const nextVariants = editing.variants.filter((_, i) => i !== idx);
    const nextTranslations = { ...(editing.translations || {}) };
    if (removed?.id) {
      for (const lang of ['uk', 'be'] as SecondaryLanguage[]) {
        const labels = nextTranslations[lang]?.variantLabels;
        if (labels && removed.id in labels) {
          const cloned = { ...labels };
          delete cloned[removed.id];
          nextTranslations[lang] = { ...nextTranslations[lang], variantLabels: cloned };
        }
      }
    }
    setEditing({ ...editing, variants: nextVariants, translations: nextTranslations });
  };

  const activeLangMeta = LANGUAGE_OPTIONS.find((l) => l.code === editLang) || LANGUAGE_OPTIONS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Catalog Editions ({products.length})
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {confirmRestore ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="min-h-[40px] rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Confirm Restore
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestore(false)}
                className="min-h-[40px] rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openEditor(emptyProduct())}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {message ? (
        <p className="rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">
          {message}
        </p>
      ) : null}

      {editing && localizedEditing ? (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#2563EB]/40 bg-white/95 dark:bg-slate-900/90 p-4 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
              {editing.id ? `Edit: ${editing.title}` : 'New Catalog Product'}
            </h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close product editor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Shared Product Settings */}
          <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/40 p-3.5 sm:p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Shared Product Settings (All Languages)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={INPUT_CLASS}
                >
                  {CATALOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                  }
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.inStock}
                    onChange={(e) => setEditing({ ...editing, inStock: e.target.checked })}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  <span>In Stock (uncheck for Waitlist)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Product Image URL or Upload</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="/uploads/... or /src/assets/images/..."
                  className="flex-1 min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-mono"
                />
                <label className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-900/15 dark:border-white/15 px-3.5 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer shrink-0">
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
          </div>

          {/* Language Selector Bar for Localized Product Fields */}
          <div className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/[0.03] dark:bg-[#22D3EE]/[0.04] p-3.5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                  Product Copy Language · {activeLangMeta.native} ({activeLangMeta.short})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = editLang === opt.code;
                  const customized = opt.code !== 'en' && hasCustomTranslation(editing, opt.code);
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setEditLang(opt.code)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="font-mono">{opt.short}</span>
                      <span>{opt.native}</span>
                      {customized ? (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active ? 'bg-white' : 'bg-[#2563EB] dark:bg-[#22D3EE]'
                          }`}
                        />
                      ) : null}
                    </button>
                  );
                })}

                {editLang !== 'en' && hasCustomTranslation(editing, editLang) ? (
                  <button
                    type="button"
                    onClick={() => clearProductLangOverrides(editLang)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-amber-500/40 px-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset {editLang.toUpperCase()}</span>
                  </button>
                ) : null}
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Edit title, badge, turnaround, descriptions, specs, and variant labels independently for{' '}
              {activeLangMeta.native}. Prices, SKUs, and photos remain shared.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Title ({activeLangMeta.short}) {editLang === 'en' ? '*' : ''}
              </label>
              <input
                type="text"
                required={editLang === 'en'}
                value={localizedEditing.title}
                onChange={(e) => updateLocalizedProductField('title', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Badge / Edition Note ({activeLangMeta.short})
              </label>
              <input
                type="text"
                value={localizedEditing.badge}
                onChange={(e) => updateLocalizedProductField('badge', e.target.value)}
                placeholder="e.g. Edition of 250"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Turnaround ({activeLangMeta.short})
              </label>
              <input
                type="text"
                value={localizedEditing.turnaround}
                onChange={(e) => updateLocalizedProductField('turnaround', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Short Description ({activeLangMeta.short})
              </label>
              <textarea
                rows={2}
                value={localizedEditing.shortDescription}
                onChange={(e) => updateLocalizedProductField('shortDescription', e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Full Description ({activeLangMeta.short})
              </label>
              <textarea
                rows={2}
                value={localizedEditing.fullDescription}
                onChange={(e) => updateLocalizedProductField('fullDescription', e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>

          {/* Specs editor */}
          <div>
            <label className="block text-xs font-medium mb-1">
              Specifications ({activeLangMeta.short} · one line per bullet)
            </label>
            <textarea
              rows={3}
              value={localizedEditing.specs.join('\n')}
              onChange={(e) =>
                updateLocalizedProductField(
                  'specs',
                  e.target.value.split('\n').map((s) => s.trim())
                )
              }
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs"
            />
          </div>

          {/* Variants editor */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold">
                Variants & Price Ranges (Labels in {activeLangMeta.short} · SKU & Prices shared)
              </label>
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

            {editing.variants.map((variant, idx) => {
              const displayVariant = localizedEditing.variants[idx] || variant;
              return (
                <div
                  key={variant.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-lg border border-slate-900/10 dark:border-white/10 p-2.5"
                >
                  <input
                    type="text"
                    value={displayVariant.label}
                    onChange={(e) => updateVariantLabel(variant.id, idx, e.target.value)}
                    placeholder={`Variant label (${activeLangMeta.short})`}
                    className="sm:col-span-4 min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs"
                  />
                  <input
                    type="text"
                    value={variant.sku}
                    onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                    placeholder="SKU"
                    className="sm:col-span-2 min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-mono"
                  />
                  <input
                    type="number"
                    value={variant.minPrice}
                    onChange={(e) => updateVariant(idx, { minPrice: Number(e.target.value) || 0 })}
                    placeholder="Min"
                    className="sm:col-span-2 min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-mono"
                  />
                  <input
                    type="number"
                    value={variant.maxPrice}
                    onChange={(e) => updateVariant(idx, { maxPrice: Number(e.target.value) || 0 })}
                    placeholder="Max"
                    className="sm:col-span-2 min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-mono"
                  />
                  <div className="sm:col-span-2 flex items-center gap-1">
                    <input
                      type="text"
                      value={variant.turnaround}
                      onChange={(e) => updateVariant(idx, { turnaround: e.target.value })}
                      placeholder="Days"
                      className="min-w-0 flex-1 min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2 py-1.5 text-base sm:text-xs"
                    />
                    {editing.variants.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeVariant(idx)}
                        aria-label="Remove variant"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[40px] rounded-lg border border-slate-900/15 dark:border-white/15 px-4 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Product</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((product) => {
          const hasUk = hasCustomTranslation(product, 'uk');
          const hasBe = hasCustomTranslation(product, 'be');
          return (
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
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    #{product.sortOrder} · {product.category} ·{' '}
                    {product.inStock ? 'In Stock' : 'Waitlist'}
                  </span>
                </div>
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {product.title}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="font-mono tabular-nums text-xs text-[#2563EB] dark:text-[#22D3EE]">
                    {currencySymbol}
                    {product.basePrice}–{currencySymbol}
                    {product.maxBasePrice} · {product.variants.length} variant(s)
                  </span>
                  <div className="flex items-center gap-1 font-mono text-[10px]">
                    <span className="rounded bg-slate-900/8 dark:bg-white/10 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                      EN
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 ${
                        hasUk
                          ? 'bg-[#2563EB]/15 text-[#2563EB] dark:bg-[#22D3EE]/15 dark:text-[#22D3EE] font-semibold'
                          : 'bg-slate-900/5 dark:bg-white/5 text-slate-400'
                      }`}
                    >
                      UK
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 ${
                        hasBe
                          ? 'bg-[#2563EB]/15 text-[#2563EB] dark:bg-[#22D3EE]/15 dark:text-[#22D3EE] font-semibold'
                          : 'bg-slate-900/5 dark:bg-white/5 text-slate-400'
                      }`}
                    >
                      BE
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor(product)}
                    className="min-h-[36px] rounded-md border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Edit (EN / UK / BE)
                  </button>
                  {confirmDeleteId === product.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="min-h-[36px] rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] rounded-md border border-slate-900/15 dark:border-white/15 px-2.5 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      aria-label={`Delete ${product.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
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
    </div>
  );
};
