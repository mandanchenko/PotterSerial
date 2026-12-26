import React, { useEffect, useState } from 'react';
import { ChevronRight, Menu, Moon, Phone, ShoppingBag, Sun, X } from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_STRINGS[lang].nav;
  const heroUi = UI_STRINGS[lang].hero;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { href: '#catalog', label: t.catalog },
    { href: '#process', label: t.process },
    { href: '#custom-calculator', label: t.customQuote },
    { href: '#track-order', label: t.trackOrder },
  ];

  const telHref = `tel:${content.phone.replace(/[^\d+]/g, '')}`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/88 dark:bg-[#070B14]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6 h-14 sm:h-16 [@media(max-height:520px)]:h-12">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            aria-label={content.businessName}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#22D3EE] rounded-md py-1"
          >
            <BrandLogo
              part1={content.wordmarkPart1}
              part2={content.wordmarkPart2}
              part3={content.wordmarkPart3}
            />
          </a>

          {/* Zone 2: Desktop single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language switcher + Theme toggle + Cart + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={t.language}
              className="hidden min-[375px]:inline-flex h-10 [@media(max-height:520px)]:h-8 items-center rounded-lg border border-slate-900/12 dark:border-white/12 bg-slate-900/[0.03] dark:bg-white/[0.04] p-0.5 shrink-0"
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
                    className={`h-full px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              className="hidden sm:inline-flex h-10 w-10 [@media(max-height:520px)]:h-8 [@media(max-height:520px)]:w-8 items-center justify-center rounded-lg border border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.cart} (${cartCount})`}
              className="inline-flex h-10 min-w-[44px] [@media(max-height:520px)]:h-8 items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#2563EB] px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.cart}</span>
              <span className="font-mono tabular-nums text-xs bg-white/20 rounded px-1.5 py-0.5 leading-none">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.openMenu}
              aria-expanded={mobileMenuOpen}
              className="inline-flex lg:hidden h-10 w-10 [@media(max-height:520px)]:h-8 [@media(max-height:520px)]:w-8 items-center justify-center rounded-lg border border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 active:scale-[0.96] transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm lg:hidden"
        >
          <div className="flex h-[100dvh] w-full max-w-[320px] flex-col border-l border-slate-900/12 dark:border-white/12 bg-[#F7F6F2] dark:bg-[#0B1220] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-900/10 dark:border-white/10 px-4 h-14 shrink-0">
              <BrandLogo
                part1={content.wordmarkPart1}
                part2={content.wordmarkPart2}
                part3={content.wordmarkPart3}
                size="sm"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              <nav aria-label="Mobile sections" className="divide-y divide-slate-900/8 dark:divide-white/8">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[52px] items-center justify-between py-3 text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </a>
                ))}
              </nav>

              {/* Language selector */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.language}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = lang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => onChangeLang(opt.code)}
                        aria-pressed={active}
                        className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-slate-900/12 dark:border-white/12 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span>{opt.short}</span>
                        <span className="text-[10px] font-normal opacity-80 mt-0.5 truncate max-w-full">
                          {opt.native}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme switch */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.theme}
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-900/12 dark:border-white/12 bg-white/75 dark:bg-slate-900/65 px-4 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <span>{isDark ? t.lightMode : t.darkMode}</span>
                  {isDark ? (
                    <Sun className="h-4 w-4 text-[#22D3EE]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#2563EB]" />
                  )}
                </button>
              </div>
            </div>

            {/* Bottom thumb-zone action */}
            <div className="border-t border-slate-900/10 dark:border-white/10 p-4 pb-safe space-y-2.5 shrink-0">
              <a
                href={telHref}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all"
              >
                <Phone className="h-4 w-4" />
                <span>{heroUi.callStudio}</span>
                <span className="font-mono tabular-nums text-xs opacity-85">
                  {content.phone}
                </span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
