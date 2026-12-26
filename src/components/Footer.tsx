import React, { useState } from 'react';
import { Loader2, Mail, MapPin, PackageSearch, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import type { OrderStatus, PublicOrderTrackResult, SiteContent } from '../types.ts';

interface FooterProps {
  content: SiteContent;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending Studio Confirmation',
  confirmed: 'Confirmed — Queued for Casting',
  in_progress: 'In Production — Hand Painting',
  ready: 'Ready for Insured Dispatch',
  completed: 'Delivered / Completed',
  cancelled: 'Cancelled',
};

export const Footer: React.FC<FooterProps> = ({ content }) => {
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
        setError(data.error || 'Order not found.');
        return;
      }
      setResult(data as PublicOrderTrackResult);
    } catch {
      setError('Could not reach tracking service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const telHref = `tel:${content.phone.replace(/[^\d+]/g, '')}`;

  return (
    <footer className="relative z-10 border-t border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/90 dark:bg-[#070B14]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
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
            <div className="space-y-2 pt-2 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                <a
                  href={telHref}
                  className="font-mono tabular-nums hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                >
                  {content.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                <a
                  href={`mailto:${content.email}`}
                  className="hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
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
            className="lg:col-span-7 scroll-mt-24 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/70 p-6 sm:p-7"
          >
            <div className="flex items-center gap-2.5">
              <PackageSearch className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE]" />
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
                placeholder="Enter order code (e.g. SH-ORD-261226-A1B2)"
                aria-label="Order number"
                className="flex-1 rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950/75 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white placeholder:font-sans placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Check Status</span>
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
                    {ORDER_STATUS_LABELS[result.status] || result.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-mono tabular-nums">
                    Items: {result.itemCount}
                  </span>
                  <span className="font-mono tabular-nums">
                    Total: {content.currencySymbol}{result.total.toFixed(2)}
                  </span>
                  <span>
                    Updated: {new Date(result.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                {result.workshopNote ? (
                  <p className="pt-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    Studio note: {result.workshopNote}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-12 border-t border-slate-900/10 dark:border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {content.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#catalog" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Catalog
            </a>
            <a href="#process" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              How It Works
            </a>
            <a
              href="#custom-calculator"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Custom Quote
            </a>
            {content.socialUrl ? (
              <a
                href={content.socialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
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
