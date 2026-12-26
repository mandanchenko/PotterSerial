import React from 'react';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import type { SiteContent } from '../types.ts';

interface NavbarProps {
  content: SiteContent;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  content,
  isDark,
  onToggleTheme,
  cartCount,
  onOpenCart,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/85 dark:bg-[#070B14]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 h-16 [@media(max-height:520px)]:h-12">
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
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#catalog"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            Catalog
          </a>
          <a
            href="#process"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            How It Works
          </a>
          <a
            href="#custom-calculator"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            Custom Quote
          </a>
          <a
            href="#track-order"
            className="whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            Track Order
          </a>
        </nav>

        {/* Zone 3: Theme toggle + Cart button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 [@media(max-height:520px)]:h-8 [@media(max-height:520px)]:w-8 items-center justify-center rounded-lg border border-slate-900/12 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 [@media(max-height:520px)]:h-8 items-center gap-2 rounded-lg bg-[#2563EB] px-3.5 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-xs bg-white/20 rounded px-1.5 py-0.5 leading-none">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
