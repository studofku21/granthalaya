export type CategoryId = 'literature' | 'history' | 'poetry' | 'philosophy';

export type BookFormat = 'EPUB' | 'PDF' | 'EPUB + PDF' | 'AUDIO + TEXT';

export type ThemePresetId = 'monaco-chalk' | 'kathmandu-paper' | 'obsidian-archive';

export type FontPairingId = 'archivo-jakarta' | 'syne-manrope' | 'playfair-lora';

export type ViewRoute =
  | 'landing'
  | 'home'
  | 'literature'
  | 'history'
  | 'poetry'
  | 'philosophy'
  | 'preview'
  | 'order'
  | 'admin'
  | 'dashboard';

export interface EditionOption {
  id: string;
  label: string;
  swatchHex: string;
  paperHex: string;
  inkHex: string;
}

export interface SampleChapter {
  chapterTitle: string;
  chapterTitleDevanagari: string;
  excerptDevanagari: string;
  excerptEnglish: string;
}

export interface Book {
  id: string;
  title: string;
  titleDevanagari: string;
  author: string;
  authorDevanagari: string;
  category: CategoryId;
  priceNpr: number;
  year: string;
  pages: number;
  language: string;
  coverImage: string | null;
  coverVariant: 'lokta' | 'slate' | 'vermilion' | 'monolith' | 'archival' | 'charcoal';
  synopsis: string;
  tableOfContents: string[];
  sampleChapters: SampleChapter[];
  formats: BookFormat[];
  editions: EditionOption[];
  salesCount: number;
  featuredOnLanding?: boolean;
  createdAt: string;
}

export interface CartItem {
  bookId: string;
  title: string;
  titleDevanagari: string;
  author: string;
  coverImage: string | null;
  coverVariant: Book['coverVariant'];
  format: BookFormat;
  editionId: string;
  editionLabel: string;
  unitPriceNpr: number;
  quantity: number;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface StoreSettings {
  themePreset: ThemePresetId;
  fontPairing: FontPairingId;
  animationEnabled: boolean;
  floatIntensity: 'calm' | 'editorial' | 'kinetic';
  ambientAudioEnabled: boolean;
  ambientVolume: number;
  paymentDraftMode: boolean;
  paymentDraftNotice: string;
  esewaEnabled: boolean;
  khaltiEnabled: boolean;
  promoCodes: PromoCode[];
}

export interface DraftOrderItem {
  bookId: string;
  title: string;
  format: BookFormat;
  editionLabel: string;
  quantity: number;
  unitPriceNpr: number;
}

export interface DraftOrder {
  id: string;
  items: DraftOrderItem[];
  customerName: string;
  email: string;
  phone: string;
  address: string;
  promoCode: string;
  discountNpr: number;
  totalNpr: number;
  status: 'draft_reserved' | 'fulfilled_draft' | 'refunded_draft';
  paymentGatewayLabel: string;
  createdAt: string;
}

export interface BookReview {
  id: string;
  bookId: string;
  bookTitle: string;
  reviewerName: string;
  rating: number;
  message: string;
  createdAt: string;
}

export interface TimeSeriesBucket {
  label: string;
  orders: number;
  revenueNpr: number;
}

export interface AnalyticsSnapshot {
  totalSalesNpr: number;
  estimatedProfitNpr: number;
  demandGrowthPercent: number;
  totalOrdersCount: number;
  catalogCount: number;
  activeReadersCount: number;
  refundsCount: number;
  reviewsCount: number;
  topCategory: CategoryId;
  timeSeries: TimeSeriesBucket[];
  recentOrders: DraftOrder[];
  recentReviews: BookReview[];
}
