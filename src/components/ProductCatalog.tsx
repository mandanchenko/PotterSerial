import React, { useState } from 'react';
import { ArrowRight, Compass, Search, X } from 'lucide-react';
import { CATALOG_CATEGORIES } from '../data/defaults.ts';
import { localizeCategory, UI_STRINGS } from '../data/translations.ts';
import type { Language } from '../data/translations.ts';
import type { Product, SiteContent } from '../types.ts';

interface ProductCatalogProps {
  products: Product[];
  content: SiteContent;
  lang: Language;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
}

const ProductImage: React.FC<{ src: string; alt: string; title: string }> = ({
  src,
  alt,
  title,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 p-6 text-center">
        <Compass className="h-8 w-8 text-[#2563EB] dark:text-[#22D3EE] opacity-75" />
        <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    />
  );
};

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  content,
  lang,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const t = UI_STRINGS[lang].catalog;

  const availableCategories = Array.from(
    new Set([...CATALOG_CATEGORIES, ...products.map((p) => p.category)])
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    if (!matchCategory) return false;
    if (!normalizedQuery) return true;
    return (
      product.title.toLowerCase().includes(normalizedQuery) ||
      product.shortDescription.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      localizeCategory(product.category, lang).toLowerCase().includes(normalizedQuery) ||
      product.badge.toLowerCase().includes(normalizedQuery)
    );
  });

  const formatRange = (min: number, max: number) => {
    const cur = content.currencySymbol;
    if (max <= min) return `${cur}${min.toLocaleString()}`;
    return `${cur}${min.toLocaleString()}–${cur}${max.toLocaleString()}`;
  };

  return (
    <section
      id="catalog"
      className="relative z-10 scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {content.catalogHeading}
            </h2>
            <p className="mt-2.5 sm:mt-3 text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {content.catalogSubheading}
            </p>
          </div>

          {/* Search input: text-base on mobile prevents iOS Safari zoom on focus */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className="w-full min-h-[44px] rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/75 py-2.5 pl-10 pr-11 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#2563EB] dark:focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.clearSearch}
                className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Category Filter Tabs: edge-to-edge swipe rail on mobile */}
        <div
          role="tablist"
          aria-label="Catalog categories"
          className="mt-6 sm:mt-8 -mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-1"
        >
          {['All', ...availableCategories].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`snap-start whitespace-nowrap shrink-0 min-h-[42px] sm:min-h-[38px] rounded-xl sm:rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-900/[0.06] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/12'
                }`}
              >
                {localizeCategory(category, lang)}
              </button>
            );
          })}
        </div>

        {/* Catalog Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 sm:mt-10 rounded-2xl sm:rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-8 sm:p-10 text-center backdrop-blur-sm">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {t.noMatches}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectCategory('All');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl sm:rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all cursor-pointer"
            >
              {t.showAll}
            </button>
          </div>
        ) : (
          <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProduct(product);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group flex flex-col overflow-hidden rounded-2xl sm:rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] hover:border-[#2563EB]/45 dark:hover:border-[#22D3EE]/45 hover:shadow-lg hover:shadow-slate-950/5 dark:hover:shadow-black/30 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-950">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.title}
                    title={product.title}
                  />
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">
                      {localizeCategory(product.category, lang)}
                      {product.badge ? ` · ${product.badge}` : ''}
                    </span>
                    <span className="shrink-0 font-medium text-slate-700 dark:text-slate-300">
                      {product.inStock ? t.inStock : t.waitlist}
                    </span>
                  </div>

                  <h3 className="mt-1.5 sm:mt-2 font-display text-base sm:text-lg font-semibold leading-snug text-slate-900 dark:text-slate-50 group-hover:text-[#2563EB] dark:group-hover:text-[#22D3EE] transition-colors">
                    {product.title}
                  </h3>

                  <p className="mt-1.5 sm:mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {product.shortDescription}
                  </p>

                  <div className="mt-auto pt-3.5 sm:pt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-slate-900/8 dark:border-white/8">
                    <span className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                      {formatRange(product.basePrice, product.maxBasePrice)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {product.turnaround}
                    </span>
                  </div>
                </div>
              </article>
            ))}

            {/* Highlighted Custom Commission Card */}
            <a
              href="#custom-calculator"
              className="group flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-xl border border-[#2563EB]/35 dark:border-[#22D3EE]/35 bg-gradient-to-br from-[#2563EB]/[0.09] via-white/80 to-[#22D3EE]/[0.08] dark:from-[#2563EB]/20 dark:via-slate-900/80 dark:to-[#22D3EE]/10 p-5 sm:p-6 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] hover:border-[#2563EB] dark:hover:border-[#22D3EE]"
            >
              <div>
                <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">
                  {t.customKicker}
                </p>
                <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
                  {t.customTitle}
                </h3>
                <p className="mt-2.5 sm:mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.customDesc}
                </p>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between text-sm font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                <span>{t.openEstimator}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
              </div>
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
