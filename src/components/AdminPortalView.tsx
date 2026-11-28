import { Lock, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  Book,
  BookFormat,
  CategoryId,
  FontPairingId,
  StoreSettings,
  ThemePresetId,
  ViewRoute,
} from '../types.ts';

interface AdminPortalViewProps {
  books: Book[];
  settings: StoreSettings;
  adminToken: string | null;
  onAuthSuccess: (token: string) => void;
  onLogout: () => void;
  onRefreshCatalog: () => Promise<void>;
  onSettingsUpdated: (next: StoreSettings) => void;
  onNavigate: (view: ViewRoute) => void;
}

type AdminSection = 'products' | 'animation' | 'payments' | 'theme' | null;

const GENERATED_COVERS: { label: string; path: string }[] = [
  { label: 'None (Archival Typographic)', path: '' },
  { label: 'Lokta Mist (Literature)', path: '/src/assets/images/cover_palpasa_cafe_1795863048332.jpg' },
  { label: 'Kali Gandaki (Fiction)', path: '/src/assets/images/cover_seto_dharti_1795863049611.jpg' },
  { label: 'Newari Timber (History)', path: '/src/assets/images/cover_kathmandu_history_1795863049958.jpg' },
  { label: 'Slate Crescent (Epic Poetry)', path: '/src/assets/images/cover_muna_madan_1795863049407.jpg' },
  { label: 'Sumi & Vermilion (Poetry)', path: '/src/assets/images/cover_himalayan_poetry_1795863049791.jpg' },
  { label: 'Concentric Ink (Philosophy)', path: '/src/assets/images/cover_eastern_philosophy_1795863050112.jpg' },
];

