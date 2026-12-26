import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { localizeCategory, UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { Product, ProductVariant, SiteContent } from '../types.ts';

interface ProductModalProps {
  product: Product | null;
  content: SiteContent;
  lang: Language;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  content,
  lang,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id || '');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const t = UI_STRINGS[lang].modal;
  const activeVariant: ProductVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0] || {
      id: 'default',
      label: 'Standard Edition',
      sku: product.slug.toUpperCase(),
      minPrice: product.basePrice,
      maxPrice: product.maxBasePrice,
      turnaround: product.turnaround,
    };

  const cur = content.currencySymbol;
  const priceText =
    activeVariant.maxPrice > activeVariant.minPrice
      ? `${cur}${activeVariant.minPrice.toLocaleString()}–${cur}${activeVariant.maxPrice.toLocaleString()}`
      : `${cur}${activeVariant.minPrice.toLocaleString()}`;

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product, activeVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="relative flex w-full max-w-4xl max-h-[92dvh] sm:max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-slate-900/12 dark:border-white/12 bg-[#F7F6F2] dark:bg-[#0B1220] shadow-2xl">
        {/* Mobile sheet drag-handle affordance */}
        <div
          aria-hidden="true"
          className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0 bg-[#F7F6F2] dark:bg-[#0B1220]"
        >
          <span className="h-1.5 w-10 rounded-full bg-slate-400/45 dark:bg-slate-600/60" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full sm:rounded-lg bg-slate-950/65 text-white hover:bg-slate-950/85 active:scale-95 transition-all cursor-pointer"
        >
          <X className="h-5 w-5 sm:h-4 sm:w-4" />
        </button>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Product photography + desktop specs */}
          <div className="lg:col-span-6 flex flex-col bg-slate-200/60 dark:bg-slate-950/60">
            <div className="aspect-[16/11] sm:aspect-[4/3] w-full overflow-hidden">
              <img
                src={product.imageUrl}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            {product.specs.length > 0 ? (
              <div className="hidden lg:block p-6">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.specsHeading}
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {product.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#22D3EE]"
                      />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Right: Contiguous purchase module */}
          <div className="lg:col-span-6 flex flex-col p-4 sm:p-7">
            <div className="text-xs text-slate-500 dark:text-slate-400 pr-8 lg:pr-0">
              {localizeCategory(product.category, lang)}
              {product.badge ? ` · ${product.badge}` : ''}
              {' · '}
              <span className="font-mono">{activeVariant.sku}</span>
            </div>

            <h3
              id="product-modal-title"
              className="mt-1.5 sm:mt-2 font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {product.title}
            </h3>

            <div className="mt-2.5 sm:mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#2563EB] dark:text-[#22D3EE]">
                {priceText}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t.turnaround}: {activeVariant.turnaround}
              </span>
            </div>

            <p className="mt-3 sm:mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.fullDescription}
            </p>

            {/* Variants */}
            {product.variants.length > 0 ? (
              <div className="mt-5 sm:mt-6">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t.selectVariant}
                </label>
                <div className="mt-2.5 space-y-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl sm:rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all active:scale-[0.99] cursor-pointer ${
                          selected
                            ? 'border-[#2563EB] dark:border-[#22D3EE] bg-[#2563EB]/10 dark:bg-[#22D3EE]/10 text-slate-950 dark:text-white'
                            : 'border-slate-900/12 dark:border-white/12 hover:border-slate-900/30 dark:hover:border-white/30 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-medium leading-snug">{variant.label}</span>
                        <span className="font-mono tabular-nums text-xs shrink-0 font-semibold">
                          {cur}
                          {variant.minPrice}
                          {variant.maxPrice > variant.minPrice
                            ? `–${cur}${variant.maxPrice}`
                            : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Mobile specs placed below variant picker so shoppers reach purchase options immediately */}
            {product.specs.length > 0 ? (
              <div className="mt-5 border-t border-slate-900/10 dark:border-white/10 pt-4 lg:hidden">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.specsHeading}
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {product.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#22D3EE]"
                      />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Desktop inline action bar */}
            <div className="hidden lg:flex mt-auto pt-6 flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-slate-900/15 dark:border-white/15 bg-white/60 dark:bg-slate-900/60">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={t.decreaseQty}
                  className="inline-flex h-11 w-10 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label={t.increaseQty}
                  className="inline-flex h-11 w-10 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAdd}
                className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t.added}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {product.inStock
                        ? `${t.addToCart} · ${cur}${(activeVariant.minPrice * quantity).toLocaleString()}`
                        : t.onWaitlist}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet sticky thumb-zone Add to Cart footer */}
        <div className="lg:hidden shrink-0 border-t border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/95 dark:bg-[#0B1220]/95 backdrop-blur-md px-4 pt-3 pb-safe flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-xl border border-slate-900/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/75 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label={t.decreaseQty}
              className="inline-flex h-12 w-11 items-center justify-center text-slate-700 dark:text-slate-200 active:bg-slate-900/10 dark:active:bg-white/10 cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(25, q + 1))}
              aria-label={t.increaseQty}
              className="inline-flex h-12 w-11 items-center justify-center text-slate-700 dark:text-slate-200 active:bg-slate-900/10 dark:active:bg-white/10 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className="flex-1 min-w-0 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.added}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {product.inStock
                    ? `${t.addToCart} · ${cur}${(activeVariant.minPrice * quantity).toLocaleString()}`
                    : t.onWaitlist}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
