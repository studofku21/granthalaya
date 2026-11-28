import { ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import type { CategoryId, ViewRoute } from '../types.ts';

interface TopBarProps {
  currentView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  ambientAudioEnabled: boolean;
  audioPlaying: boolean;
  onToggleAudio: () => void;
  isAdminAuthed: boolean;
}

const NAV_ITEMS: { id: ViewRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'literature', label: 'Literature' },
  { id: 'history', label: 'History' },
  { id: 'poetry', label: 'Poetry' },
  { id: 'philosophy', label: 'Philosophy' },
];

export function TopBar({
  currentView,
  onNavigate,
  cartCount,
  onOpenCart,
  ambientAudioEnabled,
  audioPlaying,
  onToggleAudio,
  isAdminAuthed,
}: TopBarProps) {
  const isAdminScreen = currentView === 'admin' || currentView === 'dashboard';

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: 'var(--ink-primary)' }}
        >
          granthalaya
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary categories"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{
                  color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                }}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-px"
                    style={{ backgroundColor: 'var(--ink-primary)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Cart Action + subtle utility toggles */}
        <div className="flex items-center gap-4 shrink-0">
          {ambientAudioEnabled && (
            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={audioPlaying ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
              title={audioPlaying ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
              className="flex h-10 w-10 items-center justify-center rounded-sm transition-colors duration-150 cursor-pointer"
              style={{
                color: audioPlaying ? 'var(--ink-primary)' : 'var(--ink-muted)',
              }}
            >
              {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate(isAdminScreen ? 'home' : 'admin')}
            className="text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 px-2.5 py-2 cursor-pointer transition-colors duration-150"
            style={{
              color: isAdminScreen ? 'var(--ink-primary)' : 'var(--ink-muted)',
            }}
          >
            {isAdminScreen ? 'Storefront' : isAdminAuthed ? 'Admin Portal' : 'Admin'}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart with ${cartCount} items`}
            className="relative flex items-center gap-2 px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-bg)',
              color: 'var(--accent-ink)',
            }}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="uppercase tracking-wider">Cart</span>
            <span className="font-mono-tabular">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal category bar */}
      <div
        className="flex md:hidden items-center gap-5 overflow-x-auto px-6 pb-3 text-xs font-medium"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {NAV_ITEMS.map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id as CategoryId | 'home')}
              className="whitespace-nowrap shrink-0 py-1 cursor-pointer"
              style={{
                color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                borderBottom: active ? '1px solid var(--ink-primary)' : '1px solid transparent',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
