import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, MessageSquare, Phone, X } from 'lucide-react';
import { UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { SiteContent } from '../types.ts';

interface FloatingContactWidgetProps {
  content: SiteContent;
  lang: Language;
}

export const FloatingContactWidget: React.FC<FloatingContactWidgetProps> = ({ content, lang }) => {
  const t = UI_STRINGS[lang].contact;
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [quoteNumber, setQuoteNumber] = useState('');

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim()) {
      setError(t.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/custom-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'callback',
          commissionType: 'figure',
          characterOrScene: note.trim() || 'Studio callback inquiry',
          scaleFormat: '1:6',
          finishTier: 'artisan',
          ledLighting: false,
          numberedPlaque: false,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          notes: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.networkError);
        return;
      }
      setQuoteNumber(data.quoteNumber);
      setName('');
      setPhone('');
      setNote('');
    } catch {
      setError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  const telHref = `tel:${content.phone.replace(/[^\d+]/g, '')}`;

  return (
    <div
      ref={wrapperRef}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-6 sm:right-6 z-40 flex flex-col items-end"
    >
      {open ? (
        <div
          role="dialog"
          aria-label={t.contactPrefix}
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[340px] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-900/15 dark:border-white/15 bg-[#F7F6F2] dark:bg-[#0B1220] p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-900/10 dark:border-white/10">
            <div className="min-w-0">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                {t.contactPrefix} {content.businessName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {content.operatingHours}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <a
              href={telHref}
              className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border border-slate-900/12 dark:border-white/12 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white hover:border-[#2563EB] dark:hover:border-[#22D3EE] active:scale-[0.99] transition-all"
            >
              <span className="flex items-center gap-2.5 shrink-0">
                <Phone className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{t.callNow}</span>
              </span>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-300 truncate">
                {content.phone}
              </span>
            </a>

            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev);
                setQuoteNumber('');
                setError('');
              }}
              className="flex min-h-[48px] w-full items-center justify-between rounded-xl bg-[#2563EB] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.99] transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <MessageSquare className="h-4 w-4" />
                <span>{t.leaveRequest}</span>
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {showForm ? (
            <div className="mt-3.5 border-t border-slate-900/10 dark:border-white/10 pt-3.5">
              {quoteNumber ? (
                <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{t.callbackRequested}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {t.referenceSaved1} <span className="font-mono font-bold">{quoteNumber}</span>{' '}
                    {t.referenceSaved2}
                  </p>
                  <a
                    href="#custom-calculator"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
                  >
                    <span>{t.openFullEstimator}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <form onSubmit={handleCallbackSubmit} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.yourName}
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/75 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phoneNumber}
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/75 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.interestPlaceholder}
                    className="w-full rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/75 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  {error ? (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full h-11 sm:h-9 items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-slate-900 dark:bg-[#22D3EE] text-white dark:text-slate-950 text-sm sm:text-xs font-semibold hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    <span>{submitting ? t.sending : t.requestCallback}</span>
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.buttonAria}
        aria-expanded={open}
        className="relative inline-flex h-13 w-13 [@media(max-height:520px)]:h-11 [@media(max-height:520px)]:w-11 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-lg shadow-[#2563EB]/35 hover:bg-[#1D4ED8] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
      >
        {!open ? (
          <span
            aria-hidden="true"
            className="animate-phone-halo pointer-events-none absolute inset-0 rounded-full border-2 border-[#22D3EE]"
          />
        ) : null}
        <Phone
          className={`h-5 w-5 [@media(max-height:520px)]:h-4 [@media(max-height:520px)]:w-4 ${
            open ? '' : 'animate-phone-vibrate'
          }`}
        />
      </button>
    </div>
  );
};
