import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CartItem, DraftOrder, StoreSettings, ViewRoute } from '../types.ts';

interface OrderStorefrontViewProps {
  items: CartItem[];
  settings: StoreSettings;
  onOrderCreated: (order: DraftOrder) => void;
  onNavigate: (view: ViewRoute) => void;
}

export function OrderStorefrontView({
  items,
  settings,
  onOrderCreated,
  onNavigate,
}: OrderStorefrontViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<DraftOrder | null>(null);

  const subtotalNpr = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceNpr * item.quantity, 0),
    [items]
  );

  const matchedPromo = useMemo(() => {
    const clean = promoCode.trim().toUpperCase();
    if (!clean) return null;
    return settings.promoCodes.find((p) => p.active && p.code.toUpperCase() === clean) ?? null;
  }, [promoCode, settings.promoCodes]);

  const discountNpr = matchedPromo
    ? Math.round((subtotalNpr * matchedPromo.discountPercent) / 100)
    : 0;

  const totalNpr = Math.max(0, subtotalNpr - discountNpr);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Select at least one e-book before saving a draft order.');
      return;
    }
    if (!customerName.trim() || !email.trim().includes('@')) {
      setErrorMessage('Please enter your full name and a valid delivery email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            bookId: item.bookId,
            format: item.format,
            editionLabel: item.editionLabel,
            quantity: item.quantity,
          })),
          customerName: customerName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          promoCode: promoCode.trim(),
        }),
      });
      const data = (await res.json()) as { order?: DraftOrder; error?: string };
      if (!res.ok || !data.order) {
        setErrorMessage(data.error ?? 'Could not record draft order.');
        return;
      }
      setConfirmedOrder(data.order);
      onOrderCreated(data.order);
    } catch {
      setErrorMessage('Server connection error while creating draft order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section
        aria-label="Draft order receipt"
        className="mx-auto max-w-[820px] px-6 py-12 flex flex-col items-center"
      >
        <h1
          className="font-display text-3xl sm:text-4xl font-medium tracking-[0.12em] uppercase text-center"
          style={{ color: 'var(--ink-primary)' }}
        >
          ORDER STORE FRONT
        </h1>

        <div
          className="mt-8 w-full p-8 sm:p-12 space-y-6"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)' }}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-base font-semibold tracking-[0.14em] uppercase">
              Draft Order Saved — {confirmedOrder.id}
            </h2>
          </div>

          <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            Your e-book draft reservation has been persisted to the Granthalaya server. Payment
            gateways remain disabled in draft mode.
          </p>

          <div
            className="border-t border-b py-5 space-y-3 text-sm"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {confirmedOrder.items.map((item, i) => (
              <div key={`${item.bookId}-${i}`} className="flex justify-between gap-4">
                <span>
                  {item.title} ({item.format} · {item.editionLabel}) × {item.quantity}
                </span>
                <span className="font-mono-tabular">
                  NPR {(item.unitPriceNpr * item.quantity).toFixed(1)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <p>
              <span className="uppercase tracking-wider text-xs opacity-70">Reader: </span>
              {confirmedOrder.customerName} ({confirmedOrder.email})
            </p>
            <p>
              <span className="uppercase tracking-wider text-xs opacity-70">Status: </span>
              {confirmedOrder.paymentGatewayLabel}
            </p>
            <p className="font-mono-tabular text-base font-semibold pt-2">
              TOTAL — NPR {confirmedOrder.totalNpr.toFixed(1)}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-bg)',
                color: 'var(--accent-ink)',
              }}
            >
              Return to Library
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Order storefront"
      className="mx-auto max-w-[820px] px-6 py-10 flex flex-col items-center"
    >
      <div className="w-full flex items-center justify-between mb-4 text-xs">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 uppercase tracking-[0.14em] cursor-pointer hover:underline"
          style={{ color: 'var(--ink-primary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Continue Browsing</span>
        </button>
        <span style={{ color: 'var(--ink-muted)' }}>Draft Checkout Mode</span>
      </div>

      {/* Header matching ORDER_1636d8ea.jpg */}
      <h1
        className="font-display text-3xl sm:text-4xl font-medium tracking-[0.12em] uppercase text-center"
        style={{ color: 'var(--ink-primary)' }}
      >
        ORDER STORE FRONT
      </h1>

      {/* Centered #ECECEC Summary Card matching ORDER_1636d8ea.jpg */}
      <form
        onSubmit={handleSubmit}
        className="mt-7 w-full p-7 sm:p-10"
        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)' }}
      >
        <h2 className="text-sm sm:text-base font-medium tracking-[0.12em] uppercase mb-6">
          ORDER SUMMARY
        </h2>

        {items.length === 0 ? (
          <div className="py-8 space-y-4">
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              No e-books are currently in your cart. Pick a book from the catalog to build a draft
              order.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('literature')}
              className="px-5 py-2.5 text-xs uppercase tracking-[0.16em] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-bg)',
                color: 'var(--accent-ink)',
              }}
            >
              Browse Nepali Literature
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-xs sm:text-sm">
            {/* Structured summary lines matching mockup */}
            <div className="space-y-2.5 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="uppercase tracking-[0.08em]">
                  PRODUCT NAME —{' '}
                  <strong className="font-semibold">
                    {items.map((i) => i.title).join(', ')}
                  </strong>
                </span>
              </div>

              <div>
                <span className="uppercase tracking-[0.08em]">
                  QUANTITY —{' '}
                  <strong className="font-mono-tabular font-semibold">
                    {items.reduce((s, i) => s + i.quantity, 0)}
                  </strong>
                </span>
              </div>

              <div>
                <span className="uppercase tracking-[0.08em]">
                  FORMAT / EDITION —{' '}
                  <strong className="font-semibold">
                    {items.map((i) => `${i.format} (${i.editionLabel})`).join(' · ')}
                  </strong>
                </span>
              </div>

              <div>
                <span className="uppercase tracking-[0.08em]">
                  PRICE —{' '}
                  <strong className="font-mono-tabular font-semibold">
                    NPR {subtotalNpr.toFixed(1)}
                  </strong>
                </span>
              </div>
            </div>

            {/* Reader Contact & Delivery Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="order-name"
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  READER NAME -
                </label>
                <input
                  id="order-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="order-email"
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  DELIVERY EMAIL -
                </label>
                <input
                  id="order-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="w-full px-3 py-2 text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="order-address"
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  ADDRESS -
                </label>
                <input
                  id="order-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Kathmandu / City (optional)"
                  className="w-full px-3 py-2 text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="order-phone"
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  CONTACT DETAILS -
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977 98..."
                  className="w-full px-3 py-2 text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
            </div>

            {/* Promo Offer + Total + Payment Options Row matching ORDER_1636d8ea.jpg */}
            <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="order-offer"
                    className="block text-[11px] uppercase tracking-[0.12em]"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    OFFER - (Try NEPAL10 or GRANTH20)
                  </label>
                  <input
                    id="order-offer"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code"
                    className="w-full max-w-xs px-3 py-2 text-sm uppercase border outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                  />
                  {matchedPromo && (
                    <p className="text-xs font-medium" style={{ color: 'var(--ink-primary)' }}>
                      Applied {matchedPromo.code} (-{matchedPromo.discountPercent}% · -NPR{' '}
                      {discountNpr})
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <span className="text-sm sm:text-base font-semibold tracking-[0.08em] uppercase">
                    TOTAL —{' '}
                    <span className="font-mono-tabular">NPR {totalNpr.toFixed(1)}</span>
                  </span>
                </div>
              </div>

              {/* Payment Options block matching eSewa & Khalti layout, clearly marked Draft Mode */}
              <div className="flex flex-col items-start md:items-center space-y-3">
                <span className="text-[10px] tracking-[0.14em] uppercase" style={{ color: 'var(--ink-secondary)' }}>
                  PAYMENT OPTIONS
                </span>

                <div className="flex items-center gap-7 opacity-60">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="h-11 w-11 rounded-full bg-[#60BB46] text-white flex items-center justify-center font-serif text-2xl font-bold select-none">
                      e-
                    </div>
                    <span className="text-[10px] tracking-wider uppercase">ESEWA</span>
                  </div>

                  <div className="flex flex-col items-center gap-1.5">
                    <div className="h-11 w-11 flex items-center justify-center select-none">
                      <svg viewBox="0 0 36 36" className="h-10 w-10" aria-hidden="true">
                        <path d="M4 16L32 5L22 30L16 20L4 16Z" fill="#DC2626" />
                        <circle cx="11" cy="27" r="3.5" fill="#DC2626" />
                      </svg>
                    </div>
                    <span className="text-[10px] tracking-wider uppercase">KHALTI</span>
                  </div>
                </div>

                <p className="text-[11px] text-left md:text-center max-w-xs" style={{ color: 'var(--ink-muted)' }}>
                  {settings.paymentDraftNotice}
                </p>
              </div>
            </div>

            {errorMessage && (
              <p className="pt-2 text-xs font-medium text-red-700">{errorMessage}</p>
            )}

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                }}
              >
                {submitting ? 'Saving Draft...' : 'Save Draft Order'}
              </button>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
