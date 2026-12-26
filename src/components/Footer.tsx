import React, { useState } from 'react';
import { Loader2, Mail, MapPin, PackageSearch, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { PublicOrderTrackResult, SiteContent } from '../types.ts';

interface FooterProps {
  content: SiteContent;
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ content, lang }) => {
  const t = UI_STRINGS[lang].footer;
  const nav = UI_STRINGS[lang].nav;
  const [orderInput, setOrderInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PublicOrderTrackResult | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim();
    if (!cleaned) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.notFound);
        return;
      }
      setResult(data as PublicOrderTrackResult);
    } catch {
      setError(t.networkError);
    } finally {
      setLoading(false);
    }
  };

  const telHref = `tel:${content.phone.replace(/[^\d+]/g, '')}`;

  return (
    <footer className="relative z-10 border-t border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/90 dark:bg-[#070B14]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-16">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12">
          {/* Left: Brand & Contact Info */}
          <div className="lg:col-span-5 space-y-4">
            <BrandLogo
              part1={content.wordmarkPart1}
              part2={content.wordmarkPart2}
              part3={content.wordmarkPart3}
            />
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-md">
              {content.footerTagline}
            </p>
            <div className="space-y-2.5 pt-1 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                <a
                  href={telHref}
                  className="font-mono tabular-nums py-1 hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                >
                  {content.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                <a
                  href={`mailto:${content.email}`}
                  className="py-1 break-all hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                >
                  {content.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0 mt-0.5" />
                <span>
                  {content.serviceArea} · {content.operatingHours}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Public Order Status Tracker (strictly non-PII) */}
          <div
            id="track-order"
            className="lg:col-span-7 scroll-mt-20 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/70 p-4 sm:p-7"
          >
            <div className="flex items-center gap-2.5">
              <PackageSearch className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {content.trackerHeading}
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {content.trackerSubheading}
            </p>

            <form onSubmit={handleTrack} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                placeholder={t.orderPlaceholder}
                aria-label={t.orderAria}
                className="flex-1 min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/75 px-3.5 py-2.5 font-mono text-base sm:text-sm text-slate-900 dark:text-white placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 sm:h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{t.checkStatus}</span>
              </button>
            </form>

            {error ? (
              <p className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
            ) : null}

            {result ? (
              <div className="mt-4 rounded-xl border border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/80 dark:bg-slate-950/60 p-4 text-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {result.orderNumber}
                  </span>
                  <span className="font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {t.statuses[result.status] || result.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-mono tabular-nums">
                    {t.items}: {result.itemCount}
                  </span>
                  <span className="font-mono tabular-nums">
                    {t.total}: {content.currencySymbol}{result.total.toFixed(2)}
                  </span>
                  <span>
                    {t.updated}: {new Date(result.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                {result.workshopNote ? (
                  <p className="pt-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {t.studioNote}: {result.workshopNote}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-10 sm:mt-12 border-t border-slate-900/10 dark:border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} {content.businessName}. {t.rights}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="#catalog" className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors">
              {nav.catalog}
            </a>
            <a href="#process" className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors">
              {nav.process}
            </a>
            <a
              href="#custom-calculator"
              className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {nav.customQuote}
            </a>
            {content.socialUrl ? (
              <a
                href={content.socialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {content.socialHandle || 'Instagram'}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
};
