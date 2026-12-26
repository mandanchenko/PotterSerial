import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Instagram, Phone } from 'lucide-react';
import { AmbientBlueprints } from './components/AmbientBlueprints.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CustomQuoteCalculator } from './components/CustomQuoteCalculator.tsx';
import { FloatingContactWidget } from './components/FloatingContactWidget.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroBrandShowcase } from './components/HeroBrandShowcase.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProcessSection } from './components/ProcessSection.tsx';
import { ProductCatalog } from './components/ProductCatalog.tsx';
import { ProductModal } from './components/ProductModal.tsx';
import { AdminPanel } from './components/admin/AdminPanel.tsx';
import { APP_SLUG, DEFAULT_PRODUCTS, DEFAULT_SITE_CONTENT } from './data/defaults.ts';
import {
  localizeProduct,
  localizeSiteContent,
  UI_STRINGS,
} from './data/translations.ts';
import type { Language } from './data/translations.ts';
import type { CartItem, Product, ProductVariant, SiteContent } from './types.ts';

const SECRET_ADMIN_PATH = '/admin';
const SECRET_ADMIN_HASH = '#5465442342ds465sdf32rwer1239';
const THEME_STORAGE_KEY = `${APP_SLUG}_theme`;
const CART_STORAGE_KEY = `${APP_SLUG}_cart`;
const LANG_STORAGE_KEY = `${APP_SLUG}_lang`;

function checkIsSecretAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === SECRET_ADMIN_PATH &&
    window.location.hash === SECRET_ADMIN_HASH
  );
}

function readInitialTheme(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved ? saved === 'dark' : true;
  } catch {
    return true;
  }
}

function readInitialLang(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'uk' || saved === 'be') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

function readInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsSecretAdminRoute);
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [lang, setLang] = useState<Language>(readInitialLang);
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cart, setCart] = useState<CartItem[]>(readInitialCart);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsSecretAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#070B14' : '#F7F6F2');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const fetchStorefront = useCallback(() => {
    fetch('/api/storefront')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { content?: SiteContent; products?: Product[] } | null) => {
        if (!data) return;
        if (data.content) setContent(data.content);
        if (Array.isArray(data.products)) setProducts(data.products);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchStorefront();
  }, [fetchStorefront]);

  const localizedContent = useMemo(
    () => localizeSiteContent(content, lang),
    [content, lang]
  );

  const localizedProducts = useMemo(
    () => products.map((p) => localizeProduct(p, lang)),
    [products, lang]
  );

  const activeProduct = useMemo(
    () =>
      activeProductId
        ? localizedProducts.find((p) => p.id === activeProductId) || null
        : null,
    [activeProductId, localizedProducts]
  );

  const handleSelectQuickCategory = (category: string) => {
    setSelectedCategory(category);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddToCart = (
    product: Product,
    variant: ProductVariant,
    quantity: number
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variant.id
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx
            ? { ...item, quantity: Math.min(25, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          variantLabel: variant.label,
          imageUrl: product.imageUrl,
          unitPrice: variant.minPrice,
          maxUnitPrice: variant.maxPrice,
          quantity,
        },
      ];
    });
  };

  const handleUpdateCartQty = (
    productId: string,
    variantId: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId, variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: Math.min(25, quantity) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  };

  if (isAdminRoute) {
    return (
      <AdminPanel
        content={content}
        onStorefrontChanged={fetchStorefront}
        onExitAdmin={() => {
          window.history.pushState({}, '', '/');
          setIsAdminRoute(false);
        }}
      />
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const telHref = `tel:${localizedContent.phone.replace(/[^\d+]/g, '')}`;
  const heroUi = UI_STRINGS[lang].hero;

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-[#F7F6F2] text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      {/* Fixed full-page ambient CAD blueprint schematics */}
      <AmbientBlueprints />

      {/* Foreground storefront shell */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          content={localizedContent}
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          {/* Hero Section: Open borderless composition */}
          <section className="px-4 sm:px-6 pt-5 sm:pt-14 pb-10 sm:pb-16 [@media(max-height:520px)]:pt-4 [@media(max-height:520px)]:pb-8">
            <div className="mx-auto max-w-7xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 [@media(max-height:520px)_and_(min-width:540px)]:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 [@media(max-height:520px)]:gap-5 items-center">
                {/* Text column */}
                <div className="order-2 lg:order-1 [@media(max-height:520px)_and_(min-width:540px)]:order-1 lg:col-span-6 [@media(max-height:520px)_and_(min-width:540px)]:col-span-6 space-y-4 sm:space-y-5 [@media(max-height:520px)]:space-y-3">
                  <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{localizedContent.locationLine}</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={telHref}
                      className="font-mono tabular-nums text-[#2563EB] dark:text-[#22D3EE] hover:underline py-0.5"
                    >
                      {localizedContent.phone}
                    </a>
                  </p>

                  <h1 className="font-display text-[1.75rem] sm:text-5xl lg:text-[3.25rem] [@media(max-height:520px)]:text-2xl font-extrabold tracking-tight leading-[1.1] text-slate-950 dark:text-white [text-wrap:balance]">
                    {localizedContent.heroHeadline}
                  </h1>

                  <p className="text-[15px] sm:text-lg [@media(max-height:520px)]:text-xs leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                    {localizedContent.heroSubtitle}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:gap-2 pt-1">
                    <a
                      href="#catalog"
                      className="inline-flex h-12 sm:h-11 w-full sm:w-auto [@media(max-height:520px)]:w-auto [@media(max-height:520px)]:h-9 items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-[#2563EB] px-5 [@media(max-height:520px)]:px-3.5 text-sm [@media(max-height:520px)]:text-xs font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                    >
                      <span>{localizedContent.heroPrimaryCta}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>

                    <div className="flex items-center gap-2 sm:contents">
                      <a
                        href="#custom-calculator"
                        className="inline-flex flex-1 sm:flex-none h-11 [@media(max-height:520px)]:h-9 items-center justify-center gap-2 rounded-xl sm:rounded-lg border border-slate-900/20 dark:border-white/20 px-3.5 sm:px-4 [@media(max-height:520px)]:px-3 text-xs sm:text-sm [@media(max-height:520px)]:text-xs font-semibold text-slate-900 dark:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 active:scale-[0.98] transition-all whitespace-nowrap truncate"
                      >
                        <span className="truncate">{localizedContent.heroSecondaryCta}</span>
                      </a>

                      <a
                        href={telHref}
                        className="inline-flex h-11 [@media(max-height:520px)]:h-9 items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 px-3 sm:px-3.5 text-xs sm:text-sm [@media(max-height:520px)]:text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#2563EB] dark:hover:border-[#22D3EE] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
                        <span>{heroUi.callStudio}</span>
                      </a>

                      {localizedContent.socialUrl ? (
                        <a
                          href={localizedContent.socialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Follow ${localizedContent.businessName} on Instagram`}
                          className="inline-flex h-11 w-11 [@media(max-height:520px)]:h-9 [@media(max-height:520px)]:w-9 items-center justify-center rounded-xl sm:rounded-lg border border-slate-900/15 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-[#2563EB] dark:hover:border-[#22D3EE] active:scale-[0.98] transition-all shrink-0"
                        >
                          <Instagram className="h-4 w-4" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Visual centerpiece: portrait mobile first, transparent & borderless */}
                <div className="order-1 lg:order-2 [@media(max-height:520px)_and_(min-width:540px)]:order-2 lg:col-span-6 [@media(max-height:520px)_and_(min-width:540px)]:col-span-6">
                  <HeroBrandShowcase
                    mode={localizedContent.heroMediaMode}
                    imageUrl={localizedContent.heroImageUrl}
                    videoUrl={localizedContent.heroVideoUrl}
                    wordmarkPart1={localizedContent.wordmarkPart1}
                    wordmarkPart2={localizedContent.wordmarkPart2}
                    wordmarkPart3={localizedContent.wordmarkPart3}
                    tagline={localizedContent.heroTagline}
                    lang={lang}
                    isDark={isDark}
                    onSelectCategory={handleSelectQuickCategory}
                  />
                </div>
              </div>

              {/* 01-04 Key Advantages Strip: strictly transparent, zero outer borders, zero dividers */}
              <div className="mt-10 sm:mt-20 [@media(max-height:520px)]:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 sm:gap-8 bg-transparent">
                {localizedContent.advantages.map((adv) => (
                  <div key={adv.index} className="bg-transparent space-y-1.5 sm:space-y-2">
                    <div className="font-mono tabular-nums text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      {adv.index}
                    </div>
                    <h2 className="font-display text-sm sm:text-base font-bold leading-snug text-slate-950 dark:text-white">
                      {adv.title}
                    </h2>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {adv.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Service & Parts Catalog */}
          <ProductCatalog
            products={localizedProducts}
            content={localizedContent}
            lang={lang}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={(p) => setActiveProductId(p.id)}
          />

          {/* How It Works & Atelier Standards */}
          <ProcessSection content={localizedContent} />

          {/* Custom Commission Cost Estimator */}
          <CustomQuoteCalculator content={localizedContent} lang={lang} />
        </main>

        {/* Footer with Public Non-PII Order Tracker */}
        <Footer content={localizedContent} lang={lang} />
      </div>

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        content={localizedContent}
        lang={lang}
        onClose={() => setActiveProductId(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart Drawer & Checkout */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        content={localizedContent}
        lang={lang}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      {/* Floating Vibrating Contact Widget */}
      <FloatingContactWidget content={localizedContent} lang={lang} />
    </div>
  );
}
