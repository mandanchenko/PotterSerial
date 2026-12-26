import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  DEFAULT_SITE_CONTENT,
  ORDER_PREFIX,
  QUOTE_PREFIX,
} from './src/data/defaults.ts';
import {
  DATA_DIR,
  db,
  getAllProducts,
  getProductById,
  getSiteContent,
  mapOrderRow,
  mapQuoteRow,
  saveSiteContent,
  seedDefaultProducts,
} from './src/server/db.ts';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createInitialAdmin,
  getAuthStatus,
  getClientIp,
  isEnvAuthMode,
  recordFailedLogin,
  requireAdmin,
  signSessionToken,
  updateAdminCredentials,
  verifyCredentials,
} from './src/server/auth.ts';
import type { AuthenticatedRequest } from './src/server/auth.ts';
import {
  calculateQuoteEstimate,
  sanitizeCommissionType,
  sanitizeFinishTier,
  sanitizeScaleFormat,
} from './src/server/pricing.ts';
import {
  escapeHtml,
  getTelegramConfigPublic,
  sendTelegramHtml,
  updateTelegramConfig,
} from './src/server/telegram.ts';
import {
  detectImageExtension,
  detectVideoExtension,
  imageUpload,
  saveValidatedUpload,
  serveUploadedFile,
  videoUpload,
} from './src/server/uploads.ts';
import type {
  AdminOverview,
  LocalizedSiteFields,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  ProductTranslation,
  ProductTranslationsMap,
  ProductVariant,
  PublicOrderTrackResult,
  QuoteStatus,
  SecondaryLanguage,
  SiteContent,
  SiteContentTranslationsMap,
} from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_ORDER_STATUSES: Set<string> = new Set([
  'pending',
  'confirmed',
  'in_progress',
  'ready',
  'completed',
  'cancelled',
]);

const VALID_QUOTE_STATUSES: Set<string> = new Set([
  'new',
  'quoted',
  'approved',
  'in_progress',
  'completed',
  'archived',
]);

