import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import type {
  CommissionType,
  FinishTier,
  QuoteEstimateResult,
  ScaleFormat,
  SiteContent,
} from '../types.ts';

interface CustomQuoteCalculatorProps {
  content: SiteContent;
}

const COMMISSION_OPTIONS: { value: CommissionType; label: string; sub: string }[] = [
  { value: 'figure', label: 'Character Figure', sub: 'Full sculpted resin figure' },
  { value: 'diorama', label: 'Episode Diorama', sub: 'Multi-piece architectural scene' },
  { value: 'prop_replica', label: 'Prop Replica', sub: 'Turned wand or artifact' },
  { value: 'display_case', label: 'Custom Display Case', sub: 'UV acrylic & LED vitrine' },
];

const SCALE_OPTIONS: { value: ScaleFormat; label: string }[] = [
  { value: '1:12', label: '1:12 Desk' },
  { value: '1:10', label: '1:10 Cabinet' },
  { value: '1:6', label: '1:6 Collector' },
  { value: '1:4', label: '1:4 Museum' },
];

const FINISH_OPTIONS: { value: FinishTier; label: string; desc: string }[] = [
  { value: 'collector', label: 'Collector Paint', desc: 'Clean matte-satin studio finish' },
  { value: 'artisan', label: 'Artisan Patina', desc: 'Hand-weathered fabrics & washes' },
  { value: 'museum', label: 'Museum Master', desc: 'Glass eyes, metallic leaf & proof card' },
];

