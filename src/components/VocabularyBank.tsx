import { HelpCircle, Search, Star, Volume2, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { getAllVocabForLanguage, LEVELS } from '../data/curriculum';
import { LanguageProfile, LevelNumber, VocabItem } from '../types/curriculum';
import { speakMayanPhrase } from '../utils/speech';
import { CharacterHelperBar } from './CharacterHelperBar';
import { CognateBridge } from './CognateBridge';

interface VocabularyBankProps {
  language: LanguageProfile;
  starredWords: string[];
  savedTranslations?: VocabItem[];
  onToggleStar: (wordId: string) => void;
}

export function VocabularyBank({
  language,
  starredWords,
  savedTranslations = [],
  onToggleStar,
}: VocabularyBankProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelNumber | 'all'>('all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [starredOnly, setStarredOnly] = useState(false);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<{ status: 'playing' | 'fallback'; message: string } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo(() => {
    const curriculum = getAllVocabForLanguage(language.id);
    const savedForLang = savedTranslations.filter((s) => s.languageId === language.id);
    return [...savedForLang, ...curriculum];
  }, [language.id, savedTranslations]);

  const unitNameById = useMemo(() => {
    const map: Record<string, string> = {};
    language.units.forEach((u) => {
      map[u.id] = `${u.number}: ${u.title}`;
    });
    return map;
  }, [language.units]);

  const visibleUnits = useMemo(
    () =>
      levelFilter === 'all'
        ? language.units
        : language.units.filter((u) => u.level === levelFilter),
    [language.units, levelFilter]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/[’‘`]/g, "'");
    return allItems.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (unitFilter !== 'all' && item.unitId !== unitFilter) return false;
      if (starredOnly && !starredWords.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.mayan.toLowerCase().includes(q) ||
        item.english.toLowerCase().includes(q) ||
        item.pronunciation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allItems, searchQuery, levelFilter, unitFilter, starredOnly, starredWords]);

  const selectedItem: VocabItem | null = useMemo(() => {
    if (!filteredItems.length) return null;
    if (selectedWordId) {
      const match = filteredItems.find((item) => item.id === selectedWordId);
      if (match) return match;
    }
    return filteredItems[0];
  }, [filteredItems, selectedWordId]);

  function handleInsertSearchChar(char: string) {
    const input = searchInputRef.current;
    if (!input) {
      setSearchQuery((prev) => prev + char);
      return;
    }
    const start = input.selectionStart ?? searchQuery.length;
    const end = input.selectionEnd ?? searchQuery.length;
    const next = searchQuery.slice(0, start) + char + searchQuery.slice(end);
    setSearchQuery(next);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + char.length, start + char.length);
    });
  }

  function handleListen(item: VocabItem) {
    const res = speakMayanPhrase(
      item.mayan,
      language,
      () => setAudioNotice(null),
      undefined,
      item.pronunciation,
      (finalRes) =>
        setAudioNotice({
          status: finalRes.status === 'playing' ? 'playing' : 'fallback',
          message: finalRes.message,
        })
    );
    setAudioNotice({
      status: res.status === 'playing' ? 'playing' : 'fallback',
      message: res.message,
    });
  }

  function handleResetFilters() {
    setSearchQuery('');
    setLevelFilter('all');
    setUnitFilter('all');
    setStarredOnly(false);
    setAudioNotice(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="border-b border-border pb-6">
        <p className="text-xs font-medium text-ink-muted">
          {language.name} · {language.branch} · {allItems.length} dictionary entries
        </p>
        <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Vocabulary Bank
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
          Search across {language.shortName} words, filter by proficiency level or unit, and expand{' '}
          <span className="font-medium text-ink">Compare Across Maya</span> on shared roots.
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${language.shortName} or English...`}
                className="w-full rounded-xl border border-border-strong bg-surface py-2.5 pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setStarredOnly((prev) => !prev)}
              aria-pressed={starredOnly}
              className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                starredOnly
                  ? 'border-accent/45 bg-accent-soft text-accent'
                  : 'border-border bg-surface text-ink hover:border-border-strong'
              }`}
            >
              <Star
                className={`h-4 w-4 ${starredOnly ? 'fill-accent text-accent' : ''}`}
                aria-hidden="true"
              />
              Starred only
            </button>
          </div>

          <CharacterHelperBar
            onInsert={handleInsertSearchChar}
            label="Quick-insert characters for search"
          />

          {/* Level Filter Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1" role="group" aria-label="Filter by level">
            <span className="mr-1 text-xs font-medium text-ink-muted">Level:</span>
            <button
              type="button"
              onClick={() => {
                setLevelFilter('all');
                setUnitFilter('all');
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                levelFilter === 'all'
                  ? 'bg-primary text-surface'
                  : 'bg-surface-muted/80 text-ink-muted hover:text-ink'
              }`}
            >
              All levels
            </button>
            {LEVELS.map((lvl) => (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl.level);
                  setUnitFilter('all');
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  levelFilter === lvl.level
                    ? 'bg-primary text-surface'
                    : 'bg-surface-muted/80 text-ink-muted hover:text-ink'
                }`}
              >
                {lvl.shortLabel}
              </button>
            ))}
          </div>

          {/* Unit Filter Row */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by unit">
            <span className="mr-1 text-xs font-medium text-ink-muted">Unit:</span>
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                unitFilter === 'all'
                  ? 'bg-accent text-surface'
                  : 'bg-surface-muted/60 text-ink-muted hover:text-ink'
              }`}
            >
              All units
            </button>
            {visibleUnits.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => setUnitFilter(unit.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  unitFilter === unit.id
                    ? 'bg-accent text-surface'
                    : 'bg-surface-muted/60 text-ink-muted hover:text-ink'
                }`}
              >
                {unit.number}: {unit.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <p className="font-display text-2xl font-semibold text-ink">No matching words</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            {starredOnly
              ? `You have not starred any ${language.shortName} words matching these filters yet.`
              : `No entries matched your current search or filters.`}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs text-ink-muted tabular-nums">
              Showing {filteredItems.length} {filteredItems.length === 1 ? 'entry' : 'entries'}
            </p>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const isStarred = starredWords.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors sm:px-5 ${
                      isSelected ? 'bg-primary-soft/65' : 'hover:bg-canvas/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWordId(item.id);
                        setAudioNotice(null);
                      }}
                      className="min-w-0 flex-1 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="font-display text-lg font-semibold text-primary">
                          {item.mayan}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted">
                          L{item.level} · {item.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-ink">{item.english}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStar(item.id)}
                      aria-label={isStarred ? `Unstar ${item.mayan}` : `Star ${item.mayan}`}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        isStarred
                          ? 'border-accent/40 bg-accent-soft text-accent'
                          : 'border-border bg-canvas text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Star
                        className={`h-4 w-4 ${isStarred ? 'fill-accent text-accent' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedItem && (
            <aside className="lg:col-span-6">
              <div className="sticky top-24 space-y-4">
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-ink-muted">
                        Level {selectedItem.level} · {selectedItem.category} ·{' '}
                        {unitNameById[selectedItem.unitId]}
                      </p>
                      <h2 className="font-display mt-1 text-3xl font-semibold text-primary">
                        {selectedItem.mayan}
                      </h2>
                      <p className="mt-1 text-base font-medium text-ink">{selectedItem.english}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleStar(selectedItem.id)}
                      aria-label={
                        starredWords.includes(selectedItem.id)
                          ? `Unstar ${selectedItem.mayan}`
                          : `Star ${selectedItem.mayan}`
                      }
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        starredWords.includes(selectedItem.id)
                          ? 'border-accent/40 bg-accent-soft text-accent'
                          : 'border-border bg-canvas text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          starredWords.includes(selectedItem.id) ? 'fill-accent text-accent' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleListen(selectedItem)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      Listen
                    </button>
                    <span className="font-mono text-xs text-ink-muted">
                      {selectedItem.pronunciation}
                    </span>
                  </div>

                  {audioNotice && (
                    <div
                      role="status"
                      className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-accent-soft/65 px-3.5 py-2.5 text-xs leading-relaxed text-ink"
                    >
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <span>{audioNotice.message}</span>
                    </div>
                  )}

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs font-medium text-ink-muted">Pronunciation &amp; tone tip</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      {selectedItem.stressHint}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs font-medium text-ink-muted">Literal breakdown</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedItem.literalBreakdown.map((piece, idx) => (
                        <div
                          key={`${piece.part}-${idx}`}
                          className="rounded-lg border border-border bg-canvas px-3 py-1.5"
                        >
                          <p className="font-mono text-xs font-semibold text-primary">
                            {piece.part}
                          </p>
                          <p className="text-[11px] text-ink-muted">{piece.gloss}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-canvas px-4 py-3.5">
                    <p className="text-xs font-medium text-ink-muted">Example sentence</p>
                    <p className="font-display mt-1 text-lg text-ink">
                      {selectedItem.exampleMayan}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">{selectedItem.exampleEnglish}</p>
                  </div>
                </div>

                {/* Inline Compare Across Maya card inside Vocabulary Bank */}
                <CognateBridge
                  key={selectedItem.id}
                  cognateId={selectedItem.cognateId}
                />
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
