import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_EDITIONS,
  INITIAL_SETTINGS,
  SEED_BOOKS,
  SEED_ORDERS,
  SEED_REVIEWS,
} from '../src/data/seedData.js';
import type {
  AnalyticsSnapshot,
  Book,
  BookFormat,
  BookReview,
  CategoryId,
  DraftOrder,
  StoreSettings,
} from '../src/types.ts';

const TYPED_SEED_BOOKS = SEED_BOOKS as Book[];
const TYPED_SEED_ORDERS = SEED_ORDERS as DraftOrder[];
const TYPED_SEED_REVIEWS = SEED_REVIEWS as BookReview[];
const TYPED_INITIAL_SETTINGS = INITIAL_SETTINGS as StoreSettings;

interface PersistedStore {
  books: Book[];
  orders: DraftOrder[];
  reviews: BookReview[];
  settings: StoreSettings;
  adminCredentialHash: string | null;
  nextOrderSeq: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

// Verify path confinement inside DATA_DIR
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

function createInitialStore(): PersistedStore {
  return {
    books: TYPED_SEED_BOOKS,
    orders: TYPED_SEED_ORDERS,
    reviews: TYPED_SEED_REVIEWS,
    settings: TYPED_INITIAL_SETTINGS,
    adminCredentialHash: null,
    nextOrderSeq: 1005,
  };
}

let memoryStore: PersistedStore | null = null;

export function loadStore(): PersistedStore {
  if (memoryStore) {
    return memoryStore;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    saveStore(initial);
    memoryStore = initial;
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const hydrated: PersistedStore = {
      books:
        Array.isArray(parsed.books) && parsed.books.length > 0
          ? parsed.books
          : TYPED_SEED_BOOKS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : TYPED_SEED_ORDERS,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : TYPED_SEED_REVIEWS,
      settings: { ...TYPED_INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
      nextOrderSeq: typeof parsed.nextOrderSeq === 'number' ? parsed.nextOrderSeq : 1005,
    };
    memoryStore = hydrated;
    return hydrated;
  } catch {
    const fallback = createInitialStore();
    saveStore(fallback);
    memoryStore = fallback;
    return fallback;
  }
}

export function saveStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp.json`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary store path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
  memoryStore = store;
}

// --- Password & Token Utilities ---

const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function verifyEnvPasscode(passcode: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(passcode).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueAdminToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

export function validateAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const expiry = activeSessions.get(token);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

export function revokeAdminToken(token: string | undefined): void {
  if (token) {
    activeSessions.delete(token);
  }
}

// --- Domain Helpers ---

export const VALID_CATEGORIES: CategoryId[] = ['literature', 'history', 'poetry', 'philosophy'];
export const VALID_FORMATS: BookFormat[] = ['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'];

export function sanitizeBookInput(
  payload: Record<string, unknown>,
  existing?: Book
): Omit<Book, 'id' | 'createdAt' | 'salesCount'> {
  const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : existing?.title ?? '';
  const titleDevanagari =
    typeof payload.titleDevanagari === 'string'
      ? payload.titleDevanagari.trim().slice(0, 120)
      : existing?.titleDevanagari ?? title;
  const author =
    typeof payload.author === 'string' ? payload.author.trim().slice(0, 100) : existing?.author ?? '';
  const authorDevanagari =
    typeof payload.authorDevanagari === 'string'
      ? payload.authorDevanagari.trim().slice(0, 100)
      : existing?.authorDevanagari ?? author;
  const categoryRaw = payload.category;
  const category: CategoryId =
    typeof categoryRaw === 'string' && VALID_CATEGORIES.includes(categoryRaw as CategoryId)
      ? (categoryRaw as CategoryId)
      : existing?.category ?? 'literature';

  const priceNum = Number(payload.priceNpr);
  const priceNpr =
    Number.isFinite(priceNum) && priceNum >= 50 && priceNum <= 25000
      ? Math.round(priceNum)
      : existing?.priceNpr ?? 350;

  const year =
    typeof payload.year === 'string' && payload.year.trim()
      ? payload.year.trim().slice(0, 10)
      : existing?.year ?? '2026';

  const pagesNum = Number(payload.pages);
  const pages =
    Number.isFinite(pagesNum) && pagesNum > 0 && pagesNum <= 5000
      ? Math.round(pagesNum)
      : existing?.pages ?? 180;

  const language =
    typeof payload.language === 'string' && payload.language.trim()
      ? payload.language.trim().slice(0, 60)
      : existing?.language ?? 'Nepali';

  let coverImage: string | null = existing?.coverImage ?? null;
  if (payload.coverImage === null || payload.coverImage === '') {
    coverImage = null;
  } else if (typeof payload.coverImage === 'string' && payload.coverImage.startsWith('/src/assets/images/')) {
    coverImage = payload.coverImage;
  }

  const validVariants: Book['coverVariant'][] = [
    'lokta',
    'slate',
    'vermilion',
    'monolith',
    'archival',
    'charcoal',
  ];
  const coverVariant =
    typeof payload.coverVariant === 'string' &&
    validVariants.includes(payload.coverVariant as Book['coverVariant'])
      ? (payload.coverVariant as Book['coverVariant'])
      : existing?.coverVariant ?? 'lokta';

  const synopsis =
    typeof payload.synopsis === 'string' && payload.synopsis.trim()
      ? payload.synopsis.trim().slice(0, 1000)
      : existing?.synopsis ?? 'Nepali digital edition prepared for Granthalaya.';

  const tableOfContents = Array.isArray(payload.tableOfContents)
    ? payload.tableOfContents
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim().slice(0, 120))
    : existing?.tableOfContents ?? ['01. Opening Folio', '02. Main Discourse'];

  const sampleChapters =
    Array.isArray(payload.sampleChapters) && payload.sampleChapters.length > 0
      ? payload.sampleChapters
          .filter((ch): ch is Record<string, unknown> => typeof ch === 'object' && ch !== null)
          .slice(0, 5)
          .map((ch, idx) => ({
            chapterTitle:
              typeof ch.chapterTitle === 'string' && ch.chapterTitle.trim()
                ? ch.chapterTitle.trim().slice(0, 120)
                : `Chapter ${idx + 1}`,
            chapterTitleDevanagari:
              typeof ch.chapterTitleDevanagari === 'string' && ch.chapterTitleDevanagari.trim()
                ? ch.chapterTitleDevanagari.trim().slice(0, 120)
                : `अध्याय ${idx + 1}`,
            excerptDevanagari:
              typeof ch.excerptDevanagari === 'string' && ch.excerptDevanagari.trim()
                ? ch.excerptDevanagari.trim().slice(0, 1600)
                : 'यो ग्रन्थालयको डिजिटल नमूना पाठ हो।',
            excerptEnglish:
              typeof ch.excerptEnglish === 'string' && ch.excerptEnglish.trim()
                ? ch.excerptEnglish.trim().slice(0, 1600)
                : 'Digital sample excerpt curated for Granthalaya.',
          }))
      : existing?.sampleChapters ?? [
          {
            chapterTitle: 'Chapter 1: Opening Pages',
            chapterTitleDevanagari: 'अध्याय १: प्रारम्भिक पृष्ठ',
            excerptDevanagari: 'यो ग्रन्थालयको डिजिटल नमूना पाठ हो।',
            excerptEnglish: 'Curated sample excerpt from this Nepali digital edition.',
          },
        ];

  const formatsRaw = Array.isArray(payload.formats)
    ? payload.formats.filter(
        (f): f is BookFormat => typeof f === 'string' && VALID_FORMATS.includes(f as BookFormat)
      )
    : existing?.formats ?? ['EPUB', 'PDF', 'EPUB + PDF'];

  const featuredOnLanding =
    typeof payload.featuredOnLanding === 'boolean'
      ? payload.featuredOnLanding
      : existing?.featuredOnLanding ?? false;

  return {
    title,
    titleDevanagari,
    author,
    authorDevanagari,
    category,
    priceNpr,
    year,
    pages,
    language,
    coverImage,
    coverVariant,
    synopsis,
    tableOfContents,
    sampleChapters,
    formats: formatsRaw.length > 0 ? formatsRaw : ['EPUB', 'PDF'],
    editions: existing?.editions ?? DEFAULT_EDITIONS,
    featuredOnLanding,
  };
}

export function computeAnalytics(
  store: PersistedStore,
  period: '7d' | '30d' | 'all',
  categoryFilter: CategoryId | 'all'
): AnalyticsSnapshot {
  const now = Date.now();
  const periodCutoff =
    period === '7d'
      ? now - 7 * 24 * 60 * 60 * 1000
      : period === '30d'
        ? now - 30 * 24 * 60 * 60 * 1000
        : 0;

  const bookMap = new Map(store.books.map((b) => [b.id, b]));

  const filteredBooks =
    categoryFilter === 'all'
      ? store.books
      : store.books.filter((b) => b.category === categoryFilter);

  const filteredOrders = store.orders.filter((order) => {
    const orderTs = new Date(order.createdAt).getTime();
    if (orderTs < periodCutoff) return false;
    if (categoryFilter === 'all') return true;
    return order.items.some((item) => bookMap.get(item.bookId)?.category === categoryFilter);
  });

  // Combine historical seed sales + live draft orders
  const historicalSalesNpr = filteredBooks.reduce((acc, b) => acc + b.priceNpr * b.salesCount, 0);
  const draftOrdersNpr = filteredOrders
    .filter((o) => o.status !== 'refunded_draft')
    .reduce((acc, o) => acc + o.totalNpr, 0);

  const periodFactor = period === '7d' ? 0.28 : period === '30d' ? 0.72 : 1;
  const totalSalesNpr = Math.round(historicalSalesNpr * periodFactor) + draftOrdersNpr;
  const estimatedProfitNpr = Math.round(totalSalesNpr * 0.76);

  const categoryTotals: Record<CategoryId, number> = {
    literature: 0,
    history: 0,
    poetry: 0,
    philosophy: 0,
  };
  for (const b of store.books) {
    categoryTotals[b.category] += b.salesCount;
  }
  const topCategory = (Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    'literature') as CategoryId;

  const refundsCount = filteredOrders.filter((o) => o.status === 'refunded_draft').length;

  const filteredReviews =
    categoryFilter === 'all'
      ? store.reviews
      : store.reviews.filter((r) => bookMap.get(r.bookId)?.category === categoryFilter);

  // Build clean 8-bar architectural time series matching the MIS chart aesthetic
  const labels =
    period === '7d'
      ? ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'TODAY']
      : period === '30d'
        ? ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'NOW']
        : ['APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];

  const baseWeights = [0.42, 0.24, 0.78, 0.94, 0.65, 0.52, 0.84, 1.0];
  const avgBucketRevenue = Math.max(1200, Math.round(totalSalesNpr / 8));
  const timeSeries = labels.map((label, i) => {
    const isLast = i === labels.length - 1;
    const revenueNpr = isLast
      ? Math.max(Math.round(avgBucketRevenue * baseWeights[i]), draftOrdersNpr)
      : Math.round(avgBucketRevenue * baseWeights[i]);
    const orders = Math.max(1, Math.round(revenueNpr / 440));
    return { label, orders, revenueNpr };
  });

  const activeReadersCount =
    filteredBooks.reduce((sum, b) => sum + b.salesCount, 0) + filteredOrders.length;

  return {
    totalSalesNpr,
    estimatedProfitNpr,
    demandGrowthPercent: period === '7d' ? 14.2 : period === '30d' ? 22.8 : 34.5,
    totalOrdersCount: filteredOrders.length,
    catalogCount: filteredBooks.length,
    activeReadersCount,
    refundsCount,
    reviewsCount: filteredReviews.length,
    topCategory,
    timeSeries,
    recentOrders: [...filteredOrders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    recentReviews: [...filteredReviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  };
}
