import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Book, CategoryId, ViewRoute } from '../types.ts';
import { BookCoverArt } from './BookCoverArt.tsx';

interface HomeGridViewProps {
  books: Book[];
  onNavigate: (view: ViewRoute) => void;
  onSelectBook: (book: Book) => void;
}

const CATEGORY_TILES: {
  id: CategoryId;
  label: string;
  nepaliLabel: string;
  subtitle: string;
}[] = [
  {
    id: 'literature',
    label: 'NEPALI LITERATURE',
    nepaliLabel: 'नेपाली साहित्य',
    subtitle: 'Modern classics, novels & prose',
  },
  {
    id: 'history',
    label: 'HISTORY',
    nepaliLabel: 'इतिहास',
    subtitle: 'Epigraphs, chronicles & architecture',
  },
  {
    id: 'poetry',
    label: 'POETRY',
    nepaliLabel: 'कविता',
    subtitle: 'Folk-meter epics & modern verse',
  },
  {
    id: 'philosophy',
    label: 'PHILOSOPHY',
    nepaliLabel: 'दर्शन',
    subtitle: 'Himalayan thought & contemplation',
  },
];

export function HomeGridView({ books, onNavigate, onSelectBook }: HomeGridViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.titleDevanagari.includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.authorDevanagari.includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }, [books, searchQuery]);

  return (
    <section
      aria-label="Home categories"
      className="mx-auto max-w-[1160px] px-6 py-14 flex flex-col items-center"
    >
      <h1
        className="font-display text-3xl sm:text-4xl font-medium tracking-[0.18em] uppercase text-center"
        style={{ color: 'var(--ink-primary)' }}
      >
        HOME
      </h1>

      {/* Clean minimalist library search */}
      <div className="mt-7 w-full max-w-md">
        <label htmlFor="home-book-search" className="sr-only">
          Search e-books by title or author
        </label>
        <div
          className="flex items-center gap-3 px-4 py-2.5 border"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          <input
            id="home-book-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Nepali titles, authors, Devanagari..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400"
            style={{ color: 'var(--ink-primary)' }}
          />
        </div>
      </div>

      {searchQuery.trim().length > 0 ? (
        <div className="mt-10 w-full max-w-4xl">
          <div className="flex items-center justify-between mb-6 text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--ink-muted)' }}>
            <span>Search Results ({searchResults.length})</span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="underline cursor-pointer"
              style={{ color: 'var(--ink-primary)' }}
            >
              Clear Search
            </button>
          </div>
          {searchResults.length === 0 ? (
            <div
              className="p-12 text-center border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                No Nepali e-books matched &ldquo;{searchQuery}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
              {searchResults.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="group text-left cursor-pointer"
                >
                  <div
                    className="p-7 flex items-center justify-center transition-colors duration-150"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div className="w-40">
                      <BookCoverArt book={book} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--ink-primary)' }}>
                        {book.title}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                        {book.author}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs shrink-0" style={{ color: 'var(--ink-primary)' }}>
                      NPR {book.priceNpr}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 2x2 Architectural Category Grid matching HOME_55dd3d28.jpg */
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-x-14 gap-y-12 w-full max-w-[740px]">
          {CATEGORY_TILES.map((cat) => {
            const catBooks = books.filter((b) => b.category === cat.id);
            const flagship = catBooks.find((b) => b.coverImage) ?? catBooks[0];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(cat.id)}
                className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <div
                  className="w-full aspect-square flex items-center justify-center p-10 transition-all duration-200 group-hover:-translate-y-0.5"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  {flagship ? (
                    <div className="w-40 sm:w-44 transition-transform duration-200 group-hover:scale-[1.03]">
                      <BookCoverArt book={flagship} />
                    </div>
                  ) : null}
                </div>

                <span
                  className="mt-4 text-sm font-medium tracking-[0.16em] uppercase"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {cat.label}
                </span>
                <span className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {cat.nepaliLabel} · {catBooks.length} Editions
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