export const CustomQuoteCalculator: React.FC<CustomQuoteCalculatorProps> = ({ content }) => {
  const [commissionType, setCommissionType] = useState<CommissionType>('figure');
  const [scaleFormat, setScaleFormat] = useState<ScaleFormat>('1:6');
  const [finishTier, setFinishTier] = useState<FinishTier>('artisan');
  const [ledLighting, setLedLighting] = useState(true);
  const [numberedPlaque, setNumberedPlaque] = useState(true);
  const [characterOrScene, setCharacterOrScene] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [estimate, setEstimate] = useState<QuoteEstimateResult | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedQuote, setSubmittedQuote] = useState<{
    quoteNumber: string;
    totalMin: number;
    totalMax: number;
    turnaround: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setEstimating(true);
    fetch('/api/custom-quote/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commissionType,
        scaleFormat,
        finishTier,
        ledLighting,
        numberedPlaque,
      }),
    })
      .then((res) => res.json())
      .then((data: QuoteEstimateResult) => {
        if (active) setEstimate(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setEstimating(false);
      });

    return () => {
      active = false;
    };
  }, [commissionType, scaleFormat, finishTier, ledLighting, numberedPlaque]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Please enter your name and phone number so our studio can reach you.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/custom-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'calculator',
          commissionType,
          characterOrScene: characterOrScene.trim() || 'Custom Harry Potter Series Commission',
          scaleFormat,
          finishTier,
          ledLighting,
          numberedPlaque,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit commission request.');
        return;
      }

      setSubmittedQuote({
        quoteNumber: data.quoteNumber,
        totalMin: data.estimate.totalMin,
        totalMax: data.estimate.totalMax,
        turnaround: data.estimate.turnaround,
      });
      setCharacterOrScene('');
      setNotes('');
    } catch {
      setError('Network error while submitting quote. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const cur = content.currencySymbol;

  return (
    <section
      id="custom-calculator"
      className="relative z-10 scroll-mt-20 py-16 sm:py-24 px-4 sm:px-6 bg-[#F7F6F2]/65 dark:bg-[#070B14]/65 backdrop-blur-[2px]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {content.calculatorHeading}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {content.calculatorSubheading}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Configuration Controls */}
          <div className="lg:col-span-7 space-y-6 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 sm:p-7 backdrop-blur-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                1. Commission Type
              </label>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMISSION_OPTIONS.map((opt) => {
                  const active = commissionType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCommissionType(opt.value)}
                      className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2563EB] dark:border-[#22D3EE] bg-[#2563EB]/10 dark:bg-[#22D3EE]/10'
                          : 'border-slate-900/12 dark:border-white/12 hover:border-slate-900/30 dark:hover:border-white/30'
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                2. Scale Format
              </label>
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SCALE_OPTIONS.map((opt) => {
                  const active = scaleFormat === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setScaleFormat(opt.value)}
                      className={`rounded-lg border px-3 py-2.5 text-center text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                3. Finish & Paint Grade
              </label>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FINISH_OPTIONS.map((opt) => {
                  const active = finishTier === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFinishTier(opt.value)}
                      className={`rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2563EB] dark:border-[#22D3EE] bg-[#2563EB]/10 dark:bg-[#22D3EE]/10'
                          : 'border-slate-900/12 dark:border-white/12 hover:border-slate-900/30 dark:hover:border-white/30'
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-start gap-3 rounded-xl border border-slate-900/12 dark:border-white/12 p-3.5 cursor-pointer hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]">
                <input
                  type="checkbox"
                  checked={ledLighting}
                  onChange={(e) => setLedLighting(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#2563EB]"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900 dark:text-white">
                    Integrated Micro-LED Lighting
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    USB-C warm/cool plinth illumination
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-slate-900/12 dark:border-white/12 p-3.5 cursor-pointer hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]">
                <input
                  type="checkbox"
                  checked={numberedPlaque}
                  onChange={(e) => setNumberedPlaque(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#2563EB]"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900 dark:text-white">
                    Engraved Brass Edition Plaque
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Custom inscription & serial code
                  </span>
                </span>
              </label>
            </div>
          </div>

          {/* Right: Live Estimate + Submission Form */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-900/12 dark:border-white/12 bg-white/90 dark:bg-slate-900/80 p-5 sm:p-7 backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Studio Estimate Range
              </h3>
              {estimating ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB] dark:text-[#22D3EE]" />
              ) : null}
            </div>

            {estimate ? (
              <div className="mt-4 space-y-2.5 border-b border-slate-900/10 dark:border-white/10 pb-5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Sculpting & Studio Finish</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {cur}{estimate.sculptMin}–{cur}{estimate.sculptMax}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>LED & Plaque Upgrades</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {estimate.optionsMax > 0
                      ? `${cur}${estimate.optionsMin}–${cur}${estimate.optionsMax}`
                      : `${cur}0`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Insured Foam-Vault Dispatch</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {cur}{estimate.dispatchFee}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-slate-900/8 dark:border-white/8 flex items-baseline justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Estimated Total
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Turnaround: {estimate.turnaround}
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#2563EB] dark:text-[#22D3EE]">
                    {cur}{estimate.totalMin}–{cur}{estimate.totalMax}
                  </div>
                </div>
              </div>
            ) : null}

            {submittedQuote ? (
              <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Commission Quote Logged</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  Reference{' '}
                  <span className="font-mono font-semibold">{submittedQuote.quoteNumber}</span>{' '}
                  has been saved ({cur}{submittedQuote.totalMin}–{cur}{submittedQuote.totalMax},{' '}
                  {submittedQuote.turnaround}). Our London sculptors will follow up shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuote(null)}
                  className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Submit another commission
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="calc-scene"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Character, Creature, or Episode Scene
                  </label>
                  <input
                    id="calc-scene"
                    type="text"
                    value={characterOrScene}
                    onChange={(e) => setCharacterOrScene(e.target.value)}
                    placeholder="e.g., Hermione in the Library, Episode 4"
                    className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="calc-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Name *
                    </label>
                    <input
                      id="calc-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="calc-phone"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="calc-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+44 ..."
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="calc-email"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Email (optional)
                  </label>
                  <input
                    id="calc-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="collector@example.com"
                    className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-notes"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Reference Notes (pose, house colors, base engraving)
                  </label>
                  <textarea
                    id="calc-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share episode reference, pose preference, or shelf dimensions..."
                    className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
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
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Sending Request...' : 'Request Studio Quote'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
