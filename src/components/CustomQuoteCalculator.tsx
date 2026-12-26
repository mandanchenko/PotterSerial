import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { localizeTurnaroundText, UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type {
  CommissionType,
  FinishTier,
  QuoteEstimateResult,
  ScaleFormat,
  SiteContent,
} from '../types.ts';

interface CustomQuoteCalculatorProps {
  content: SiteContent;
  lang: Language;
}

const COMMISSION_VALUES: CommissionType[] = [
  'figure',
  'diorama',
  'prop_replica',
  'display_case',
];

const SCALE_VALUES: ScaleFormat[] = ['1:12', '1:10', '1:6', '1:4'];

const FINISH_VALUES: FinishTier[] = ['collector', 'artisan', 'museum'];

export const CustomQuoteCalculator: React.FC<CustomQuoteCalculatorProps> = ({ content, lang }) => {
  const t = UI_STRINGS[lang].calculator;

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
      setError(t.requiredError);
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
        setError(data.error || t.networkError);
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
      setError(t.networkError);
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
                {t.step1}
              </label>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMISSION_VALUES.map((val) => {
                  const opt = t.commissionTypes[val];
                  const active = commissionType === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCommissionType(val)}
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
                {t.step2}
              </label>
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SCALE_VALUES.map((val) => {
                  const active = scaleFormat === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setScaleFormat(val)}
                      className={`rounded-lg border px-3 py-2.5 text-center text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {t.scaleFormats[val]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.step3}
              </label>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FINISH_VALUES.map((val) => {
                  const opt = t.finishTiers[val];
                  const active = finishTier === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFinishTier(val)}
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
                    {t.ledTitle}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {t.ledDesc}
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
                    {t.plaqueTitle}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {t.plaqueDesc}
                  </span>
                </span>
              </label>
            </div>
          </div>

          {/* Right: Live Estimate + Submission Form */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-900/12 dark:border-white/12 bg-white/90 dark:bg-slate-900/80 p-5 sm:p-7 backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t.estimateHeading}
              </h3>
              {estimating ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB] dark:text-[#22D3EE]" />
              ) : null}
            </div>

            {estimate ? (
              <div className="mt-4 space-y-2.5 border-b border-slate-900/10 dark:border-white/10 pb-5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.sculptFinish}</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {cur}{estimate.sculptMin}–{cur}{estimate.sculptMax}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.upgrades}</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {estimate.optionsMax > 0
                      ? `${cur}${estimate.optionsMin}–${cur}${estimate.optionsMax}`
                      : `${cur}0`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t.insuredDispatch}</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {cur}{estimate.dispatchFee}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-slate-900/8 dark:border-white/8 flex items-baseline justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {t.estimatedTotal}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.turnaroundPrefix}: {localizeTurnaroundText(estimate.turnaround, lang)}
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
                  <span>{t.quoteLogged}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {t.quoteSavedPrefix}{' '}
                  <span className="font-mono font-semibold">{submittedQuote.quoteNumber}</span>{' '}
                  ({cur}{submittedQuote.totalMin}–{cur}{submittedQuote.totalMax},{' '}
                  {localizeTurnaroundText(submittedQuote.turnaround, lang)}) {t.quoteSavedSuffix}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuote(null)}
                  className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline cursor-pointer"
                >
                  {t.submitAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="calc-scene"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.sceneLabel}
                  </label>
                  <input
                    id="calc-scene"
                    type="text"
                    value={characterOrScene}
                    onChange={(e) => setCharacterOrScene(e.target.value)}
                    placeholder={t.scenePlaceholder}
                    className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="calc-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="calc-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="calc-phone"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {t.phoneLabel}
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
                    {t.emailLabel}
                  </label>
                  <input
                    id="calc-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="mt-1 w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/70 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-notes"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.notesLabel}
                  </label>
                  <textarea
                    id="calc-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.notesPlaceholder}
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
                  <span>{submitting ? t.sending : t.requestQuote}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
