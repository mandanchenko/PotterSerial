import React from 'react';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { LANGUAGE_OPTIONS, UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { SiteContent } from '../types.ts';

interface NavbarProps {
  content: SiteContent;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleTheme,
  cartCount,
  onOpenCart,
}) => {
  const t = UI_STRINGS[lang].nav;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/85 dark:bg-[#070B14]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-6 px-3 sm:px-6 h-16 [@media(max-height:520px)]:h-12">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          aria-label={content.businessName}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#22D3EE] rounded-md"
        >
          <BrandLogo
            part1={content.wordmarkPart1}
            part2={content.wordmarkPart2}
            part3={content.wordmarkPart3}
          />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#catalog"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            {t.catalog}
          </a>
          <a
            href="#process"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            {t.process}
          </a>
          <a
            href="#custom-calculator"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            {t.customQuote}
          </a>
          <a
            href="#track-order"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            {t.trackOrder}
          </a>
        </nav>

        {/* Zone 3: Language switcher + Theme toggle + Cart button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex h-10 [@media(max-height:520px)]:h-8 items-center rounded-lg border border-slate-900/12 dark:border-white/12 bg-slate-900/[0.03] dark:bg-white/[0.04] p-0.5 shrink-0"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLang(opt.code)}
                  title={opt.native}
                  aria-pressed={active}
                  className={`h-full px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.lightMode : t.darkMode}
            className="inline-flex h-10 w-10 [@media(max-height:520px)]:h-8 [@media(max-height:520px)]:w-8 items-center justify-center rounded-lg border border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 [@media(max-height:520px)]:h-8 items-center gap-1.5 sm:gap-2 rounded-lg bg-[#2563EB] px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t.cart}</span>
            <span className="font-mono tabular-nums text-xs bg-white/20 rounded px-1.5 py-0.5 leading-none">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
