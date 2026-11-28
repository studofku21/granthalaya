import type { CSSProperties } from 'react';
import type { Book, StoreSettings, ViewRoute } from '../types.ts';
import { BookCoverArt } from './BookCoverArt.tsx';

interface LandingViewProps {
  books: Book[];
  settings: StoreSettings;
  onSelectBook: (book: Book) => void;
  onNavigate: (view: ViewRoute) => void;
}

const ORBIT_SLOTS: {
  desktopClass: string;
  tilt: string;
  duration: string;
  floatY: string;
}[] = [
  {
    desktopClass: 'top-[4%] left-[2%] sm:left-[4%] w-28 sm:w-36 lg:w-44',
    tilt: '-11deg',
    duration: '6.2s',
    floatY: '-12px',
  },
  {
    desktopClass: 'top-[2%] left-[22%] sm:left-[24%] w-24 sm:w-32 lg:w-40',
    tilt: '10deg',
    duration: '7.1s',
    floatY: '-9px',
  },
  {
    desktopClass: 'top-[3%] right-[22%] sm:right-[24%] w-24 sm:w-32 lg:w-40',
    tilt: '-9deg',
    duration: '6.8s',
    floatY: '-11px',
  },
  {
    desktopClass: 'top-[4%] right-[2%] sm:right-[4%] w-28 sm:w-36 lg:w-44',
    tilt: '12deg',
    duration: '7.5s',
    floatY: '-10px',
  },
  {
    desktopClass: 'bottom-[6%] left-[2%] sm:left-[5%] w-28 sm:w-36 lg:w-44',
    tilt: '9deg',
    duration: '6.5s',
    floatY: '-12px',
  },
  {
    desktopClass: 'bottom-[4%] left-[24%] sm:left-[26%] w-24 sm:w-32 lg:w-40',
    tilt: '-8deg',
    duration: '7.4s',
    floatY: '-8px',
  },
  {
    desktopClass: 'bottom-[4%] right-[24%] sm:right-[26%] w-24 sm:w-32 lg:w-40',
    tilt: '11deg',
    duration: '6.9s',
    floatY: '-10px',
  },
  {
    desktopClass: 'bottom-[6%] right-[2%] sm:right-[5%] w-28 sm:w-36 lg:w-44',
    tilt: '-10deg',
    duration: '7.2s',
    floatY: '-11px',
  },
];

export function LandingView({ books, settings, onSelectBook, onNavigate }: LandingViewProps) {
  const featured = books.filter((b) => b.featuredOnLanding || b.coverImage).slice(0, 8);
  const showcaseBooks = featured.length >= 6 ? featured : books.slice(0, 8);

  const floatMultiplier =
    settings.floatIntensity === 'calm' ? 0.55 : settings.floatIntensity === 'kinetic' ? 1.55 : 1;

  return (
    <section
      aria-label="Granthalaya editorial showcase"
      className="relative min-h-[calc(100vh-73px)] w-full overflow-hidden flex flex-col items-center justify-center px-6 py-24"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Floating perimeter book covers matching the sculptural lookbook composition */}
      <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px]">
        {showcaseBooks.map((book, idx) => {
          const slot = ORBIT_SLOTS[idx % ORBIT_SLOTS.length];
          const numericFloat = parseFloat(slot.floatY) * floatMultiplier;
          const style: CSSProperties & Record<string, string> = {
            '--tilt': slot.tilt,
            '--float-duration': slot.duration,
            '--float-y': `${numericFloat}px`,
            transform: `rotate(${slot.tilt})`,
          };

          // Hide 2 middle slots on very narrow mobile screens so center wordmark breathes cleanly
          const mobileHide = idx === 1 || idx === 2 || idx === 5 || idx === 6 ? 'hidden md:block' : '';

          return (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book)}
              style={style}
              aria-label={`Preview ${book.title}`}
              className={`pointer-events-auto group absolute ${slot.desktopClass} ${mobileHide} ${
                settings.animationEnabled ? 'landing-float' : ''
              } cursor-pointer transition-transform duration-200 hover:scale-105 hover:z-20 focus-visible:outline-2 focus-visible:outline-offset-4`}
            >
              <BookCoverArt book={book} />
              <span
                className="mt-2 block text-center text-[10px] tracking-[0.16em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-150 truncate"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {book.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Centered Sculpted Metallic Wordmark + Primary Entry CTA */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl px-4">
        <h1 className="chrome-wordmark text-[clamp(2.6rem,7.2vw,6.2rem)] leading-none tracking-[0.09em] uppercase">
          GRANTHALAYA
        </h1>

        <p
          className="mt-5 text-sm sm:text-base tracking-wide max-w-md"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Nepali literary, historical, poetic, and philosophical digital editions.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-7 py-3 text-xs font-medium tracking-[0.22em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-bg)',
              color: 'var(--accent-ink)',
            }}
          >
            Enter Library
          </button>
          <button
            type="button"
            onClick={() => onNavigate('literature')}
            className="px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-primary)',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            Browse Literature
          </button>
        </div>
      </div>
    </section>
  );
}
