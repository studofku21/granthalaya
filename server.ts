import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  computeAnalytics,
  hashPasscode,
  issueAdminToken,
  loadStore,
  revokeAdminToken,
  sanitizeBookInput,
  saveStore,
  VALID_CATEGORIES,
  validateAdminToken,
  verifyEnvPasscode,
  verifyPasscodeHash,
} from './server/store.ts';
import type {
  Book,
  BookFormat,
  BookReview,
  CategoryId,
  DraftOrder,
  FontPairingId,
  ThemePresetId,
} from './src/types.ts';

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Ensure initial store is hydrated on startup
  loadStore();

  function extractBearerToken(req: express.Request): string | undefined {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
    return authHeader.slice('Bearer '.length).trim();
  }

  function requireAdmin(
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ): void {
    const token = extractBearerToken(req);
    if (!validateAdminToken(token)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    next();
  }

  // --- Admin Auth Routes ---

  app.get('/api/admin/auth/status', (_req, res) => {
    const store = loadStore();
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    if (envPasscode.length > 0) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    if (store.adminCredentialHash) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'unclaimed' });
  });

  app.post('/api/admin/auth/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    const store = loadStore();
    if (envPasscode.length > 0 || store.adminCredentialHash) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 4 and 64 characters.' });
      return;
    }
    store.adminCredentialHash = hashPasscode(passcode);
    saveStore(store);
    const token = issueAdminToken();
    res.status(201).json({ token, message: 'Admin passcode claimed.' });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    const store = loadStore();

    let valid = false;
    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(passcode, envPasscode);
    } else if (store.adminCredentialHash) {
      valid = verifyPasscodeHash(passcode, store.adminCredentialHash);
    } else {
      res.status(400).json({ error: 'No admin passcode has been claimed yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = issueAdminToken();
    res.json({ token });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    revokeAdminToken(extractBearerToken(req));
    res.json({ ok: true });
  });

  app.get('/api/admin/auth/verify', requireAdmin, (_req, res) => {
    res.json({ valid: true });
  });

  // --- Public Catalog & Settings Routes ---

  app.get('/api/catalog', (req, res) => {
    const store = loadStore();
    const category = req.query.category;
    if (typeof category === 'string' && VALID_CATEGORIES.includes(category as CategoryId)) {
      res.json({ books: store.books.filter((b) => b.category === category) });
      return;
    }
    res.json({ books: store.books });
  });

  app.get('/api/reviews', (req, res) => {
    const store = loadStore();
    const bookId = req.query.bookId;
    if (typeof bookId === 'string' && bookId.trim()) {
      res.json({ reviews: store.reviews.filter((r) => r.bookId === bookId) });
      return;
    }
    res.json({ reviews: store.reviews });
  });

  app.post('/api/reviews', (req, res) => {
    const store = loadStore();
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId.trim() : '';
    const reviewerName =
      typeof req.body?.reviewerName === 'string' ? req.body.reviewerName.trim().slice(0, 60) : '';
    const message =
      typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 500) : '';
    const ratingNum = Number(req.body?.rating ?? 5);
    const rating = Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5;

    const book = store.books.find((b) => b.id === bookId);
    if (!book) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }
    if (!reviewerName || !message) {
      res.status(400).json({ error: 'Reviewer name and message are required.' });
      return;
    }

    const review: BookReview = {
      id: `rev-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      reviewerName,
      rating,
      message,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json({ review });
  });

  app.get('/api/settings', (_req, res) => {
    const store = loadStore();
    res.json({ settings: store.settings });
  });

  // --- Draft Orders (Public Creation, Admin Management) ---

  app.post('/api/orders', (req, res) => {
    const store = loadStore();
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'At least one e-book item is required for a draft order.' });
      return;
    }

    const customerName =
      typeof req.body?.customerName === 'string' ? req.body.customerName.trim().slice(0, 80) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';
    const address =
      typeof req.body?.address === 'string' ? req.body.address.trim().slice(0, 160) : '';
    const promoInput =
      typeof req.body?.promoCode === 'string' ? req.body.promoCode.trim().toUpperCase() : '';

    if (!customerName || !email || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide your name and a valid delivery email.' });
      return;
    }

    const validatedItems: DraftOrder['items'] = [];
    let subtotalNpr = 0;

    for (const raw of rawItems) {
      if (typeof raw !== 'object' || raw === null) continue;
      const itemObj = raw as Record<string, unknown>;
      const bookId = typeof itemObj.bookId === 'string' ? itemObj.bookId : '';
      const book = store.books.find((b) => b.id === bookId);
      if (!book) {
        res.status(400).json({ error: 'One or more selected books are no longer in the catalog.' });
        return;
      }
      const qtyRaw = Number(itemObj.quantity);
      const quantity = Number.isFinite(qtyRaw) && qtyRaw >= 1 && qtyRaw <= 25 ? Math.round(qtyRaw) : 1;
      const format =
        typeof itemObj.format === 'string' && book.formats.includes(itemObj.format as BookFormat)
          ? (itemObj.format as BookFormat)
          : book.formats[0] ?? 'EPUB';
      const editionLabel =
        typeof itemObj.editionLabel === 'string' && itemObj.editionLabel.trim()
          ? itemObj.editionLabel.trim().slice(0, 40)
          : 'Original Lokta';

      validatedItems.push({
        bookId: book.id,
        title: book.title,
        format,
        editionLabel,
        quantity,
        unitPriceNpr: book.priceNpr,
      });
      subtotalNpr += book.priceNpr * quantity;
    }

    if (validatedItems.length === 0) {
      res.status(400).json({ error: 'No valid e-book items in draft order.' });
      return;
    }

    let discountNpr = 0;
    let appliedPromo = '';
    if (promoInput) {
      const foundPromo = store.settings.promoCodes.find(
        (p) => p.active && p.code.toUpperCase() === promoInput
      );
      if (foundPromo) {
        discountNpr = Math.round((subtotalNpr * foundPromo.discountPercent) / 100);
        appliedPromo = foundPromo.code;
      }
    }

    const totalNpr = Math.max(0, subtotalNpr - discountNpr);
    const orderId = `GRN-${store.nextOrderSeq}`;
    store.nextOrderSeq += 1;

    const newOrder: DraftOrder = {
      id: orderId,
      items: validatedItems,
      customerName,
      email,
      phone: phone || 'Not provided',
      address: address || 'Digital Delivery Only',
      promoCode: appliedPromo,
      discountNpr,
      totalNpr,
      status: 'draft_reserved',
      paymentGatewayLabel: store.settings.paymentDraftMode
        ? 'Draft Mode — Payment Gateways Skipped'
        : 'Pending Gateway Confirmation',
      createdAt: new Date().toISOString(),
    };

    // Increment sales counter for MIS analytics
    for (const item of validatedItems) {
      const target = store.books.find((b) => b.id === item.bookId);
      if (target) {
        target.salesCount += item.quantity;
      }
    }

    store.orders.unshift(newOrder);
    saveStore(store);
    res.status(201).json({ order: newOrder });
  });

  // --- Protected Admin Catalog, Settings, Orders & Analytics ---

  app.post('/api/catalog', requireAdmin, (req, res) => {
    const store = loadStore();
    const payload = (req.body ?? {}) as Record<string, unknown>;
    const sanitized = sanitizeBookInput(payload);
    if (!sanitized.title || !sanitized.author) {
      res.status(400).json({ error: 'Book title and author are required.' });
      return;
    }
    const book: Book = {
      ...sanitized,
      id: `book-${Date.now()}`,
      salesCount: 0,
      createdAt: new Date().toISOString(),
    };
    store.books.unshift(book);
    saveStore(store);
    res.status(201).json({ book });
  });

  app.patch('/api/catalog/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const idx = store.books.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }
    const existing = store.books[idx];
    const sanitized = sanitizeBookInput((req.body ?? {}) as Record<string, unknown>, existing);
    const updated: Book = {
      ...existing,
      ...sanitized,
    };
    store.books[idx] = updated;
    saveStore(store);
    res.json({ book: updated });
  });

  app.delete('/api/catalog/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const idx = store.books.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }
    store.books.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/settings', requireAdmin, (req, res) => {
    const store = loadStore();
    const body = (req.body ?? {}) as Record<string, unknown>;
    const next = { ...store.settings };

    const validThemes: ThemePresetId[] = ['monaco-chalk', 'kathmandu-paper', 'obsidian-archive'];
    if (typeof body.themePreset === 'string' && validThemes.includes(body.themePreset as ThemePresetId)) {
      next.themePreset = body.themePreset as ThemePresetId;
    }

    const validFonts: FontPairingId[] = ['archivo-jakarta', 'syne-manrope', 'playfair-lora'];
    if (typeof body.fontPairing === 'string' && validFonts.includes(body.fontPairing as FontPairingId)) {
      next.fontPairing = body.fontPairing as FontPairingId;
    }

    if (typeof body.animationEnabled === 'boolean') {
      next.animationEnabled = body.animationEnabled;
    }

    if (
      body.floatIntensity === 'calm' ||
      body.floatIntensity === 'editorial' ||
      body.floatIntensity === 'kinetic'
    ) {
      next.floatIntensity = body.floatIntensity;
    }

    if (typeof body.ambientAudioEnabled === 'boolean') {
      next.ambientAudioEnabled = body.ambientAudioEnabled;
    }

    if (typeof body.ambientVolume === 'number' && Number.isFinite(body.ambientVolume)) {
      next.ambientVolume = Math.min(1, Math.max(0, body.ambientVolume));
    }

    if (typeof body.paymentDraftMode === 'boolean') {
      next.paymentDraftMode = body.paymentDraftMode;
    }

    if (typeof body.paymentDraftNotice === 'string') {
      next.paymentDraftNotice = body.paymentDraftNotice.trim().slice(0, 200);
    }

    if (typeof body.esewaEnabled === 'boolean') {
      next.esewaEnabled = body.esewaEnabled;
    }

    if (typeof body.khaltiEnabled === 'boolean') {
      next.khaltiEnabled = body.khaltiEnabled;
    }

    if (Array.isArray(body.promoCodes)) {
      next.promoCodes = body.promoCodes
        .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
        .slice(0, 10)
        .map((p) => ({
          code: String(p.code ?? '')
            .trim()
            .toUpperCase()
            .slice(0, 20),
          discountPercent: Math.min(80, Math.max(1, Math.round(Number(p.discountPercent) || 10))),
          active: Boolean(p.active),
        }))
        .filter((p) => p.code.length >= 2);
    }

    store.settings = next;
    saveStore(store);
    res.json({ settings: next });
  });

  app.get('/api/orders', requireAdmin, (_req, res) => {
    const store = loadStore();
    res.json({ orders: store.orders });
  });

  app.patch('/api/orders/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = req.body?.status;
    if (
      status === 'draft_reserved' ||
      status === 'fulfilled_draft' ||
      status === 'refunded_draft'
    ) {
      order.status = status;
      saveStore(store);
      res.json({ order });
      return;
    }
    res.status(400).json({ error: 'Invalid draft order status.' });
  });

  app.get('/api/analytics', requireAdmin, (req, res) => {
    const store = loadStore();
    const periodParam = req.query.period;
    const period: '7d' | '30d' | 'all' =
      periodParam === '7d' || periodParam === '30d' || periodParam === 'all'
        ? periodParam
        : 'all';
    const catParam = req.query.category;
    const category: CategoryId | 'all' =
      typeof catParam === 'string' && VALID_CATEGORIES.includes(catParam as CategoryId)
        ? (catParam as CategoryId)
        : 'all';

    res.json({ analytics: computeAnalytics(store, period, category) });
  });

  // --- Vite Dev Middleware / Production Static Serving ---

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`granthalaya server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
