import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  APP_SLUG,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
} from '../data/defaults.ts';
import type {
  CommissionType,
  CustomQuoteRecord,
  FinishTier,
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  Product,
  ProductTranslationsMap,
  ProductVariant,
  QuoteStatus,
  ScaleFormat,
  SiteContent,
} from '../types.ts';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const DB_PATH = path.join(DATA_DIR, `${APP_SLUG}.sqlite`);

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS app_secrets (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    badge TEXT NOT NULL DEFAULT '',
    base_price REAL NOT NULL,
    max_base_price REAL NOT NULL,
    turnaround TEXT NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    specs_json TEXT NOT NULL,
    variants_json TEXT NOT NULL,
    translations_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_content (
    id TEXT PRIMARY KEY,
    content_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending',
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    shipping_address TEXT NOT NULL,
    postal_code TEXT NOT NULL DEFAULT '',
    delivery_notes TEXT NOT NULL DEFAULT '',
    items_json TEXT NOT NULL,
    subtotal REAL NOT NULL,
    shipping_fee REAL NOT NULL,
    total REAL NOT NULL,
    workshop_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS custom_quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_number TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'new',
    source TEXT NOT NULL DEFAULT 'calculator',
    commission_type TEXT NOT NULL,
    character_or_scene TEXT NOT NULL,
    scale_format TEXT NOT NULL,
    finish_tier TEXT NOT NULL,
    led_lighting INTEGER NOT NULL DEFAULT 0,
    numbered_plaque INTEGER NOT NULL DEFAULT 0,
    estimated_min REAL NOT NULL,
    estimated_max REAL NOT NULL,
    dispatch_fee REAL NOT NULL,
    turnaround TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    studio_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS telegram_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    bot_token TEXT NOT NULL DEFAULT '',
    chat_id TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`);

// Idempotent migration for existing SQLite databases on Railway Volumes
const productColumns = db.prepare('PRAGMA table_info(products)').all() as unknown as {
  name: string;
}[];
if (!productColumns.some((col) => col.name === 'translations_json')) {
  db.exec(`ALTER TABLE products ADD COLUMN translations_json TEXT NOT NULL DEFAULT '{}'`);
}

export function seedDefaultsIfEmpty(): void {
  const now = new Date().toISOString();

  const productCountRow = db
    .prepare('SELECT COUNT(*) as count FROM products')
    .get() as { count: number };
  if (productCountRow.count === 0) {
    seedDefaultProducts();
  }

  const contentRow = db
    .prepare('SELECT id FROM site_content WHERE id = ?')
    .get('main') as { id: string } | undefined;
  if (!contentRow) {
    db.prepare(
      'INSERT INTO site_content (id, content_json, updated_at) VALUES (?, ?, ?)'
    ).run('main', JSON.stringify(DEFAULT_SITE_CONTENT), now);
  }

  const telegramRow = db
    .prepare('SELECT id FROM telegram_config WHERE id = 1')
    .get() as { id: number } | undefined;
  if (!telegramRow) {
    const envToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const envChat = (process.env.TELEGRAM_CHAT_ID || '').trim();
    const enabled = envToken && envChat ? 1 : 0;
    db.prepare(
      'INSERT INTO telegram_config (id, bot_token, chat_id, enabled, updated_at) VALUES (1, ?, ?, ?, ?)'
    ).run(envToken, envChat, enabled, now);
  }
}

export function seedDefaultProducts(): void {
  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT OR REPLACE INTO products (
      id, slug, title, category, short_description, full_description, image_url,
      badge, base_price, max_base_price, turnaround, in_stock, sort_order,
      specs_json, variants_json, translations_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const product of DEFAULT_PRODUCTS) {
    insert.run(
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
  }
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ProductRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  full_description: string;
  image_url: string;
  badge: string;
  base_price: number;
  max_base_price: number;
  turnaround: string;
  in_stock: number;
  sort_order: number;
  specs_json: string;
  variants_json: string;
  translations_json?: string;
}

export function mapProductRow(row: ProductRow): Product {
  const translations = safeJsonParse<ProductTranslationsMap>(row.translations_json || '{}', {});
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    imageUrl: row.image_url,
    badge: row.badge,
    basePrice: Number(row.base_price),
    maxBasePrice: Number(row.max_base_price),
    turnaround: row.turnaround,
    inStock: Boolean(row.in_stock),
    sortOrder: Number(row.sort_order),
    specs: safeJsonParse<string[]>(row.specs_json, []),
    variants: safeJsonParse<ProductVariant[]>(row.variants_json, []),
    translations: Object.keys(translations).length > 0 ? translations : undefined,
  };
}

export function getAllProducts(): Product[] {
  const rows = db
    .prepare('SELECT * FROM products ORDER BY sort_order ASC, title ASC')
    .all() as unknown as ProductRow[];
  return rows.map(mapProductRow);
}

export function getProductById(id: string): Product | null {
  const row = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(id) as unknown as ProductRow | undefined;
  return row ? mapProductRow(row) : null;
}

export function getSiteContent(): SiteContent {
  const row = db
    .prepare('SELECT content_json FROM site_content WHERE id = ?')
    .get('main') as { content_json: string } | undefined;
  if (!row) {
    return { ...DEFAULT_SITE_CONTENT };
  }
  const parsed = safeJsonParse<Partial<SiteContent>>(row.content_json, {});
  return {
    ...DEFAULT_SITE_CONTENT,
    ...parsed,
  };
}

export function saveSiteContent(content: SiteContent): SiteContent {
  const now = new Date().toISOString();
  const merged: SiteContent = {
    ...DEFAULT_SITE_CONTENT,
    ...content,
  };
  db.prepare(
    'INSERT OR REPLACE INTO site_content (id, content_json, updated_at) VALUES (?, ?, ?)'
  ).run('main', JSON.stringify(merged), now);
  return merged;
}

interface OrderRow {
  id: number;
  order_number: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  postal_code: string;
  delivery_notes: string;
  items_json: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  workshop_note: string;
  created_at: string;
  updated_at: string;
}

export function mapOrderRow(row: OrderRow): OrderRecord {
  return {
    id: Number(row.id),
    orderNumber: row.order_number,
    status: row.status as OrderStatus,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    shippingAddress: row.shipping_address,
    postalCode: row.postal_code,
    deliveryNotes: row.delivery_notes,
    items: safeJsonParse<OrderItemSnapshot[]>(row.items_json, []),
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    workshopNote: row.workshop_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface QuoteRow {
  id: number;
  quote_number: string;
  status: string;
  source: string;
  commission_type: string;
  character_or_scene: string;
  scale_format: string;
  finish_tier: string;
  led_lighting: number;
  numbered_plaque: number;
  estimated_min: number;
  estimated_max: number;
  dispatch_fee: number;
  turnaround: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  studio_note: string;
  created_at: string;
  updated_at: string;
}

export function mapQuoteRow(row: QuoteRow): CustomQuoteRecord {
  return {
    id: Number(row.id),
    quoteNumber: row.quote_number,
    status: row.status as QuoteStatus,
    source: row.source === 'callback' ? 'callback' : 'calculator',
    commissionType: row.commission_type as CommissionType,
    characterOrScene: row.character_or_scene,
    scaleFormat: row.scale_format as ScaleFormat,
    finishTier: row.finish_tier as FinishTier,
    ledLighting: Boolean(row.led_lighting),
    numberedPlaque: Boolean(row.numbered_plaque),
    estimatedMin: Number(row.estimated_min),
    estimatedMax: Number(row.estimated_max),
    dispatchFee: Number(row.dispatch_fee),
    turnaround: row.turnaround,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    notes: row.notes,
    studioNote: row.studio_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

seedDefaultsIfEmpty();
