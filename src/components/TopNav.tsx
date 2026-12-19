import { ChevronDown, Globe, Moon, Settings, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_ORDER, LANGUAGES } from '../data/curriculum';
import { AppView, LanguageId, ThemeMode } from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';
import { MayanGlyphMark } from './MayanMotifs';

interface TopNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  selectedLanguage: LanguageId;
  onSelectLanguage: (language: LanguageId) => void;
  onOpenSettings: () => void;
  isSignedIn: boolean;
  themeMode: ThemeMode;
  onCycleTheme: () => void;
  isDarkResolved: boolean;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'learn', label: 'Learn' },
  { id: 'math', label: 'Math' },
  { id: 'sentences', label: 'Sentences' },
  { id: 'translator', label: 'Translator' },
  { id: 'sounds', label: 'Sounds Lab' },
  { id: 'vocabulary', label: 'Vocabulary' },
];

export function TopNav({
  activeView,
  onSelectView,
  selectedLanguage,
  onSelectLanguage,
  onOpenSettings,
  isSignedIn,
  themeMode,
  onCycleTheme,
  isDarkResolved,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentLang = LANGUAGES[selectedLanguage];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="glass-panel sticky top-0 z-30 border-b border-border">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Wordmark with subtle Mayan bar-and-dot emblem */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onSelectView('learn');
          }}
          className="font-display inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm text-xl font-semibold tracking-tight text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <MayanGlyphMark size={20} className="text-accent" />
          <span>MayaAtlas</span>
        </button>

        {/* Zone 2: Desktop single-line nav links (mobile uses fixed bottom icon nav) */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onSelectView(item.id);
                }}
                className={`relative shrink-0 whitespace-nowrap rounded-sm py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive ? 'text-primary' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-primary"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher, Theme Toggle & Settings */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('toggle');
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="listbox"
              className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:border-border-strong sm:gap-2 sm:px-3.5 sm:text-sm"
            >
              <Globe className="h-4 w-4 text-accent" aria-hidden="true" />
              <span className="max-w-[78px] truncate sm:max-w-none">{currentLang.shortName}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label="Choose Mayan language or branch"
                className="absolute right-0 mt-2 max-h-[70vh] w-72 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl sm:w-80"
              >
                {LANGUAGE_ORDER.map((langId) => {
                  const lang = LANGUAGES[langId];
                  const isSelected = langId === selectedLanguage;
                  return (
                    <button
                      key={langId}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        triggerHaptic('tap');
                        onSelectLanguage(langId);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full flex-col items-start rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-primary-soft text-primary'
                          : 'text-ink hover:bg-surface-muted/70'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{lang.name}</span>
                        <span className="font-mono text-[11px] text-ink-muted">
                          {lang.nativeLabel}
                        </span>
                      </div>
                      <span className="mt-0.5 text-xs text-ink-muted">
                        {lang.branch} · {lang.region}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('toggle');
              onCycleTheme();
            }}
            aria-label={`Switch theme (current: ${themeMode})`}
            title={`Theme: ${themeMode}`}
            className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            {isDarkResolved ? (
              <Moon className="h-4 w-4 text-gold" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-accent" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              onOpenSettings();
            }}
            aria-label="Open settings and account"
            title="Settings, narrator voice & account"
            className="relative inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            {isSignedIn && (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