export function AdminPortalView({
  books,
  settings,
  adminToken,
  onAuthSuccess,
  onLogout,
  onRefreshCatalog,
  onSettingsUpdated,
  onNavigate,
}: AdminPortalViewProps) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unclaimed' | 'configured'>('loading');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>('products');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Product editor state
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formTitleDev, setFormTitleDev] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('literature');
  const [formPrice, setFormPrice] = useState('390');
  const [formSynopsis, setFormSynopsis] = useState('');
  const [formExcerptDev, setFormExcerptDev] = useState('');
  const [formCoverPath, setFormCoverPath] = useState('');
  const [formVariant, setFormVariant] = useState<Book['coverVariant']>('lokta');
  const [formFormats, setFormFormats] = useState<BookFormat[]>(['EPUB', 'PDF']);

  // Settings draft state
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        setAuthStatus(data.configured ? 'configured' : 'unclaimed');
      })
      .catch(() => setAuthStatus('configured'));
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    const endpoint =
      authStatus === 'unclaimed' ? '/api/admin/auth/claim' : '/api/admin/auth/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Authentication failed.');
        return;
      }
      setAuthStatus('configured');
      setPasscodeInput('');
      onAuthSuccess(data.token);
    } catch {
      setAuthError('Server unreachable while authenticating.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const resetProductForm = () => {
    setEditingBookId(null);
    setFormTitle('');
    setFormTitleDev('');
    setFormAuthor('');
    setFormCategory('literature');
    setFormPrice('390');
    setFormSynopsis('');
    setFormExcerptDev('');
    setFormCoverPath('');
    setFormVariant('lokta');
    setFormFormats(['EPUB', 'PDF']);
  };

  const handleEditBook = (book: Book) => {
    setEditingBookId(book.id);
    setFormTitle(book.title);
    setFormTitleDev(book.titleDevanagari);
    setFormAuthor(book.author);
    setFormCategory(book.category);
    setFormPrice(String(book.priceNpr));
    setFormSynopsis(book.synopsis);
    setFormExcerptDev(book.sampleChapters[0]?.excerptDevanagari ?? '');
    setFormCoverPath(book.coverImage ?? '');
    setFormVariant(book.coverVariant);
    setFormFormats(book.formats);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setStatusMessage(null);
    const payload = {
      title: formTitle,
      titleDevanagari: formTitleDev || formTitle,
      author: formAuthor,
      authorDevanagari: formAuthor,
      category: formCategory,
      priceNpr: Number(formPrice) || 350,
      synopsis: formSynopsis || 'Curated Nepali digital edition.',
      coverImage: formCoverPath || null,
      coverVariant: formVariant,
      formats: formFormats.length > 0 ? formFormats : ['EPUB', 'PDF'],
      sampleChapters: [
        {
          chapterTitle: 'Chapter 1: Opening Excerpt',
          chapterTitleDevanagari: 'अध्याय १: प्रारम्भिक पाठ',
          excerptDevanagari: formExcerptDev || 'यो ग्रन्थालयको डिजिटल नमूना पाठ हो।',
          excerptEnglish: formSynopsis || 'Digital sample excerpt curated in Admin Portal.',
        },
      ],
    };

    const url = editingBookId ? `/api/catalog/${editingBookId}` : '/api/catalog';
    const method = editingBookId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await onRefreshCatalog();
      resetProductForm();
      setStatusMessage(editingBookId ? 'E-book updated on server.' : 'New e-book added to catalog.');
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMessage(err.error ?? 'Failed to save e-book.');
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/catalog/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      if (editingBookId === id) resetProductForm();
      await onRefreshCatalog();
      setStatusMessage('E-book removed from catalog.');
    }
  };

  const handleSaveSettings = async (patch: Partial<StoreSettings>) => {
    if (!adminToken) return;
    setStatusMessage(null);
    const nextPayload = { ...draftSettings, ...patch };
    setDraftSettings(nextPayload);
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(nextPayload),
    });
    const data = (await res.json()) as { settings?: StoreSettings; error?: string };
    if (res.ok && data.settings) {
      onSettingsUpdated(data.settings);
      setStatusMessage('Store configuration saved to server.');
    } else {
      setStatusMessage(data.error ?? 'Could not save settings.');
    }
  };

  if (!adminToken) {
    return (
      <section className="mx-auto max-w-[1160px] px-6 py-14 flex flex-col items-center">
        <div className="w-full flex justify-end text-[11px] tracking-[0.16em] uppercase" style={{ color: 'var(--ink-muted)' }}>
          ADMIN ONLY
        </div>

        <h1
          className="font-display text-3xl sm:text-4xl font-medium tracking-[0.14em] uppercase mt-2"
          style={{ color: 'var(--ink-primary)' }}
        >
          ADMIN PORTAL
        </h1>

        <form
          onSubmit={handleAuthSubmit}
          className="mt-10 w-full max-w-md p-8 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)' }}
        >
          <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.16em]">
            <Lock className="h-4 w-4" />
            <span>
              {authStatus === 'unclaimed'
                ? 'First-Run Admin Setup'
                : 'Admin Passcode Verification'}
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {authStatus === 'unclaimed'
              ? 'No admin passcode is configured yet. Choose an initial passcode (4+ characters) to claim and protect the Granthalaya Admin Portal.'
              : 'Enter the server admin passcode to manage e-books, themes, draft payment controls, and the MIS dashboard.'}
          </p>

          <div>
            <label htmlFor="admin-passcode" className="sr-only">
              Admin Passcode
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              minLength={4}
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder={authStatus === 'unclaimed' ? 'Create admin passcode' : 'Enter admin passcode'}
              className="w-full px-3.5 py-2.5 text-sm border outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          {authError && <p className="text-xs text-red-700">{authError}</p>}

          <button
            type="submit"
            disabled={authSubmitting || authStatus === 'loading'}
            className="w-full py-3 text-xs font-medium uppercase tracking-[0.18em] cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-bg)',
              color: 'var(--accent-ink)',
            }}
          >
            {authSubmitting
              ? 'Verifying...'
              : authStatus === 'unclaimed'
                ? 'Claim Admin Access'
                : 'Unlock Portal'}
          </button>
        </form>
      </section>
    );
  }

  const PORTAL_CARDS: { id: AdminSection | 'dashboard'; label: string; hint: string }[] = [
    { id: 'products', label: 'LIST / EDIT - PRODUCTS', hint: `${books.length} E-Books` },
    {
      id: 'animation',
      label: 'EDIT - ANIMATION AND MUSIC',
      hint: settings.animationEnabled ? 'Motion Active' : 'Motion Off',
    },
    {
      id: 'payments',
      label: 'EDIT - MANAGE PAYMENTS',
      hint: settings.paymentDraftMode ? 'Draft Mode' : 'Active',
    },
    { id: 'theme', label: 'UI COLOR THEME / FONTS', hint: settings.themePreset },
    { id: 'dashboard', label: 'VIEW MIS/DASHBOARD', hint: 'Live Analytics' },
  ];

  return (
    <section
      aria-label="Admin portal"
      className="mx-auto max-w-[1180px] px-6 py-10 flex flex-col items-center"
    >
      <div className="w-full flex items-center justify-between text-[11px] tracking-[0.16em] uppercase" style={{ color: 'var(--ink-muted)' }}>
        <button
          type="button"
          onClick={onLogout}
          className="underline cursor-pointer"
          style={{ color: 'var(--ink-primary)' }}
        >
          Lock Admin Session
        </button>
        <span>ADMIN ONLY</span>
      </div>

      {/* Centered Header matching ADMIN_PORTAL_f8adf875.jpg */}
      <h1
        className="font-display text-3xl sm:text-4xl font-medium tracking-[0.14em] uppercase mt-2 text-center"
        style={{ color: 'var(--ink-primary)' }}
      >
        ADMIN PORTAL
      </h1>

      {/* 5 Vertical #ECECEC Portal Cards matching ADMIN_PORTAL_f8adf875.jpg */}
      <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 w-full">
        {PORTAL_CARDS.map((card) => {
          const isSelected = activeSection === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.id === 'dashboard') {
                  onNavigate('dashboard');
                } else {
                  setActiveSection(card.id);
                }
              }}
              className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <div
                className="w-full aspect-[3/4] flex flex-col items-center justify-center p-5 transition-all duration-150 group-hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  outline: isSelected ? '2px solid var(--ink-primary)' : '1px solid transparent',
                }}
              >
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--ink-muted)' }}>
                  {card.hint}
                </span>
              </div>
              <span
                className="mt-3 text-[11px] font-medium tracking-[0.06em] uppercase leading-snug"
                style={{ color: 'var(--ink-primary)' }}
              >
                {card.label}
              </span>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <p className="mt-6 text-xs font-medium tracking-wide" style={{ color: 'var(--ink-primary)' }}>
          {statusMessage}
        </p>
      )}

      {/* Interactive Workspace for Selected Admin Card */}
      <div
        className="mt-8 w-full p-6 sm:p-8 border"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {activeSection === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
                  Catalog E-Books ({books.length})
                </h2>
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Book</span>
                </button>
              </div>

              <div className="max-h-[420px] overflow-y-auto divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{book.title}</p>
                      <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                        {book.category} · {book.author} · NPR {book.priceNpr}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditBook(book)}
                        className="px-3 py-1 text-xs uppercase tracking-wider cursor-pointer"
                        style={{ backgroundColor: 'var(--bg-surface)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(book.id)}
                        aria-label={`Delete ${book.title}`}
                        className="p-1.5 text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveBook} className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em]">
                {editingBookId ? 'Edit E-Book' : 'Add Nepali E-Book'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="English Title"
                  className="px-3 py-2 text-sm border outline-none"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
                <input
                  type="text"
                  value={formTitleDev}
                  onChange={(e) => setFormTitleDev(e.target.value)}
                  placeholder="नेपाली शीर्षक (Devanagari)"
                  className="px-3 py-2 text-sm border outline-none"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
                <input
                  type="text"
                  required
                  value={formAuthor}
                  onChange={(e) => setFormAuthor(e.target.value)}
                  placeholder="Author"
                  className="px-3 py-2 text-sm border outline-none"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
                <input
                  type="number"
                  required
                  min={50}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="Price (NPR)"
                  className="px-3 py-2 text-sm border outline-none font-mono-tabular"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                  className="px-3 py-2 text-sm border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <option value="literature">Nepali Literature</option>
                  <option value="history">History</option>
                  <option value="poetry">Poetry</option>
                  <option value="philosophy">Philosophy</option>
                </select>
                <select
                  value={formCoverPath}
                  onChange={(e) => setFormCoverPath(e.target.value)}
                  className="px-3 py-2 text-sm border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {GENERATED_COVERS.map((c) => (
                    <option key={c.label} value={c.path}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                {(['EPUB', 'PDF', 'EPUB + PDF', 'AUDIO + TEXT'] as BookFormat[]).map((fmt) => {
                  const active = formFormats.includes(fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() =>
                        setFormFormats((prev) =>
                          prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]
                        )
                      }
                      className="px-3 py-1.5 border cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-bg)' : 'transparent',
                        color: active ? 'var(--accent-ink)' : 'var(--ink-primary)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={formSynopsis}
                onChange={(e) => setFormSynopsis(e.target.value)}
                placeholder="Synopsis"
                className="w-full px-3 py-2 text-sm border outline-none"
                style={{ borderColor: 'var(--border-hairline)' }}
              />
              <textarea
                rows={2}
                value={formExcerptDev}
                onChange={(e) => setFormExcerptDev(e.target.value)}
                placeholder="Sample Devanagari Chapter Excerpt"
                className="w-full px-3 py-2 text-sm border outline-none"
                style={{ borderColor: 'var(--border-hairline)' }}
              />

              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                }}
              >
                {editingBookId ? 'Update Book' : 'Publish Book'}
              </button>
            </form>
          </div>
        )}

        {activeSection === 'animation' && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
              Landing Animation & Ambient Soundscape
            </h2>

            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="text-sm">Floating Cover Motion on Landing Page</span>
              <button
                type="button"
                onClick={() =>
                  void handleSaveSettings({ animationEnabled: !draftSettings.animationEnabled })
                }
                className="px-4 py-1.5 text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: draftSettings.animationEnabled
                    ? 'var(--accent-bg)'
                    : 'var(--bg-surface)',
                  color: draftSettings.animationEnabled
                    ? 'var(--accent-ink)'
                    : 'var(--ink-primary)',
                }}
              >
                {draftSettings.animationEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Float Intensity
              </span>
              <div className="flex gap-3">
                {(['calm', 'editorial', 'kinetic'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => void handleSaveSettings({ floatIntensity: level })}
                    className="px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
                    style={{
                      backgroundColor:
                        draftSettings.floatIntensity === level
                          ? 'var(--accent-bg)'
                          : 'var(--bg-surface)',
                      color:
                        draftSettings.floatIntensity === level
                          ? 'var(--accent-ink)'
                          : 'var(--ink-primary)',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="text-sm">Show Storefront Ambient Audio Control</span>
              <button
                type="button"
                onClick={() =>
                  void handleSaveSettings({
                    ambientAudioEnabled: !draftSettings.ambientAudioEnabled,
                  })
                }
                className="px-4 py-1.5 text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: draftSettings.ambientAudioEnabled
                    ? 'var(--accent-bg)'
                    : 'var(--bg-surface)',
                  color: draftSettings.ambientAudioEnabled
                    ? 'var(--accent-ink)'
                    : 'var(--ink-primary)',
                }}
              >
                {draftSettings.ambientAudioEnabled ? 'Visible' : 'Hidden'}
              </button>
            </div>
          </div>
        )}

        {activeSection === 'payments' && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
              Manage Payments (Draft Configuration)
            </h2>

            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="text-sm">Draft Checkout Mode (Skip Gateways)</span>
              <button
                type="button"
                onClick={() =>
                  void handleSaveSettings({ paymentDraftMode: !draftSettings.paymentDraftMode })
                }
                className="px-4 py-1.5 text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: draftSettings.paymentDraftMode
                    ? 'var(--accent-bg)'
                    : 'var(--bg-surface)',
                  color: draftSettings.paymentDraftMode
                    ? 'var(--accent-ink)'
                    : 'var(--ink-primary)',
                }}
              >
                {draftSettings.paymentDraftMode ? 'Draft Mode On' : 'Draft Mode Off'}
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="draft-notice-input"
                className="block text-xs uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Order Storefront Notice
              </label>
              <input
                id="draft-notice-input"
                type="text"
                value={draftSettings.paymentDraftNotice}
                onChange={(e) =>
                  setDraftSettings((prev) => ({ ...prev, paymentDraftNotice: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm border outline-none"
                style={{ borderColor: 'var(--border-hairline)' }}
              />
              <button
                type="button"
                onClick={() =>
                  void handleSaveSettings({
                    paymentDraftNotice: draftSettings.paymentDraftNotice,
                  })
                }
                className="px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                }}
              >
                Save Payment Notice
              </button>
            </div>
          </div>
        )}

        {activeSection === 'theme' && (
          <div className="space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
              UI Color Theme & Typography Presets
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  { id: 'monaco-chalk', name: 'Gallery Chalk', desc: 'Pure white + #ECECEC tiles' },
                  { id: 'kathmandu-paper', name: 'Kathmandu Lokta', desc: 'Warm archival lokta tone' },
                  { id: 'obsidian-archive', name: 'Obsidian Archive', desc: 'Dark gallery slate' },
                ] as { id: ThemePresetId; name: string; desc: string }[]
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void handleSaveSettings({ themePreset: preset.id })}
                  className="p-4 text-left border cursor-pointer"
                  style={{
                    backgroundColor:
                      draftSettings.themePreset === preset.id
                        ? 'var(--bg-surface)'
                        : 'var(--bg-canvas)',
                    borderColor:
                      draftSettings.themePreset === preset.id
                        ? 'var(--ink-primary)'
                        : 'var(--border-hairline)',
                  }}
                >
                  <p className="text-sm font-semibold">{preset.name}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  { id: 'archivo-jakarta', name: 'Archivo + Plus Jakarta', desc: 'Clean architectural sans' },
                  { id: 'syne-manrope', name: 'Syne + Manrope', desc: 'Wide editorial grotesque' },
                  { id: 'playfair-lora', name: 'Playfair + Lora', desc: 'Classic literary serif' },
                ] as { id: FontPairingId; name: string; desc: string }[]
              ).map((fp) => (
                <button
                  key={fp.id}
                  type="button"
                  onClick={() => void handleSaveSettings({ fontPairing: fp.id })}
                  className="p-4 text-left border cursor-pointer"
                  style={{
                    backgroundColor:
                      draftSettings.fontPairing === fp.id
                        ? 'var(--bg-surface)'
                        : 'var(--bg-canvas)',
                    borderColor:
                      draftSettings.fontPairing === fp.id
                        ? 'var(--ink-primary)'
                        : 'var(--border-hairline)',
                  }}
                >
                  <p className="text-sm font-semibold">{fp.name}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
                    {fp.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
