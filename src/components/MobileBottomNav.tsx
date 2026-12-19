import {
  Award,
  BookOpen,
  Calculator,
  Languages,
  Layers,
  Menu,
  Moon,
  Settings,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AppView, ThemeMode } from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenAwards: () => void;
  onOpenSettings: () => void;
  themeMode: ThemeMode;
  onCycleTheme: () => void;
  isDarkResolved: boolean;
}

const PRIMARY_TABS: Array<{ id: AppView; label: string; icon: typeof BookOpen }> = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'math', label: 'Math', icon: Calculator },
  { id: 'translator', label: 'Translate', icon: Languages },
  { id: 'sentences', label: 'Sentences', icon: Layers },
];

export function MobileBottomNav({
  activeView,
  onSelectView,
  onOpenAwards,
  onOpenSettings,
  themeMode,
  onCycleTheme,
  isDarkResolved,
}: MobileBottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const isSecondaryActive = activeView === 'sounds' || activeView === 'vocabulary';

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="glass-panel pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center px-1">
          {PRIMARY_TABS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onSelectView(item.id);
                  setMoreOpen(false);
                }}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  active ? 'text-primary' : 'text-ink-muted'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
                <span className="text-[10px] font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              triggerHaptic('toggle');
              setMoreOpen(true);
            }}
            aria-expanded={moreOpen}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              isSecondaryActive || moreOpen ? 'text-primary' : 'text-ink-muted'
            }`}
          >
            <Menu className="h-[22px] w-[22px]" strokeWidth={isSecondaryActive ? 2.4 : 1.8} aria-hidden="true" />
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Frosted Mobile Action Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 backdrop-blur-xs md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            role="dialog"
            aria-label="More destinations"
            className="pb-safe w-full rounded-t-3xl border-t border-border bg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border-strong" />
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">More in MayaAtlas</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onSelectView('sounds');
                  setMoreOpen(false);
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-border bg-canvas px-4 text-left text-sm font-medium text-ink"
              >
                <Volume2 className="h-5 w-5 text-primary" aria-hidden="true" />
                Sounds &amp; Orthography Lab
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onSelectView('vocabulary');
                  setMoreOpen(false);
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-border bg-canvas px-4 text-left text-sm font-medium text-ink"
              >
                <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                Vocabulary Bank &amp; Saved Deck
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setMoreOpen(false);
                  onOpenAwards();
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-border bg-canvas px-4 text-left text-sm font-medium text-ink"
              >
                <Award className="h-5 w-5 text-gold" aria-hidden="true" />
                Awards, Ranks &amp; Badges
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('toggle');
                  onCycleTheme();
                }}
                className="flex min-h-[52px] w-full items-center justify-between rounded-xl border border-border bg-canvas px-4 text-left text-sm font-medium text-ink"
              >
                <span className="flex items-center gap-3">
                  {isDarkResolved ? (
                    <Moon className="h-5 w-5 text-accent" aria-hidden="true" />
                  ) : (
                    <Sun className="h-5 w-5 text-accent" aria-hidden="true" />
                  )}
                  Appearance
                </span>
                <span className="font-mono text-xs capitalize text-ink-muted">{themeMode}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setMoreOpen(false);
                  onOpenSettings();
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-border bg-canvas px-4 text-left text-sm font-medium text-ink"
              >
                <Settings className="h-5 w-5 text-ink-muted" aria-hidden="true" />
                Settings, Voices &amp; Account
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