function cleanString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function generateReference(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}${datePart}-${randPart}`;
}

function resolveBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl;
  }
  const proto = req.protocol || 'https';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // --- SEO: robots.txt & sitemap.xml ---
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/admin',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const lastmod = new Date().toISOString().slice(0, 10);
    res.type('application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`
    );
  });

  // --- Uploads serving ---
  app.get('/uploads/:filename', serveUploadedFile);

  // --- Public API ---
  app.get('/api/health', (_req: Request, res: Response) => {
    const check = db.prepare('SELECT 1 as ok').get() as { ok: number };
    res.json({
      status: 'ok',
      database: check.ok === 1 ? 'connected' : 'error',
      dataDir: DATA_DIR,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/storefront', (_req: Request, res: Response) => {
    res.json({
      content: getSiteContent(),
      products: getAllProducts(),
    });
  });

  app.post('/api/custom-quote/estimate', (req: Request, res: Response) => {
    const body = req.body || {};
    const estimate = calculateQuoteEstimate({
      commissionType: sanitizeCommissionType(body.commissionType),
      scaleFormat: sanitizeScaleFormat(body.scaleFormat),
      finishTier: sanitizeFinishTier(body.finishTier),
      ledLighting: Boolean(body.ledLighting),
      numberedPlaque: Boolean(body.numberedPlaque),
    });
    res.json(estimate);
  });

  app.post('/api/custom-quotes', async (req: Request, res: Response) => {
    const body = req.body || {};
    const customerName = cleanString(body.customerName, 120);
    const customerPhone = cleanString(body.customerPhone, 50);
    const customerEmail = cleanString(body.customerEmail, 160);
    const source = body.source === 'callback' ? 'callback' : 'calculator';
    const characterOrScene =
      cleanString(body.characterOrScene, 220) ||
      (source === 'callback' ? 'Quick studio callback request' : 'Custom series commission');
    const notes = cleanString(body.notes, 1000);

    if (!customerName || !customerPhone) {
      res.status(400).json({ error: 'Name and phone number are required.' });
      return;
    }

    const commissionType = sanitizeCommissionType(body.commissionType);
    const scaleFormat = sanitizeScaleFormat(body.scaleFormat);
    const finishTier = sanitizeFinishTier(body.finishTier);
    const ledLighting = Boolean(body.ledLighting);
    const numberedPlaque = Boolean(body.numberedPlaque);

    const estimate = calculateQuoteEstimate({
      commissionType,
      scaleFormat,
      finishTier,
      ledLighting,
      numberedPlaque,
    });

    const quoteNumber = generateReference(QUOTE_PREFIX);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO custom_quotes (
        quote_number, status, source, commission_type, character_or_scene,
        scale_format, finish_tier, led_lighting, numbered_plaque,
        estimated_min, estimated_max, dispatch_fee, turnaround,
        customer_name, customer_phone, customer_email, notes, studio_note,
        created_at, updated_at
      ) VALUES (?, 'new', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?)
    `).run(
      quoteNumber,
      source,
      commissionType,
      characterOrScene,
      scaleFormat,
      finishTier,
      ledLighting ? 1 : 0,
      numberedPlaque ? 1 : 0,
      estimate.totalMin,
      estimate.totalMax,
      estimate.dispatchFee,
      estimate.turnaround,
      customerName,
      customerPhone,
      customerEmail,
      notes,
      now,
      now
    );

    const site = getSiteContent();
    const label = source === 'callback' ? 'Callback Request' : 'Custom Commission Quote';
    void sendTelegramHtml(
      [
        `<b>New ${escapeHtml(label)} · ${escapeHtml(quoteNumber)}</b>`,
        `<b>Client:</b> ${escapeHtml(customerName)}`,
        `<b>Phone:</b> ${escapeHtml(customerPhone)}`,
        customerEmail ? `<b>Email:</b> ${escapeHtml(customerEmail)}` : '',
        `<b>Subject:</b> ${escapeHtml(characterOrScene)}`,
        source === 'calculator'
          ? `<b>Spec:</b> ${escapeHtml(commissionType)} · ${escapeHtml(scaleFormat)} · ${escapeHtml(finishTier)} (${escapeHtml(site.currencySymbol)}${estimate.totalMin}–${escapeHtml(site.currencySymbol)}${estimate.totalMax})`
          : '',
        notes ? `<b>Notes:</b> ${escapeHtml(notes)}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );

    res.status(201).json({
      quoteNumber,
      estimate,
      createdAt: now,
    });
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    const body = req.body || {};
    const customerName = cleanString(body.customerName, 120);
    const customerPhone = cleanString(body.customerPhone, 50);
    const customerEmail = cleanString(body.customerEmail, 160);
    const shippingAddress = cleanString(body.shippingAddress, 320);
    const postalCode = cleanString(body.postalCode, 40);
    const deliveryNotes = cleanString(body.deliveryNotes, 600);
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !shippingAddress) {
      res.status(400).json({ error: 'Name, phone number, and shipping address are required.' });
      return;
    }

    if (rawItems.length === 0 || rawItems.length > 40) {
      res.status(400).json({ error: 'Order must contain between 1 and 40 line items.' });
      return;
    }

    // Recompute all prices authoritatively from SQLite
    const snapshots: OrderItemSnapshot[] = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const productId = cleanString(raw?.productId, 80);
      const variantId = cleanString(raw?.variantId, 80);
      const quantity = Math.max(1, Math.min(25, Math.floor(Number(raw?.quantity || 1))));

      const product = getProductById(productId);
      if (!product) {
        res.status(400).json({ error: `Product not found: ${productId}` });
        return;
      }
      if (!product.inStock) {
        res.status(400).json({ error: `${product.title} is currently out of stock.` });
        return;
      }

      const variant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      const unitPrice = variant ? Number(variant.minPrice) : Number(product.basePrice);
      const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
      subtotal += lineTotal;

      snapshots.push({
        productId: product.id,
        variantId: variant ? variant.id : 'default',
        title: product.title,
        variantLabel: variant ? variant.label : 'Standard Edition',
        sku: variant ? variant.sku : product.slug.toUpperCase(),
        unitPrice,
        quantity,
        lineTotal,
      });
    }

    const site = getSiteContent();
    const shippingFee =
      subtotal >= site.freeShippingThreshold ? 0 : Number(site.standardShippingFee);
    const total = Math.round((subtotal + shippingFee) * 100) / 100;
    const orderNumber = generateReference(ORDER_PREFIX);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (
        order_number, status, customer_name, customer_phone, customer_email,
        shipping_address, postal_code, delivery_notes, items_json,
        subtotal, shipping_fee, total, workshop_note, created_at, updated_at
      ) VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderNumber,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      postalCode,
      deliveryNotes,
      JSON.stringify(snapshots),
      subtotal,
      shippingFee,
      total,
      'Order received by London atelier. Awaiting studio confirmation.',
      now,
      now
    );

    const itemLines = snapshots
      .map(
        (item) =>
          `• ${escapeHtml(item.title)} (${escapeHtml(item.variantLabel)}) ×${item.quantity} — ${escapeHtml(site.currencySymbol)}${item.lineTotal.toFixed(2)}`
      )
      .join('\n');

    void sendTelegramHtml(
      [
        `<b>New Storefront Order · ${escapeHtml(orderNumber)}</b>`,
        `<b>Collector:</b> ${escapeHtml(customerName)}`,
        `<b>Phone:</b> ${escapeHtml(customerPhone)}`,
        customerEmail ? `<b>Email:</b> ${escapeHtml(customerEmail)}` : '',
        `<b>Ship To:</b> ${escapeHtml(shippingAddress)}${postalCode ? `, ${escapeHtml(postalCode)}` : ''}`,
        itemLines,
        `<b>Total:</b> ${escapeHtml(site.currencySymbol)}${total.toFixed(2)} (Shipping: ${shippingFee === 0 ? 'Free' : `${escapeHtml(site.currencySymbol)}${shippingFee.toFixed(2)}`})`,
        deliveryNotes ? `<b>Notes:</b> ${escapeHtml(deliveryNotes)}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );

    res.status(201).json({
      orderNumber,
      subtotal,
      shippingFee,
      total,
      itemCount: snapshots.reduce((sum, i) => sum + i.quantity, 0),
      createdAt: now,
    });
  });

  app.get('/api/orders/track/:orderNumber', (req: Request, res: Response) => {
    const code = cleanString(req.params.orderNumber, 60).toUpperCase();
    if (!code) {
      res.status(400).json({ error: 'Order number is required.' });
      return;
    }

    const row = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
      .get(code) as unknown as Parameters<typeof mapOrderRow>[0] | undefined;

    if (!row) {
      res.status(404).json({ error: 'Order not found. Check your order number and try again.' });
      return;
    }

    const mapped = mapOrderRow(row);
    const result: PublicOrderTrackResult = {
      orderNumber: mapped.orderNumber,
      status: mapped.status,
      itemCount: mapped.items.reduce((sum, item) => sum + item.quantity, 0),
      total: mapped.total,
      workshopNote: mapped.workshopNote,
      createdAt: mapped.createdAt,
      updatedAt: mapped.updatedAt,
    };

    res.json(result);
  });

  // --- Admin Auth API ---
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    res.json(getAuthStatus());
  });

  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    const status = getAuthStatus();
    if (status.mode === 'env') {
      res.status(403).json({ error: 'Admin credentials are managed via environment variables.' });
      return;
    }
    if (!status.needsSetup) {
      res.status(409).json({ error: 'Admin account has already been initialized.' });
      return;
    }

    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (username.length < 3 || password.length < 8) {
      res
        .status(400)
        .json({ error: 'Username must be at least 3 characters and password at least 8 characters.' });
      return;
    }

    try {
      createInitialAdmin(username, password);
    } catch {
      res.status(409).json({ error: 'Admin account has already been initialized.' });
      return;
    }

    const token = signSessionToken(username);
    res.status(201).json({ token, username, mode: 'db' });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const limit = checkLoginRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({
        error: `Too many failed login attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`,
      });
      return;
    }

    const status = getAuthStatus();
    if (status.needsSetup) {
      res.status(409).json({ error: 'Initial admin setup is required before signing in.' });
      return;
    }

    const username = cleanString(req.body?.username, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!verifyCredentials(username, password)) {
      recordFailedLogin(ip);
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    clearFailedLogins(ip);
    const token = signSessionToken(username);
    res.json({ token, username, mode: status.mode });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      username: req.adminUsername,
      mode: isEnvAuthMode() ? 'env' : 'db',
    });
  });

  app.put(
    '/api/admin/auth/credentials',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      if (isEnvAuthMode()) {
        res.status(403).json({
          error: 'Credentials are controlled by ADMIN_USERNAME / ADMIN_PASSWORD environment variables.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newUsername = cleanString(req.body?.newUsername, 64) || req.adminUsername || '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!req.adminUsername || !verifyCredentials(req.adminUsername, currentPassword)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      if (newUsername.length < 3 || newPassword.length < 8) {
        res.status(400).json({
          error: 'New username must be at least 3 characters and new password at least 8 characters.',
        });
        return;
      }

      updateAdminCredentials(req.adminUsername, newUsername, newPassword);
      const token = signSessionToken(newUsername);
      res.json({ token, username: newUsername });
    }
  );

  // --- Admin Overview ---
  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const orderRows = db
      .prepare('SELECT * FROM orders ORDER BY id DESC')
      .all() as unknown as Parameters<typeof mapOrderRow>[0][];
    const orders = orderRows.map(mapOrderRow);

    const quoteRows = db
      .prepare('SELECT * FROM custom_quotes ORDER BY id DESC')
      .all() as unknown as Parameters<typeof mapQuoteRow>[0][];
    const quotes = quoteRows.map(mapQuoteRow);

    const products = getAllProducts();

    const overview: AdminOverview = {
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length,
      totalQuotes: quotes.length,
      newQuotes: quotes.filter((q) => q.status === 'new').length,
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      totalRevenue: orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
      recentOrders: orders.slice(0, 6),
      recentQuotes: quotes.slice(0, 6),
    };

    res.json(overview);
  });

  // --- Admin Orders CRUD ---
  app.get('/api/admin/orders', requireAdmin, (_req: Request, res: Response) => {
    const rows = db
      .prepare('SELECT * FROM orders ORDER BY id DESC')
      .all() as unknown as Parameters<typeof mapOrderRow>[0][];
    res.json(rows.map(mapOrderRow));
  });

  app.put('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid order ID' });
      return;
    }

    const existing = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(id) as unknown as Parameters<typeof mapOrderRow>[0] | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const nextStatus = cleanString(req.body?.status, 30) || existing.status;
    if (!VALID_ORDER_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status' });
      return;
    }
    const workshopNote =
      typeof req.body?.workshopNote === 'string'
        ? req.body.workshopNote.trim().slice(0, 600)
        : existing.workshop_note;
    const now = new Date().toISOString();

    db.prepare(
      'UPDATE orders SET status = ?, workshop_note = ?, updated_at = ? WHERE id = ?'
    ).run(nextStatus as OrderStatus, workshopNote, now, id);

    const updated = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(id) as unknown as Parameters<typeof mapOrderRow>[0];
    res.json(mapOrderRow(updated));
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid order ID' });
      return;
    }
    db.prepare('DELETE FROM orders WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // --- Admin Quotes CRUD ---
  app.get('/api/admin/quotes', requireAdmin, (_req: Request, res: Response) => {
    const rows = db
      .prepare('SELECT * FROM custom_quotes ORDER BY id DESC')
      .all() as unknown as Parameters<typeof mapQuoteRow>[0][];
    res.json(rows.map(mapQuoteRow));
  });

  app.put('/api/admin/quotes/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid quote ID' });
      return;
    }

    const existing = db
      .prepare('SELECT * FROM custom_quotes WHERE id = ?')
      .get(id) as unknown as Parameters<typeof mapQuoteRow>[0] | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Quote not found' });
      return;
    }

    const nextStatus = cleanString(req.body?.status, 30) || existing.status;
    if (!VALID_QUOTE_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid quote status' });
      return;
    }

    const studioNote =
      typeof req.body?.studioNote === 'string'
        ? req.body.studioNote.trim().slice(0, 800)
        : existing.studio_note;
    const now = new Date().toISOString();

    db.prepare(
      'UPDATE custom_quotes SET status = ?, studio_note = ?, updated_at = ? WHERE id = ?'
    ).run(nextStatus as QuoteStatus, studioNote, now, id);

    const updated = db
      .prepare('SELECT * FROM custom_quotes WHERE id = ?')
      .get(id) as unknown as Parameters<typeof mapQuoteRow>[0];
    res.json(mapQuoteRow(updated));
  });

  app.delete('/api/admin/quotes/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid quote ID' });
      return;
    }
    db.prepare('DELETE FROM custom_quotes WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // --- Admin Products CRUD ---
  app.get('/api/admin/products', requireAdmin, (_req: Request, res: Response) => {
    res.json(getAllProducts());
  });

  function normalizeProductInput(body: Record<string, unknown>, existingId?: string): Product {
    const title = cleanString(body.title, 140);
    const id = existingId || `prod-${crypto.randomBytes(5).toString('hex')}`;
    const rawSlug = cleanString(body.slug, 120) || title;
    const slug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || id;

    const imageUrl = cleanString(body.imageUrl, 500);
    if (!isSafeUrl(imageUrl)) {
      throw new Error('Invalid image URL scheme.');
    }

    const rawVariants = Array.isArray(body.variants) ? body.variants : [];
    const variants: ProductVariant[] = rawVariants
      .map((v: Record<string, unknown>, idx: number) => ({
        id: cleanString(v?.id, 60) || `var-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`,
        label: cleanString(v?.label, 120) || 'Standard Edition',
        sku: cleanString(v?.sku, 60) || `SH-${idx + 1}`,
        minPrice: Math.max(0, Number(v?.minPrice || 0)),
        maxPrice: Math.max(Number(v?.minPrice || 0), Number(v?.maxPrice || v?.minPrice || 0)),
        turnaround: cleanString(v?.turnaround, 80) || '5–8 business days',
      }))
      .slice(0, 12);

    const basePrice =
      variants.length > 0
        ? Math.min(...variants.map((v) => v.minPrice))
        : Math.max(0, Number(body.basePrice || 0));
    const maxBasePrice =
      variants.length > 0
        ? Math.max(...variants.map((v) => v.maxPrice))
        : Math.max(basePrice, Number(body.maxBasePrice || basePrice));

    const specs = (Array.isArray(body.specs) ? body.specs : [])
      .map((s) => cleanString(s, 220))
      .filter(Boolean)
      .slice(0, 16);

    const translations = sanitizeProductTranslations(body.translations);

    return {
      id,
      slug,
      title,
      category: cleanString(body.category, 80) || 'Character Figures',
      shortDescription: cleanString(body.shortDescription, 320),
      fullDescription: cleanString(body.fullDescription, 2000),
      imageUrl,
      badge: cleanString(body.badge, 50),
      basePrice,
      maxBasePrice,
      turnaround: cleanString(body.turnaround, 80) || '5–8 business days',
      inStock: body.inStock !== false,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
      specs,
      variants:
        variants.length > 0
          ? variants
          : [
              {
                id: `var-${crypto.randomBytes(3).toString('hex')}`,
                label: 'Collector Edition',
                sku: slug.toUpperCase().slice(0, 14),
                minPrice: basePrice,
                maxPrice: maxBasePrice,
                turnaround: cleanString(body.turnaround, 80) || '5–8 business days',
              },
            ],
      translations: Object.keys(translations).length > 0 ? translations : undefined,
    };
  }

  function sanitizeProductTranslations(raw: unknown): ProductTranslationsMap {
    const out: ProductTranslationsMap = {};
    if (!raw || typeof raw !== 'object') return out;
    const record = raw as Record<string, unknown>;
    const langs: SecondaryLanguage[] = ['uk', 'be'];
    for (const lang of langs) {
      const entry = record[lang];
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const cleanEntry: ProductTranslation = {};
      if (typeof e.title === 'string' && e.title.trim()) {
        cleanEntry.title = cleanString(e.title, 160);
      }
      if (typeof e.badge === 'string') {
        cleanEntry.badge = cleanString(e.badge, 60);
      }
      if (typeof e.shortDescription === 'string' && e.shortDescription.trim()) {
        cleanEntry.shortDescription = cleanString(e.shortDescription, 360);
      }
      if (typeof e.fullDescription === 'string' && e.fullDescription.trim()) {
        cleanEntry.fullDescription = cleanString(e.fullDescription, 2200);
      }
      if (typeof e.turnaround === 'string' && e.turnaround.trim()) {
        cleanEntry.turnaround = cleanString(e.turnaround, 80);
      }
      if (Array.isArray(e.specs)) {
        const cleanSpecs = e.specs
          .map((s) => cleanString(s, 240))
          .filter(Boolean)
          .slice(0, 16);
        if (cleanSpecs.length > 0) cleanEntry.specs = cleanSpecs;
      }
      if (e.variantLabels && typeof e.variantLabels === 'object') {
        const cleanLabels: Record<string, string> = {};
        for (const [vid, lbl] of Object.entries(e.variantLabels as Record<string, unknown>)) {
          const cleanVid = cleanString(vid, 60);
          const cleanLbl = cleanString(lbl, 140);
          if (cleanVid && cleanLbl) cleanLabels[cleanVid] = cleanLbl;
        }
        if (Object.keys(cleanLabels).length > 0) {
          cleanEntry.variantLabels = cleanLabels;
        }
      }
      if (Object.keys(cleanEntry).length > 0) {
        out[lang] = cleanEntry;
      }
    }
    return out;
  }

  function sanitizeSiteTranslations(raw: unknown): SiteContentTranslationsMap {
    const out: SiteContentTranslationsMap = {};
    if (!raw || typeof raw !== 'object') return out;
    const record = raw as Record<string, unknown>;
    const langs: SecondaryLanguage[] = ['uk', 'be'];
    const stringFields: (keyof LocalizedSiteFields)[] = [
      'locationLine',
      'serviceArea',
      'operatingHours',
      'paymentNote',
      'heroHeadline',
      'heroSubtitle',
      'heroTagline',
      'heroPrimaryCta',
      'heroSecondaryCta',
      'catalogHeading',
      'catalogSubheading',
      'processHeading',
      'processSubheading',
      'standardsHeading',
      'calculatorHeading',
      'calculatorSubheading',
      'trackerHeading',
      'trackerSubheading',
      'footerTagline',
    ];

    for (const lang of langs) {
      const entry = record[lang];
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const cleanEntry: Partial<LocalizedSiteFields> = {};

      for (const field of stringFields) {
        if (typeof e[field] === 'string' && (e[field] as string).trim()) {
          (cleanEntry as Record<string, unknown>)[field] = cleanString(e[field], 600);
        }
      }

      if (Array.isArray(e.advantages) && e.advantages.length > 0) {
        cleanEntry.advantages = e.advantages.slice(0, 6).map((item, idx) => {
          const a = (item || {}) as Record<string, unknown>;
          return {
            index: cleanString(a.index, 12) || String(idx + 1).padStart(2, '0'),
            title: cleanString(a.title, 120),
            description: cleanString(a.description, 400),
          };
        });
      }

      if (Array.isArray(e.processSteps) && e.processSteps.length > 0) {
        cleanEntry.processSteps = e.processSteps.slice(0, 6).map((item, idx) => {
          const s = (item || {}) as Record<string, unknown>;
          return {
            step: cleanString(s.step, 12) || String(idx + 1).padStart(2, '0'),
            title: cleanString(s.title, 120),
            description: cleanString(s.description, 400),
          };
        });
      }

      if (Array.isArray(e.standards) && e.standards.length > 0) {
        cleanEntry.standards = e.standards.slice(0, 6).map((item) => {
          const st = (item || {}) as Record<string, unknown>;
          return {
            title: cleanString(st.title, 140),
            detail: cleanString(st.detail, 450),
          };
        });
      }

      if (Object.keys(cleanEntry).length > 0) {
        out[lang] = cleanEntry;
      }
    }
    return out;
  }

  app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
    try {
      const product = normalizeProductInput((req.body || {}) as Record<string, unknown>);
      if (!product.title) {
        res.status(400).json({ error: 'Product title is required.' });
        return;
      }
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO products (
          id, slug, title, category, short_description, full_description, image_url,
          badge, base_price, max_base_price, turnaround, in_stock, sort_order,
          specs_json, variants_json, translations_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        product.id,
        product.slug,
        product.title,
        product.category,
        product.shortDescription,
        product.fullDescription,
        product.imageUrl,
        product.badge,
        product.basePrice,
        product.maxBasePrice,
        product.turnaround,
        product.inStock ? 1 : 0,
        product.sortOrder,
        JSON.stringify(product.specs),
        JSON.stringify(product.variants),
        JSON.stringify(product.translations || {}),
        now,
        now
      );
      res.status(201).json(product);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create product' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const existing = getProductById(id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    try {
      const product = normalizeProductInput((req.body || {}) as Record<string, unknown>, id);
      if (!product.title) {
        res.status(400).json({ error: 'Product title is required.' });
        return;
      }
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE products SET
          slug = ?, title = ?, category = ?, short_description = ?, full_description = ?,
          image_url = ?, badge = ?, base_price = ?, max_base_price = ?, turnaround = ?,
          in_stock = ?, sort_order = ?, specs_json = ?, variants_json = ?, translations_json = ?,
          updated_at = ?
        WHERE id = ?
      `).run(
        product.slug,
        product.title,
        product.category,
        product.shortDescription,
        product.fullDescription,
        product.imageUrl,
        product.badge,
        product.basePrice,
        product.maxBasePrice,
        product.turnaround,
        product.inStock ? 1 : 0,
        product.sortOrder,
        JSON.stringify(product.specs),
        JSON.stringify(product.variants),
        JSON.stringify(product.translations || {}),
        now,
        id
      );
      res.json(product);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update product' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  app.post('/api/admin/products/restore-defaults', requireAdmin, (_req: Request, res: Response) => {
    db.prepare('DELETE FROM products').run();
    seedDefaultProducts();
    res.json(getAllProducts());
  });

  // --- Admin Site CMS ---
  app.get('/api/admin/content', requireAdmin, (_req: Request, res: Response) => {
    res.json(getSiteContent());
  });

  app.put('/api/admin/content', requireAdmin, (req: Request, res: Response) => {
    const incoming = (req.body || {}) as Partial<SiteContent>;
    if (incoming.socialUrl && !isSafeUrl(incoming.socialUrl)) {
      res.status(400).json({ error: 'Invalid social URL scheme.' });
      return;
    }
    if (incoming.heroImageUrl && !isSafeUrl(incoming.heroImageUrl)) {
      res.status(400).json({ error: 'Invalid hero image URL scheme.' });
      return;
    }
    if (incoming.heroVideoUrl && !isSafeUrl(incoming.heroVideoUrl)) {
      res.status(400).json({ error: 'Invalid hero video URL scheme.' });
      return;
    }
    const sanitizedTranslations =
      incoming.translations !== undefined
        ? sanitizeSiteTranslations(incoming.translations)
        : getSiteContent().translations;

    const merged = saveSiteContent({
      ...getSiteContent(),
      ...incoming,
      translations:
        sanitizedTranslations && Object.keys(sanitizedTranslations).length > 0
          ? sanitizedTranslations
          : undefined,
    });
    res.json(merged);
  });

  app.post('/api/admin/content/reset', requireAdmin, (_req: Request, res: Response) => {
    const reset = saveSiteContent({ ...DEFAULT_SITE_CONTENT, translations: undefined });
    res.json(reset);
  });

  // --- Admin Telegram ---
  app.get('/api/admin/telegram', requireAdmin, (_req: Request, res: Response) => {
    res.json(getTelegramConfigPublic());
  });

  app.put('/api/admin/telegram', requireAdmin, (req: Request, res: Response) => {
    const botToken = typeof req.body?.botToken === 'string' ? req.body.botToken : undefined;
    const chatId = cleanString(req.body?.chatId, 80);
    const enabled = Boolean(req.body?.enabled);
    res.json(updateTelegramConfig({ botToken, chatId, enabled }));
  });

  app.post('/api/admin/telegram/test', requireAdmin, async (_req: Request, res: Response) => {
    const result = await sendTelegramHtml(
      `<b>SeriallHarry Studio Test</b>\nTelegram alerts are active and connected to your Railway instance.`,
      { force: true }
    );
    if (!result.sent) {
      res.status(400).json({ error: result.error || 'Failed to send test message.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Admin Media Uploads ---
  app.post(
    '/api/admin/upload',
    requireAdmin,
    (req: Request, res: Response, next: NextFunction) => {
      imageUpload.single('file')(req, res, (err: unknown) => {
        if (err) {
          res.status(400).json({
            error: err instanceof Error ? err.message : 'Image upload failed (max 5 MB).',
          });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      if (!req.file?.buffer) {
        res.status(400).json({ error: 'No image file uploaded.' });
        return;
      }
      const ext = detectImageExtension(req.file.buffer);
      if (!ext) {
        res
          .status(400)
          .json({ error: 'Unsupported file signature. Only JPG, PNG, and WebP images are allowed.' });
        return;
      }
      const url = saveValidatedUpload(req.file.buffer, ext);
      res.status(201).json({ url });
    }
  );

  app.post(
    '/api/admin/upload-video',
    requireAdmin,
    (req: Request, res: Response, next: NextFunction) => {
      videoUpload.single('file')(req, res, (err: unknown) => {
        if (err) {
          res.status(400).json({
            error: err instanceof Error ? err.message : 'Video upload failed (max 25 MB).',
          });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      if (!req.file?.buffer) {
        res.status(400).json({ error: 'No video file uploaded.' });
        return;
      }
      const ext = detectVideoExtension(req.file.buffer);
      if (!ext) {
        res
          .status(400)
          .json({ error: 'Unsupported video signature. Only MP4 and WebM files are allowed.' });
        return;
      }
      const url = saveValidatedUpload(req.file.buffer, ext);
      res.status(201).json({ url });
    }
  );

  // --- Frontend Hosting (Vite dev middleware vs static dist/) ---
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SeriallHarry server running on http://0.0.0.0:${PORT} (DATA_DIR=${DATA_DIR})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SeriallHarry server:', err);
  process.exit(1);
});
