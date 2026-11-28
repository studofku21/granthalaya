import { Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types.ts';
import { BookCoverArt } from './BookCoverArt.tsx';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToOrder: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToOrder,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceNpr * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--ink-primary)',
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[0.2em] uppercase">
              CART ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="h-10 w-10 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {items.length === 0 ? (
            <div
              className="p-10 text-center"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                Your reading bag is empty.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-5 py-2.5 text-xs uppercase tracking-[0.16em] cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                }}
              >
                Explore Library
              </button>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`${item.bookId}-${item.format}-${item.editionId}`}
                className="flex gap-4 pb-5 border-b"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="w-16 shrink-0">
                  <BookCoverArt
                    book={{
                      title: item.title,
                      titleDevanagari: item.titleDevanagari,
                      author: item.author,
                      category: 'literature',
                      coverImage: item.coverImage,
                      coverVariant: item.coverVariant,
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold truncate">{item.title}</p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {item.format} · {item.editionLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div
                      className="flex items-center border"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        aria-label="Decrease item quantity"
                        className="h-7 w-7 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-tabular w-7 text-center text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        aria-label="Increase item quantity"
                        className="h-7 w-7 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="font-mono-tabular text-xs font-semibold">
                      NPR {(item.unitPriceNpr * item.quantity).toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div
            className="p-6 border-t space-y-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-[0.14em]" style={{ color: 'var(--ink-muted)' }}>
                Subtotal
              </span>
              <span className="font-mono-tabular font-semibold">NPR {subtotal.toFixed(1)}</span>
            </div>

            <button
              type="button"
              onClick={onProceedToOrder}
              className="w-full py-3.5 text-xs font-medium uppercase tracking-[0.2em] cursor-pointer transition-transform duration-150 active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--accent-bg)',
                color: 'var(--accent-ink)',
              }}
            >
              Order Storefront (Draft)
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
