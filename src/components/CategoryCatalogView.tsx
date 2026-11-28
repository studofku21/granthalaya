import { ArrowLeft, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Book, CategoryId, ViewRoute } from '../types.ts';
import { BookCoverArt } from './BookCoverArt.tsx';

interface CategoryCatalogViewProps {
  category: CategoryId;
  books: Book[];
  onSelectBook: (book: Book) => void;
  onNavigate: (view: ViewRoute) => void;
}

const CATEGORY_TITLES: Record<CategoryId, { display: string; nepali: string; description: string }> = {
  literature: {
    display: 'LITERATURE',
    nepali: 'नेपाली साहित्य',
    description: 'Landmark novels, regional chronicles, and contemporary Nepali fiction.',
  },
  history: {
    display: 'HISTORY',
    nepali: 'इतिहास',
    description: 'Valley inscriptions, architectural monographs, and trans-Himalayan archives.',
  },
  poetry: {
    display: 'POETRY',
    nepali: 'कविता',
    description: 'Jhyaure folk-meter epics, modernist verse, and lyrical anthologies.',
  },
  philosophy: {
    display: 'PHILOSOPHY',
    nepali: 'दर्शन',
    description: 'Contemplative Himalayan treatises, Buddhist thought, and civic humanism.',
  },
};

export function CategoryCatalogView({
  category,
  books,
  onSelectBook,
  onNavigate,
}: CategoryCatalogViewProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const meta = CATEGORY_TITLES[category];

  const categoryBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = books.filter((b) => {
      if (b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.titleDevanagari.includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.authorDevanagari.includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceNpr - b.priceNpr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceNpr - a.priceNpr);
    }
    return list;
  }, [books, category, search, sortBy]);

  return (
    <section
      aria-label={`${meta.display} catalog`}
      className="mx-auto max-w-[1160px] px-6 py-12"
    >
      {/* Top breadcrumb + return */}
      <div className="flex items-center justify-between mb-6 text-xs" style={{ color: 'var(--ink-muted)' }}>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 uppercase tracking-[0.14em] hover:underline cursor-pointer"
          style={{ color: 'var(--ink-primary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home Categories</span>
        </button>
        <span>
          {meta.nepali} · {categoryBooks.length} Titles
        </span>
      </div>

      {/* Wide stretched architectural header inspired by UPPER / LOWER / SHOES / ACS screenshots */}
      <div className="text-center mb-10">
        <h1
          className="architectural-header text-3xl sm:text-5xl md:text-6xl leading-tight"
          style={{ color: 'var(--ink-primary)' }}
        >
          {meta.display}
        </h1>
        <p className="mt-3 text-sm max-w-xl mx-auto" style={{ color: 'var(--ink-secondary)' }}>
          {meta.description}
        </p>
      </div>

      {/* Filter & Sort toolbar */}
      <div
        className="mb-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5 flex-1 max-w-sm">
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Filter ${meta.display.toLowerCase()} titles...`}
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--ink-primary)' }}
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="uppercase tracking-wider mr-1" style={{ color: 'var(--ink-muted)' }}>
            Sort:
          </span>
          {(
            [
              { id: 'featured', label: 'Curated' },
              { id: 'price-asc', label: 'Price Low' },
              { id: 'price-desc', label: 'Price High' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id)}
              className="px-3 py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
              style={{
                backgroundColor: sortBy === opt.id ? 'var(--accent-bg)' : 'var(--bg-surface)',
                color: sortBy === opt.id ? 'var(--accent-ink)' : 'var(--ink-primary)',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tall vertical #ECECEC product cards matching reference screenshots */}
      {categoryBooks.length === 0 ? (
        <div
          className="p-14 text-center"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            No e-books found in this selection.
          </p>
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-4 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-bg)',
                color: 'var(--accent-ink)',
              }}
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {categoryBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book)}
              className="group flex flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <div
                className="w-full aspect-[3/5] flex items-center justify-center p-6 sm:p-8 transition-transform duration-200 group-hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="w-full max-w-[170px]">
                  <BookCoverArt book={book} />
                </div>
              </div>

              <div className="mt-3 space-y-1">
                <p
                  className="text-sm font-semibold leading-snug truncate"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {book.title}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                  {book.titleDevanagari} · {book.author}
                </p>
                <p
                  className="font-mono-tabular text-xs font-medium pt-0.5"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  NPR {book.priceNpr.toFixed(1)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
