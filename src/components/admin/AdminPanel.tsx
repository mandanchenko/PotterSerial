import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Box,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo.tsx';
import { adminFetch } from './AdminApi.ts';
import { AdminCmsTab } from './AdminCmsTab.tsx';
import { AdminOrdersTab } from './AdminOrdersTab.tsx';
import { AdminProductsTab } from './AdminProductsTab.tsx';
import { AdminQuotesTab } from './AdminQuotesTab.tsx';
import { AdminSettingsTab } from './AdminSettingsTab.tsx';
import type {
  AdminAuthStatus,
  AdminOverview,
  CustomQuoteRecord,
  OrderRecord,
  Product,
  SiteContent,
} from '../../types.ts';

interface AdminPanelProps {
  content: SiteContent;
  onStorefrontChanged: () => void;
  onExitAdmin: () => void;
}

type AdminTab = 'overview' | 'orders' | 'quotes' | 'products' | 'cms' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  content,
  onStorefrontChanged,
  onExitAdmin,
}) => {
  // In-memory session token only (never written to localStorage/sessionStorage)
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [quotes, setQuotes] = useState<CustomQuoteRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cmsContent, setCmsContent] = useState<SiteContent>(content);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data: AdminAuthStatus) => setAuthStatus(data))
      .catch(() => setAuthStatus({ mode: 'db', needsSetup: false }));
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const [ov, ord, qt, prd, cms] = await Promise.all([
        adminFetch<AdminOverview>('/api/admin/overview', token),
        adminFetch<OrderRecord[]>('/api/admin/orders', token),
        adminFetch<CustomQuoteRecord[]>('/api/admin/quotes', token),
        adminFetch<Product[]>('/api/admin/products', token),
        adminFetch<SiteContent>('/api/admin/content', token),
      ]);
      setOverview(ov);
      setOrders(ord);
      setQuotes(qt);
      setProducts(prd);
      setCmsContent(cms);
    } catch {
      setToken('');
    } finally {
      setLoadingData(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      void loadAllAdminData();
    }
  }, [token, loadAllAdminData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authStatus) return;
    setAuthError('');
    setAuthLoading(true);
    const endpoint = authStatus.needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUser.trim(),
          password: loginPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setUsername(data.username);
      setAuthStatus({ mode: data.mode || authStatus.mode, needsSetup: false });
      setLoginPass('');
    } catch {
      setAuthError('Could not reach authentication endpoint.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] dark:bg-[#070B14] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-900/12 dark:border-white/12 bg-white/95 dark:bg-slate-900/90 p-7 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <BrandLogo
              part1={content.wordmarkPart1}
              part2={content.wordmarkPart2}
              part3={content.wordmarkPart3}
              size="sm"
            />
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </button>
          </div>

          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {authStatus?.needsSetup ? 'Initialize Studio Admin' : 'Studio Admin Sign In'}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {authStatus?.needsSetup
                ? 'First-run setup: create the primary administrator username and password stored securely in SQLite.'
                : 'Sign in to manage orders, custom quotes, catalog editions, and site CMS.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Username</label>
              <input
                type="text"
                required
                minLength={3}
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Password {authStatus?.needsSetup ? '(min 8 characters)' : ''}
              </label>
              <input
                type="password"
                required
                minLength={authStatus?.needsSetup ? 8 : 1}
                autoComplete={authStatus?.needsSetup ? 'new-password' : 'current-password'}
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm"
              />
            </div>

            {authError ? (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{authError}</p>
            ) : null}

            <button
              type="submit"
              disabled={authLoading || !authStatus}
              className="inline-flex w-full h-12 sm:h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
            >
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>
                {authStatus?.needsSetup ? 'Create Admin Account' : 'Sign In'}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const cur = cmsContent.currencySymbol;
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'orders', label: `Orders (${orders.length})`, icon: <ShoppingCart className="h-4 w-4" /> },
    {
      id: 'quotes',
      label: `Quotes (${quotes.length})`,
      icon: <MessageSquareQuote className="h-4 w-4" />,
    },
    { id: 'products', label: 'Products', icon: <Box className="h-4 w-4" /> },
    { id: 'cms', label: 'Site CMS', icon: <FileText className="h-4 w-4" /> },
    { id: 'settings', label: 'Telegram & Security', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] dark:bg-[#070B14] text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/90 dark:bg-[#070B14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-14 sm:h-16">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo
              part1={cmsContent.wordmarkPart1}
              part2={cmsContent.wordmarkPart2}
              part3={cmsContent.wordmarkPart3}
              size="sm"
            />
            <span className="hidden md:inline text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Studio Console · {username}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-2.5 sm:px-3 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setToken('');
                setUsername('');
              }}
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white/10 px-2.5 sm:px-3 text-xs font-semibold text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-4 sm:py-6 pb-safe space-y-5 sm:space-y-6">
        {/* Tabs: edge-to-edge swipe rail on mobile */}
        <div className="-mx-3 px-3 sm:mx-0 sm:px-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar snap-x pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`snap-start inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl sm:rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-900/[0.06] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/12'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {loadingData && !overview ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
          </div>
        ) : null}

        {activeTab === 'overview' && overview ? (
          <div className="space-y-5 sm:space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5">
                <div className="text-xs text-slate-500">Total Revenue</div>
                <div className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#2563EB] dark:text-[#22D3EE]">
                  {cur}{overview.totalRevenue.toFixed(2)}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {overview.totalOrders} total order(s)
                </div>
              </div>
              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5">
                <div className="text-xs text-slate-500">Active Orders</div>
                <div className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold">
                  {overview.pendingOrders}
                </div>
                <div className="mt-1 text-xs text-slate-500">Pending & confirmed</div>
              </div>
              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5">
                <div className="text-xs text-slate-500">Quotes & Callbacks</div>
                <div className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold">
                  {overview.totalQuotes}
                </div>
                <div className="mt-1 text-xs text-slate-500">{overview.newQuotes} new inquiry(s)</div>
              </div>
              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5">
                <div className="text-xs text-slate-500">Catalog Editions</div>
                <div className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold">
                  {overview.inStockProducts} / {overview.totalProducts}
                </div>
                <div className="mt-1 text-xs text-slate-500">Currently in stock</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5">
                <h3 className="font-display text-sm font-bold">Recent Orders</h3>
                {overview.recentOrders.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">No orders placed yet.</p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-900/8 dark:divide-white/8 text-xs">
                    {overview.recentOrders.map((o) => (
                      <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-semibold">{o.orderNumber}</span> ·{' '}
                          {o.customerName}
                        </div>
                        <span className="font-mono tabular-nums font-semibold">
                          {cur}{o.total.toFixed(2)} ({o.status})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5">
                <h3 className="font-display text-sm font-bold">Recent Commission Quotes</h3>
                {overview.recentQuotes.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">No quotes submitted yet.</p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-900/8 dark:divide-white/8 text-xs">
                    {overview.recentQuotes.map((q) => (
                      <div key={q.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="truncate">
                          <span className="font-mono font-semibold">{q.quoteNumber}</span> ·{' '}
                          {q.characterOrScene}
                        </div>
                        <span className="font-mono tabular-nums shrink-0 font-semibold">
                          {cur}{q.estimatedMin}–{cur}{q.estimatedMax}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'orders' ? (
          <AdminOrdersTab
            token={token}
            orders={orders}
            currencySymbol={cur}
            onRefresh={() => {
              void loadAllAdminData();
            }}
          />
        ) : null}

        {activeTab === 'quotes' ? (
          <AdminQuotesTab
            token={token}
            quotes={quotes}
            currencySymbol={cur}
            onRefresh={() => {
              void loadAllAdminData();
            }}
          />
        ) : null}

        {activeTab === 'products' ? (
          <AdminProductsTab
            token={token}
            products={products}
            currencySymbol={cur}
            onRefresh={() => {
              void loadAllAdminData();
              onStorefrontChanged();
            }}
          />
        ) : null}

        {activeTab === 'cms' ? (
          <AdminCmsTab
            token={token}
            content={cmsContent}
            onUpdated={(next) => {
              setCmsContent(next);
              onStorefrontChanged();
            }}
          />
        ) : null}

        {activeTab === 'settings' ? (
          <AdminSettingsTab
            token={token}
            authMode={authStatus?.mode || 'db'}
            username={username}
            onTokenRefreshed={(newTok, newUsr) => {
              setToken(newTok);
              setUsername(newUsr);
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
