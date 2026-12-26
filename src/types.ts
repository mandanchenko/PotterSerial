export type Language = 'en' | 'uk' | 'be';
export type SecondaryLanguage = 'uk' | 'be';
export type HeroMediaMode = 'showcase' | 'image' | 'video';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type QuoteStatus =
  | 'new'
  | 'quoted'
  | 'approved'
  | 'in_progress'
  | 'completed'
  | 'archived';

export type CommissionType = 'figure' | 'diorama' | 'prop_replica' | 'display_case';
export type ScaleFormat = '1:12' | '1:10' | '1:6' | '1:4';
export type FinishTier = 'collector' | 'artisan' | 'museum';

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  minPrice: number;
  maxPrice: number;
  turnaround: string;
}

export interface ProductTranslation {
  title?: string;
  badge?: string;
  shortDescription?: string;
  fullDescription?: string;
  turnaround?: string;
  specs?: string[];
  variantLabels?: Record<string, string>;
}

export type ProductTranslationsMap = Partial<Record<SecondaryLanguage, ProductTranslation>>;

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  badge: string;
  basePrice: number;
  maxBasePrice: number;
  turnaround: string;
  inStock: boolean;
  sortOrder: number;
  specs: string[];
  variants: ProductVariant[];
  translations?: ProductTranslationsMap;
}

export interface AdvantageItem {
  index: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface StandardItem {
  title: string;
  detail: string;
}

export interface LocalizedSiteFields {
  locationLine: string;
  serviceArea: string;
  operatingHours: string;
  paymentNote: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroTagline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  advantages: AdvantageItem[];
  catalogHeading: string;
  catalogSubheading: string;
  processHeading: string;
  processSubheading: string;
  processSteps: ProcessStep[];
  standardsHeading: string;
  standards: StandardItem[];
  calculatorHeading: string;
  calculatorSubheading: string;
  trackerHeading: string;
  trackerSubheading: string;
  footerTagline: string;
}

export type SiteContentTranslationsMap = Partial<
  Record<SecondaryLanguage, Partial<LocalizedSiteFields>>
>;

export interface SiteContent extends LocalizedSiteFields {
  businessName: string;
  wordmarkPart1: string;
  wordmarkPart2: string;
  wordmarkPart3: string;
  phone: string;
  email: string;
  socialUrl: string;
  socialHandle: string;
  currencySymbol: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  heroMediaMode: HeroMediaMode;
  heroImageUrl: string;
  heroVideoUrl: string;
  translations?: SiteContentTranslationsMap;
}

export interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  variantLabel: string;
  imageUrl: string;
  unitPrice: number;
  maxUnitPrice: number;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  title: string;
  variantLabel: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  postalCode: string;
  deliveryNotes: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  workshopNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicOrderTrackResult {
  orderNumber: string;
  status: OrderStatus;
  itemCount: number;
  total: number;
  workshopNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteEstimateInput {
  commissionType: CommissionType;
  scaleFormat: ScaleFormat;
  finishTier: FinishTier;
  ledLighting: boolean;
  numberedPlaque: boolean;
}

export interface QuoteEstimateResult {
  sculptMin: number;
  sculptMax: number;
  optionsMin: number;
  optionsMax: number;
  dispatchFee: number;
  totalMin: number;
  totalMax: number;
  turnaround: string;
}

export interface CustomQuoteRecord {
  id: number;
  quoteNumber: string;
  status: QuoteStatus;
  source: 'calculator' | 'callback';
  commissionType: CommissionType;
  characterOrScene: string;
  scaleFormat: ScaleFormat;
  finishTier: FinishTier;
  ledLighting: boolean;
  numberedPlaque: boolean;
  estimatedMin: number;
  estimatedMax: number;
  dispatchFee: number;
  turnaround: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  studioNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverview {
  totalOrders: number;
  pendingOrders: number;
  totalQuotes: number;
  newQuotes: number;
  totalProducts: number;
  inStockProducts: number;
  totalRevenue: number;
  recentOrders: OrderRecord[];
  recentQuotes: CustomQuoteRecord[];
}

export interface TelegramConfigPublic {
  enabled: boolean;
  chatId: string;
  hasToken: boolean;
  maskedToken: string;
}

export interface AdminAuthStatus {
  mode: 'env' | 'db';
  needsSetup: boolean;
}
