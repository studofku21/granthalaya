import { useState } from 'react';
import type { Book } from '../types.ts';

interface BookCoverArtProps {
  book: Pick<Book, 'title' | 'titleDevanagari' | 'author' | 'category' | 'coverImage' | 'coverVariant'>;
  className?: string;
}

const VARIANT_STYLES: Record<
  Book['coverVariant'],
  { bg: string; ink: string; accent: string; border: string }
> = {
  lokta: {
    bg: '#EDE8DD',
    ink: '#1C1A17',
    accent: '#8B7355',
    border: '#D5CEC0',
  },
  slate: {
    bg: '#2A3038',
    ink: '#F2F3F5',
    accent: '#A1ACB8',
    border: '#434C57',
  },
  vermilion: {
    bg: '#F4F1EC',
    ink: '#181615',
    accent: '#B8332A',
    border: '#DDD6CA',
  },
  monolith: {
    bg: '#D9D9D6',
    ink: '#141414',
    accent: '#595954',
    border: '#C2C2BD',
  },
  archival: {
    bg: '#E8E4DA',
    ink: '#221E1A',
    accent: '#6E5A47',
    border: '#CFC9BC',
  },
  charcoal: {
    bg: '#1E1F22',
    ink: '#ECECEF',
    accent: '#8A8C94',
    border: '#35373C',
  },
};

export function BookCoverArt({ book, className = '' }: BookCoverArtProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = VARIANT_STYLES[book.coverVariant] ?? VARIANT_STYLES.lokta;

  if (book.coverImage && !imgFailed) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.12)] ${className}`}
        style={{ backgroundColor: style.bg }}
      >
        <img
          src={book.coverImage}
          alt={`${book.title} cover artwork`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden p-4 flex flex-col justify-between shadow-[0_12px_28px_rgba(0,0,0,0.1)] select-none ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.ink,
        border: `1px solid ${style.border}`,
      }}
    >
      {/* Subtle archival spine rule */}
      <div
        className="absolute inset-y-0 left-2.5 w-px opacity-30"
        style={{ backgroundColor: style.accent }}
        aria-hidden="true"
      />

      <div className="pl-2 flex items-center justify-between text-[9px] tracking-[0.18em] uppercase font-mono-tabular opacity-75">
        <span>{book.category}</span>
        <span>GRN</span>
      </div>

      <div className="pl-2 my-auto space-y-2">
        {/* Minimalist geometric motif */}
        <svg
          viewBox="0 0 64 24"
          className="w-10 h-4 opacity-70"
          fill="none"
          aria-hidden="true"
        >
          <line x1="0" y1="12" x2="64" y2="12" stroke={style.accent} strokeWidth="1" />
          <circle cx="32" cy="12" r="5" stroke={style.ink} strokeWidth="1" />
        </svg>
        <p className="text-sm leading-snug font-semibold tracking-tight line-clamp-2">
          {book.titleDevanagari}
        </p>
        <p className="text-[11px] leading-snug font-medium opacity-80 line-clamp-2">
          {book.title}
        </p>
      </div>

      <div className="pl-2 pt-2 border-t" style={{ borderColor: style.border }}>
        <p className="text-[10px] tracking-wide uppercase truncate opacity-75">{book.author}</p>
      </div>
    </div>
  );
}
