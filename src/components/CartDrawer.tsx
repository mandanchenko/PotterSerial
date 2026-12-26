import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, SiteContent } from '../types.ts';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  content: SiteContent;
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  content,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      setError('Please fill in your name, phone number, and shipping address.');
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
        setError(data.error || 'Could not place order.');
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
      setError('Network error while submitting order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-900/12 dark:border-white/12 bg-[#F7F6F2] dark:bg-[#0B1220] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-900/10 dark:border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE]" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Collector Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {orderConfirmation ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>Order Confirmed</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                Your order{' '}
                <span className="font-mono font-bold">{orderConfirmation.orderNumber}</span>{' '}
                for {orderConfirmation.itemCount} item(s) totaling{' '}
                <span className="font-mono tabular-nums font-bold">
                  {cur}{orderConfirmation.total.toFixed(2)}
                </span>{' '}
                is queued with our London atelier.
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Save your order code to check casting and courier status anytime in the Track Order section below.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderConfirmation(null);
                  onClose();
                }}
                className="inline-flex rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                Your collector cart is empty.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select any figure, diorama, or wand replica from the catalog to begin.
              </p>
            </div>
          ) : (
            <>
              {/* Free shipping notice */}
              <div className="rounded-lg border border-slate-900/10 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300">
                {remainingForFree === 0 ? (
                  <span className="font-medium text-emerald-700 dark:text-emerald-300">
                    Complimentary insured courier dispatch unlocked.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <span className="font-mono tabular-nums font-semibold">
                      {cur}{remainingForFree.toFixed(2)}
                    </span>{' '}
                    more for free insured dispatch (threshold {cur}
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
                          className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.variantLabel}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-slate-900/15 dark:border-white/15">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.variantId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.variantId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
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
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{cur}{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Insured Dispatch</span>
                  <span className="font-mono tabular-nums">
                    {shippingFee === 0 ? 'Free' : `${cur}${shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-base font-bold text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">{cur}{total.toFixed(2)}</span>
                </div>
                <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                  {content.paymentNote}
                </p>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Collector Dispatch Details
                </h3>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name *"
                  className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone number *"
                    className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Street address & city *"
                  className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal / ZIP code"
                    className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Delivery note (optional)"
                    className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                {error ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>
                    {submitting
                      ? 'Confirming Order...'
                      : `Place Order · ${cur}${total.toFixed(2)}`}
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
