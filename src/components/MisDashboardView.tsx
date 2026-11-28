import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AnalyticsSnapshot, CategoryId, DraftOrder, ViewRoute } from '../types.ts';

interface MisDashboardViewProps {
  adminToken: string | null;
  onNavigate: (view: ViewRoute) => void;
}

export function MisDashboardView({ adminToken, onNavigate }: MisDashboardViewProps) {
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [activeDrilldown, setActiveDrilldown] = useState<'orders' | 'reviews'>('orders');

  const fetchAnalytics = () => {
    if (!adminToken) return;
    setLoading(true);
    fetch(
      `/api/analytics?period=${encodeURIComponent(period)}&category=${encodeURIComponent(categoryFilter)}`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    )
      .then((res) => res.json())
      .then((data: { analytics?: AnalyticsSnapshot }) => {
        if (data.analytics) {
          setAnalytics(data.analytics);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!adminToken) {
      onNavigate('admin');
      return;
    }
    fetchAnalytics();
  }, [adminToken, period, categoryFilter]);

  const handleOrderStatusChange = async (
    orderId: string,
    status: DraftOrder['status']
  ) => {
    if (!adminToken) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      fetchAnalytics();
    }
  };

  const maxRevenue =
    analytics?.timeSeries.reduce((m, b) => Math.max(m, b.revenueNpr), 1) ?? 1;

  const METRIC_CARDS = analytics
    ? [
        {
          label: 'SALES',
          value: `NPR ${analytics.totalSalesNpr.toLocaleString()}`,
          sub: 'Gross e-book volume',
        },
        {
          label: 'PROFIT/LOSS',
          value: `+NPR ${analytics.estimatedProfitNpr.toLocaleString()}`,
          sub: '76% digital net margin',
        },
        {
          label: 'DEMAND/TRENDS',
          value: `+${analytics.demandGrowthPercent}%`,
          sub: `Top: ${analytics.topCategory}`,
        },
        {
          label: 'ORDERS',
          value: String(analytics.totalOrdersCount),
          sub: 'Draft & fulfilled',
        },
        {
          label: 'STOCK/INVENTORY',
          value: String(analytics.catalogCount),
          sub: 'Active digital titles',
        },
        {
          label: 'CUSTOMER / SERVICES',
          value: String(analytics.activeReadersCount),
          sub: 'Editions delivered',
        },
        {
          label: 'REFUND',
          value: String(analytics.refundsCount),
          sub: 'Draft reversals',
        },
        {
          label: 'MESSAGES/REVIEWS',
          value: String(analytics.reviewsCount),
          sub: 'Reader feedback',
        },
      ]
    : [];

  return (
    <section
      aria-label="MIS Dashboard"
      className="mx-auto max-w-[1260px] px-6 py-10"
    >
      <div className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase" style={{ color: 'var(--ink-muted)' }}>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="inline-flex items-center gap-2 cursor-pointer hover:underline"
          style={{ color: 'var(--ink-primary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Admin Portal</span>
        </button>
        <span>ADMIN ONLY</span>
      </div>

      {/* Wide Stretched DASHBOARD Header matching MIS_b2dfbfe2.jpg */}
      <h1
        className="architectural-header text-3xl sm:text-5xl text-center mt-4 mb-10"
        style={{ color: 'var(--ink-primary)' }}
      >
        DASHBOARD
      </h1>

      {/* FILTER Controls matching MIS_b2dfbfe2.jpg */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="uppercase tracking-[0.16em] font-medium mr-2">FILTER</span>
          {(
            [
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className="px-3 py-1.5 cursor-pointer"
              style={{
                backgroundColor: period === p.id ? 'var(--accent-bg)' : 'var(--bg-surface)',
                color: period === p.id ? 'var(--accent-ink)' : 'var(--ink-primary)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="mis-category-filter" className="uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Category:
          </label>
          <select
            id="mis-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
            className="px-3 py-1.5 border bg-transparent outline-none"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <option value="all">All Categories</option>
            <option value="literature">Nepali Literature</option>
            <option value="history">History</option>
            <option value="poetry">Poetry</option>
            <option value="philosophy">Philosophy</option>
          </select>
        </div>
      </div>

      {loading && !analytics ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-10 items-end">
          {/* Left 4x2 Grid of Metric Cards matching MIS_b2dfbfe2.jpg */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
            {METRIC_CARDS.map((card) => (
              <div key={card.label} className="flex flex-col">
                <div
                  className="aspect-[3/4] p-4 flex flex-col justify-between"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <span
                    className="text-[10px] tracking-[0.14em] uppercase"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Live
                  </span>
                  <div>
                    <p
                      className="font-mono-tabular text-lg sm:text-xl font-semibold break-words"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {card.value}
                    </p>
                    <p className="text-[11px] mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {card.sub}
                    </p>
                  </div>
                </div>
                <span
                  className="mt-2.5 text-[10px] font-medium tracking-[0.06em] uppercase"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {card.label}
                </span>
              </div>
            ))}
          </div>

          {/* Right Minimalist Architectural Bar Chart matching MIS_b2dfbfe2.jpg */}
          <div className="flex flex-col justify-end">
            <div className="h-64 flex items-end gap-4 sm:gap-5 px-2 pt-8 border-b-8" style={{ borderColor: 'var(--bg-surface)' }}>
              {analytics?.timeSeries.map((bucket, idx) => {
                const heightPct = Math.max(10, Math.round((bucket.revenueNpr / maxRevenue) * 100));
                const isHovered = hoveredBar === idx;
                return (
                  <div
                    key={bucket.label}
                    className="relative flex-1 h-full flex flex-col items-center justify-end"
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {isHovered && (
                      <div
                        className="absolute -top-8 z-10 px-2 py-1 text-[10px] font-mono-tabular whitespace-nowrap shadow-sm"
                        style={{
                          backgroundColor: 'var(--accent-bg)',
                          color: 'var(--accent-ink)',
                        }}
                      >
                        NPR {bucket.revenueNpr.toLocaleString()} ({bucket.orders})
                      </div>
                    )}
                    <div
                      className="w-3 sm:w-4 transition-all duration-200 cursor-pointer"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: isHovered ? 'var(--ink-primary)' : 'var(--bg-surface)',
                        outline: '1px solid var(--border-hairline)',
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between px-2 pt-2 text-[10px] font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
              {analytics?.timeSeries.map((bucket) => (
                <span key={bucket.label}>{bucket.label}</span>
              ))}
            </div>

            <p
              className="mt-3 text-[11px] font-medium tracking-[0.08em] uppercase"
              style={{ color: 'var(--ink-primary)' }}
            >
              NUMBERS OVER TIME PERIOD
            </p>
          </div>
        </div>
      )}

      {/* Orders & Reviews Drill-Down Table */}
      <div
        className="mt-12 pt-8 border-t"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setActiveDrilldown('orders')}
            className="px-4 py-2 text-xs uppercase tracking-[0.14em] cursor-pointer"
            style={{
              backgroundColor:
                activeDrilldown === 'orders' ? 'var(--accent-bg)' : 'var(--bg-surface)',
              color:
                activeDrilldown === 'orders' ? 'var(--accent-ink)' : 'var(--ink-primary)',
            }}
          >
            Draft Orders ({analytics?.recentOrders.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveDrilldown('reviews')}
            className="px-4 py-2 text-xs uppercase tracking-[0.14em] cursor-pointer"
            style={{
              backgroundColor:
                activeDrilldown === 'reviews' ? 'var(--accent-bg)' : 'var(--bg-surface)',
              color:
                activeDrilldown === 'reviews' ? 'var(--accent-ink)' : 'var(--ink-primary)',
            }}
          >
            Reader Reviews ({analytics?.recentReviews.length ?? 0})
          </button>
        </div>

        {activeDrilldown === 'orders' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase tracking-wider"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}
                >
                  <th className="py-3 pr-4">Order ID</th>
                  <th className="py-3 pr-4">Reader</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4 text-right">Total</th>
                  <th className="py-3 pl-4">Draft Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {analytics?.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono-tabular font-medium">{order.id}</td>
                    <td className="py-3 pr-4">
                      <div>{order.customerName}</div>
                      <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {order.email}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      {order.items.map((i) => `${i.title} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">
                      NPR {order.totalNpr.toFixed(1)}
                    </td>
                    <td className="py-3 pl-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleOrderStatusChange(
                            order.id,
                            e.target.value as DraftOrder['status']
                          )
                        }
                        className="px-2.5 py-1 text-xs border bg-transparent outline-none"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <option value="draft_reserved">Draft Reserved</option>
                        <option value="fulfilled_draft">Fulfilled Draft</option>
                        <option value="refunded_draft">Refunded Draft</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics?.recentReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{rev.bookTitle}</span>
                  <span style={{ color: 'var(--ink-muted)' }}>{rev.reviewerName}</span>
                </div>
                <p className="text-sm mt-2" style={{ color: 'var(--ink-secondary)' }}>
                  {rev.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
