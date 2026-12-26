import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { CartItem, SiteContent } from '../types.ts';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  content: SiteContent;
  lang: Language;
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  content,
  lang,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const t = UI_STRINGS[lang].cart;
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderNumber: string;
    total: number;
    itemCount: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const cur = content.currencySymbol;
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee =
    items.length === 0
      ? 0
      : subtotal >= content.freeShippingThreshold
      ? 0
      : content.standardShippingFee;
  const total = subtotal + shippingFee;
  const remainingForFree = Math.max(0, content.freeShippingThreshold - subtotal);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setError(t.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          shippingAddress: shippingAddress.trim(),
          postalCode: postalCode.trim(),
          deliveryNotes: deliveryNotes.trim(),
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.networkError);
        return;
      }

      setOrderConfirmation({
        orderNumber: data.orderNumber,
        total: data.total,
        itemCount: data.itemCount,
      });
      onClearCart();
      setDeliveryNotes('');
    } catch {
      setError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
    >
      <div className="flex h-[100dvh] w-full max-w-md flex-col border-l border-slate-900/12 dark:border-white/12 bg-[#F7F6F2] dark:bg-[#0B1220] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-900/10 dark:border-white/10 px-4 sm:px-5 h-14 sm:h-16 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5 sm:h-4 sm:w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 sm:py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5">
          {orderConfirmation ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{t.orderConfirmed}</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {t.orderText1}{' '}
                <span className="font-mono font-bold">{orderConfirmation.orderNumber}</span>{' '}
                {t.orderText2} {orderConfirmation.itemCount} {t.orderText3}{' '}
                <span className="font-mono tabular-nums font-bold">
                  {cur}{orderConfirmation.total.toFixed(2)}
                </span>{' '}
                {t.orderQueued}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t.saveCodeHint}
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderConfirmation(null);
                  onClose();
                }}
                className="inline-flex rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                {t.continueBrowsing}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                {t.emptyTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.emptyDesc}
              </p>
            </div>
          ) : (
            <>
              {/* Free shipping notice */}
              <div className="rounded-lg border border-slate-900/10 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300">
                {remainingForFree === 0 ? (
                  <span className="font-medium text-emerald-700 dark:text-emerald-300">
                    {t.freeUnlocked}
                  </span>
                ) : (
                  <span>
                    {t.addPrefix}{' '}
                    <span className="font-mono tabular-nums font-semibold">
                      {cur}{remainingForFree.toFixed(2)}
                    </span>{' '}
                    {t.addMiddle} ({t.thresholdLabel} {cur}
                    {content.freeShippingThreshold}).
                  </span>
                )}
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.productId}::${item.variantId}`}
                    className="flex gap-3 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/70 p-3"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-16 w-20 shrink-0 rounded-lg object-cover bg-slate-200 dark:bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.variantId)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex h-9 w-9 -mr-1.5 -mt-1.5 items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.variantLabel}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-slate-900/15 dark:border-white/15">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.variantId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono tabular-nums text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.variantId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
                          {cur}{(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 border-y border-slate-900/10 dark:border-white/10 py-3.5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.subtotal}</span>
                  <span className="font-mono tabular-nums">{cur}{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.dispatch}</span>
                  <span className="font-mono tabular-nums">
                    {shippingFee === 0 ? t.free : `${cur}${shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-base font-bold text-slate-900 dark:text-white">
                  <span>{t.total}</span>
                  <span className="font-mono tabular-nums">{cur}{total.toFixed(2)}</span>
                </div>
                <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                  {content.paymentNote}
                </p>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {t.detailsHeading}
                </h3>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.fullName}
                  className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t.phone}
                    className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder={t.emailOpt}
                    className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  required
                  autoComplete="street-address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder={t.address}
                  className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={t.postalCode}
                    className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder={t.deliveryNote}
                    className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                {error ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full h-12 sm:h-11 items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>
                    {submitting
                      ? t.confirming
                      : `${t.placeOrder} · ${cur}${total.toFixed(2)}`}
                  </span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
