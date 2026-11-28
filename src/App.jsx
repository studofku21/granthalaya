import { useCallback, useEffect, useState } from 'react';
import { AdminPortalView } from './components/AdminPortalView.jsx';
import { BookPreviewView } from './components/BookPreviewView.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { CategoryCatalogView } from './components/CategoryCatalogView.jsx';
import { HomeGridView } from './components/HomeGridView.jsx';
import { LandingView } from './components/LandingView.jsx';
import { MisDashboardView } from './components/MisDashboardView.jsx';
import { OrderStorefrontView } from './components/OrderStorefrontView.jsx';
import { TopBar } from './components/TopBar.jsx';
import { INITIAL_SETTINGS, SEED_BOOKS } from './data/seedData.js';
import { ambientAudio } from './utils/ambientAudio.js';

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [books, setBooks] = useState(SEED_BOOKS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [selectedBook, setSelectedBook] = useState(SEED_BOOKS[0] ?? null);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [adminToken, setAdminToken] = useState(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lastCategory, setLastCategory] = useState('literature');

  const fetchCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.books)) {
        setBooks(data.books);
      }
    } catch {
      // Keep fallback seeded catalog if server is restarting
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // Keep default settings
    }
  }, []);

  useEffect(() => {
    void fetchCatalog();
    void fetchSettings();
    return () => {
      ambientAudio.stop();
    };
  }, [fetchCatalog, fetchSettings]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.themePreset);
    document.documentElement.setAttribute('data-fonts', settings.fontPairing);
    if (settings.themePreset === 'obsidian-archive') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    if (!settings.ambientAudioEnabled && audioPlaying) {
      ambientAudio.stop();
      setAudioPlaying(false);
    } else if (audioPlaying) {
      ambientAudio.setVolume(settings.ambientVolume);
    }
  }, [settings, audioPlaying]);

  const handleNavigate = (view) => {
    if (
      view === 'literature' ||
      view === 'history' ||
      view === 'poetry' ||
      view === 'philosophy'
    ) {
      setLastCategory(view);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBook = (book) => {
    setSelectedBook(book);
    setLastCategory(book.category);
    setCurrentView('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const upsertCartItem = (book, format, edition, quantity) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.bookId === book.id &&
          item.format === format &&
          item.editionId === edition.id
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: Math.min(25, next[existingIdx].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          bookId: book.id,
          title: book.title,
          titleDevanagari: book.titleDevanagari,
          author: book.author,
          coverImage: book.coverImage,
          coverVariant: book.coverVariant,
          format,
          editionId: edition.id,
          editionLabel: edition.label,
          unitPriceNpr: book.priceNpr,
          quantity,
        },
      ];
    });
  };

  const handleAddToCart = (book, format, edition, quantity) => {
    upsertCartItem(book, format, edition, quantity);
  };

  const handleDirectDraftOrder = (book, format, edition, quantity) => {
    upsertCartItem(book, format, edition, quantity);
    setCurrentView('order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCartQty = (index, delta) => {
    setCartItems((prev) => {
      const next = [...prev];
      const item = next[index];
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...item, quantity: Math.min(25, newQty) };
      }
      return next;
    });
  };

  const handleRemoveCartItem = (index) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleOrderCreated = () => {
    setCartItems([]);
    void fetchCatalog();
  };

  const handleToggleAudio = () => {
    if (audioPlaying) {
      ambientAudio.stop();
      setAudioPlaying(false);
    } else {
      ambientAudio.start(settings.ambientVolume);
      setAudioPlaying(true);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-primary)' }}
    >
      <TopBar
        currentView={currentView}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        ambientAudioEnabled={settings.ambientAudioEnabled}
        audioPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        isAdminAuthed={Boolean(adminToken)}
      />

      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingView
            books={books}
            settings={settings}
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'home' && (
          <HomeGridView
            books={books}
            onNavigate={handleNavigate}
            onSelectBook={handleSelectBook}
          />
        )}

        {(currentView === 'literature' ||
          currentView === 'history' ||
          currentView === 'poetry' ||
          currentView === 'philosophy') && (
          <CategoryCatalogView
            category={currentView}
            books={books}
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'preview' && selectedBook && (
          <BookPreviewView
            book={books.find((b) => b.id === selectedBook.id) ?? selectedBook}
            onBack={() => handleNavigate(lastCategory)}
            onAddToCart={handleAddToCart}
            onDirectDraftOrder={handleDirectDraftOrder}
          />
        )}

        {currentView === 'order' && (
          <OrderStorefrontView
            items={cartItems}
            settings={settings}
            onOrderCreated={handleOrderCreated}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'admin' && (
          <AdminPortalView
            books={books}
            settings={settings}
            adminToken={adminToken}
            onAuthSuccess={(token) => setAdminToken(token)}
            onLogout={() => void handleAdminLogout()}
            onRefreshCatalog={fetchCatalog}
            onSettingsUpdated={(next) => setSettings(next)}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'dashboard' && (
          <MisDashboardView adminToken={adminToken} onNavigate={handleNavigate} />
        )}
      </main>

      {currentView !== 'landing' && (
        <footer
          className="mt-16 border-t py-10 px-6"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="mx-auto max-w-[1160px] flex flex-col items-center gap-4 text-center">
            <button
              type="button"
              onClick={() => handleNavigate('landing')}
              className="font-display text-3xl sm:text-5xl tracking-[0.16em] uppercase opacity-20 hover:opacity-45 transition-opacity cursor-pointer"
              style={{ color: 'var(--ink-primary)' }}
            >
              GRANTHALAYA
            </button>
            <div
              className="flex flex-wrap items-center justify-center gap-4 text-xs"
              style={{ color: 'var(--ink-muted)' }}
            >
              <span>Nepali Digital Library</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="hover:underline cursor-pointer"
              >
                Categories
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleNavigate('order')}
                className="hover:underline cursor-pointer"
              >
                Draft Order
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className="hover:underline cursor-pointer"
              >
                Admin Portal
              </button>
            </div>
          </div>
        </footer>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToOrder={() => {
          setIsCartOpen(false);
          handleNavigate('order');
        }}
      />
    </div>
  );
}
