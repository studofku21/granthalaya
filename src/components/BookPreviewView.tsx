import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Book, BookFormat, BookReview, EditionOption } from '../types.ts';
import { BookCoverArt } from './BookCoverArt.tsx';

interface BookPreviewViewProps {
  book: Book;
  onBack: () => void;
  onAddToCart: (book: Book, format: BookFormat, edition: EditionOption, quantity: number) => void;
  onDirectDraftOrder: (book: Book, format: BookFormat, edition: EditionOption, quantity: number) => void;
}

export function BookPreviewView({
  book,
  onBack,
  onAddToCart,
  onDirectDraftOrder,
}: BookPreviewViewProps) {
  // Slide 0 = Overview & Cover, Slide 1 = Sample Chapter Excerpt Reader, Slide 2 = Table of Contents & Reviews
  const [slideIndex, setSlideIndex] = useState(1);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [selectedEdition, setSelectedEdition] = useState<EditionOption>(book.editions[0]);
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(book.formats[0] ?? 'EPUB');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviews, setReviews] = useState<BookReview[]>([]);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedEdition(book.editions[0]);
    setSelectedFormat(book.formats[0] ?? 'EPUB');
    setChapterIndex(0);
    setQuantity(1);
    setSlideIndex(1);

    let cancelled = false;
    fetch(`/api/reviews?bookId=${encodeURIComponent(book.id)}`)
      .then((res) => res.json())
      .then((data: { reviews?: BookReview[] }) => {
        if (!cancelled && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {
        // Ignore transient fetch errors
      });
    return () => {
      cancelled = true;
    };
  }, [book]);

  const activeChapter = book.sampleChapters[chapterIndex] ?? book.sampleChapters[0];

  const handleCycleSlide = (dir: -1 | 1) => {
    setSlideIndex((prev) => (prev + dir + 3) % 3);
  };

  const handleAdd = () => {
    onAddToCart(book, selectedFormat, selectedEdition, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewMessage.trim()) return;
    setReviewSubmitting(true);
    setReviewNotice(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          reviewerName: reviewerName.trim(),
          message: reviewMessage.trim(),
          rating: 5,
        }),
      });
      const data = (await res.json()) as { review?: BookReview; error?: string };
      if (!res.ok || !data.review) {
        setReviewNotice(data.error ?? 'Could not save review.');
      } else {
        setReviews((prev) => [data.review!, ...prev]);
        setReviewerName('');
        setReviewMessage('');
        setReviewNotice('Review added to Granthalaya archive.');
      }
    } catch {
      setReviewNotice('Network error while submitting review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const slideLabels = ['Cover & Synopsis', 'Sample Chapter Excerpt', 'Contents & Reviews'];

  return (
    <section
      aria-label={`Preview ${book.title}`}
      className="mx-auto max-w-[920px] px-6 py-10 flex flex-col items-center"
    >
      <div className="w-full flex items-center justify-between mb-5 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 uppercase tracking-[0.14em] cursor-pointer hover:underline"
          style={{ color: 'var(--ink-primary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {book.category}</span>
        </button>
        <span className="font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
          {book.year} · {book.pages} Pages
        </span>
      </div>

      {/* Header matching PRODUCT_PREVIEW_53a9dcdd.jpg */}
      <h1
        className="font-display text-2xl sm:text-4xl font-medium tracking-[0.12em] uppercase text-center"
        style={{ color: 'var(--ink-primary)' }}
      >
        FORMAT / EDITION SELECTION
      </h1>

      {/* Centered #ECECEC architectural container */}
      <div
        className="mt-7 w-full p-5 sm:p-7"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Dark Charcoal Preview Carousel Box */}
        <div
          className="relative w-full min-h-[380px] sm:min-h-[420px] flex flex-col justify-between p-6 sm:p-10 text-white"
          style={{ backgroundColor: 'var(--bg-preview)' }}
        >
          {/* Top Preview Indicator */}
          <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-neutral-300">
            <span>PREVIEW · {slideLabels[slideIndex]}</span>
            <span className="font-mono-tabular text-neutral-400">
              {selectedEdition.label}
            </span>
          </div>

          {/* Left / Right Carousel Arrows */}
          <button
            type="button"
            onClick={() => handleCycleSlide(-1)}
            aria-label="Previous preview slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-pink-200 hover:text-white cursor-pointer transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => handleCycleSlide(1)}
            aria-label="Next preview slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-pink-200 hover:text-white cursor-pointer transition-colors"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Slide Body */}
          <div className="my-auto px-6 sm:px-10 py-4">
            {slideIndex === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-6 items-center">
                <div className="mx-auto w-36 sm:w-44">
                  <BookCoverArt book={book} />
                </div>
                <div className="space-y-3 text-left">
                  <p className="text-xs uppercase tracking-[0.16em] text-neutral-400">
                    {book.category} · {book.language}
                  </p>
                  <h2 className="text-2xl font-semibold text-white">
                    {book.title}
                  </h2>
                  <p className="text-sm text-neutral-300">
                    {book.titleDevanagari} — {book.author} ({book.authorDevanagari})
                  </p>
                  <p className="text-sm leading-relaxed text-neutral-300">
                    {book.synopsis}
                  </p>
                </div>
              </div>
            )}

            {slideIndex === 1 && activeChapter && (
              <div className="mx-auto max-w-2xl">
                <div
                  className="p-5 sm:p-6 shadow-md transition-colors duration-200"
                  style={{
                    backgroundColor: selectedEdition.paperHex,
                    color: selectedEdition.inkHex,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-black/10 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide uppercase">
                      <BookOpen className="h-3.5 w-3.5" />
                      {activeChapter.chapterTitle}
                    </span>
                    <span className="opacity-70">{activeChapter.chapterTitleDevanagari}</span>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed font-medium whitespace-pre-line">
                    {activeChapter.excerptDevanagari}
                  </p>

                  <p className="mt-4 pt-3 border-t border-black/10 text-xs sm:text-sm leading-relaxed opacity-80">
                    {activeChapter.excerptEnglish}
                  </p>

                  {book.sampleChapters.length > 1 && (
                    <div className="mt-4 flex items-center justify-between text-xs pt-2">
                      <span>
                        Excerpt {chapterIndex + 1} of {book.sampleChapters.length}
                      </span>
                      <div className="flex gap-2">
                        {book.sampleChapters.map((ch, idx) => (
                          <button
                            key={ch.chapterTitle}
                            type="button"
                            onClick={() => setChapterIndex(idx)}
                            className="px-2.5 py-1 border border-black/20 cursor-pointer"
                            style={{
                              backgroundColor:
                                idx === chapterIndex ? selectedEdition.inkHex : 'transparent',
                              color:
                                idx === chapterIndex ? selectedEdition.paperHex : selectedEdition.inkHex,
                            }}
                          >
                            Ch. {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {slideIndex === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                <div>
                  <h3 className="text-xs uppercase tracking-[0.18em] text-neutral-400 mb-3">
                    Table of Contents
                  </h3>
                  <ul className="space-y-2 text-sm text-neutral-200">
                    {book.tableOfContents.map((line) => (
                      <li key={line} className="border-b border-white/10 pb-1.5">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-[0.18em] text-neutral-400 mb-3">
                    Reader Reviews ({reviews.length})
                  </h3>
                  <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1">
                    {reviews.length === 0 ? (
                      <p className="text-xs text-neutral-400">
                        Be the first reader to leave a note for this edition.
                      </p>
                    ) : (
                      reviews.map((r) => (
                        <div key={r.id} className="bg-white/5 p-2.5 text-xs">
                          <p className="font-medium text-white">{r.reviewerName}</p>
                          <p className="text-neutral-300 mt-0.5">{r.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSubmitReview} className="mt-3 space-y-2">
                    <input
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-400 outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={reviewMessage}
                        onChange={(e) => setReviewMessage(e.target.value)}
                        placeholder="Add a brief reader review..."
                        className="flex-1 bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-400 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="bg-white text-black px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                    {reviewNotice && <p className="text-[11px] text-neutral-300">{reviewNotice}</p>}
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* 3 Pagination Dots matching PRODUCT_PREVIEW_53a9dcdd.jpg */}
          <div className="flex items-center justify-center gap-2.5 pt-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`View ${slideLabels[idx]}`}
                className={`h-2.5 w-2.5 rounded-full transition-opacity cursor-pointer ${
                  slideIndex === idx ? 'bg-pink-200 opacity-100' : 'bg-pink-200/40 hover:opacity-75'
                }`}
              />
            ))}
          </div>
        </div>

        {/* EDITION SWATCHES (replacing COLORS) & FORMATS (replacing SIZES) */}
        <div className="pt-6 pb-2 flex flex-col items-center text-center">
          <span
            className="text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: 'var(--ink-primary)' }}
          >
            EDITION THEME — {selectedEdition.label}
          </span>

          <div className="mt-3 flex items-center justify-center gap-4">
            {book.editions.map((ed) => {
              const active = selectedEdition.id === ed.id;
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => setSelectedEdition(ed)}
                  title={ed.label}
                  aria-label={`Select ${ed.label} edition`}
                  className="h-8 w-8 cursor-pointer transition-transform duration-150"
                  style={{
                    backgroundColor: ed.swatchHex,
                    outline: active ? '2px solid var(--ink-primary)' : '1px solid rgba(0,0,0,0.12)',
                    outlineOffset: active ? '3px' : '0px',
                    transform: active ? 'scale(1.06)' : 'scale(1)',
                  }}
                />
              );
            })}
          </div>

          <span
            className="mt-6 text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: 'var(--ink-primary)' }}
          >
            FORMAT
          </span>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
            {book.formats.map((fmt) => {
              const active = selectedFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSelectedFormat(fmt)}
                  className="px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                  style={{
                    backgroundColor: active ? 'var(--accent-bg)' : 'transparent',
                    color: active ? 'var(--accent-ink)' : 'var(--ink-primary)',
                    border: active ? '1px solid var(--accent-bg)' : '1px solid var(--border-hairline)',
                  }}
                >
                  {fmt}
                </button>
              );
            })}
          </div>

          {/* Contiguous Purchase Module */}
          <div
            className="mt-7 w-full pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="text-left">
              <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {book.title} · {book.titleDevanagari}
              </p>
              <p className="font-mono-tabular text-sm mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                NPR {(book.priceNpr * quantity).toFixed(1)} ({selectedFormat})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center border"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-canvas)' }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-10 w-10 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-tabular w-8 text-center text-xs font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label="Increase quantity"
                  className="h-10 w-10 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] border whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--ink-primary)',
                  borderColor: 'var(--ink-primary)',
                }}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <span>Add to Cart</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onDirectDraftOrder(book, selectedFormat, selectedEdition, quantity)}
                className="px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                }}
              >
                Draft Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
