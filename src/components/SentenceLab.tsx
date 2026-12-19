import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getPatternsForLanguage, SentencePattern } from '../data/sentenceLab';
import { LanguageProfile, VocabItem, VoiceName } from '../types/curriculum';
import { speakWithGeminiVoice, stopSpeech } from '../utils/speech';

interface SentenceLabProps {
  language: LanguageProfile;
  voiceName: VoiceName;
  defaultSpeed: 'normal' | 'slow';
  savedTranslations: VocabItem[];
  onSaveTranslation: (item: VocabItem) => void;
}

const ROLE_STYLES: Record<string, string> = {
  aspect: 'border-accent/40 bg-accent-soft text-accent',
  pronoun: 'border-primary/35 bg-primary-soft text-primary',
  verb: 'border-border-strong bg-surface text-ink',
  object: 'border-border bg-canvas text-ink',
  particle: 'border-border bg-surface-muted/70 text-ink-muted',
  adjective: 'border-accent/30 bg-canvas text-accent',
};

export function SentenceLab({
  language,
  voiceName,
  defaultSpeed,
  savedTranslations,
  onSaveTranslation,
}: SentenceLabProps) {
  const patterns = useMemo(() => getPatternsForLanguage(language.id), [language.id]);
  const [activePatternId, setActivePatternId] = useState<string>(patterns[0]?.id ?? '');
  const [slotSelections, setSlotSelections] = useState<Record<string, string>>({});
  const [audioNotice, setAudioNotice] = useState<{ status: 'playing' | 'fallback'; message: string } | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // Build challenge state
  const [selectedTiles, setSelectedTiles] = useState<string[]>([]);
  const [challengeFeedback, setChallengeFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);

  const activePattern: SentencePattern = useMemo(() => {
    return patterns.find((p) => p.id === activePatternId) ?? patterns[0];
  }, [patterns, activePatternId]);

  useEffect(() => {
    setActivePatternId(patterns[0]?.id ?? '');
    setSelectedTiles([]);
    setChallengeFeedback(null);
    setAudioNotice(null);
  }, [language.id, patterns]);

  useEffect(() => {
    const defaults: Record<string, string> = {};
    activePattern.slots.forEach((slot) => {
      defaults[slot.id] = slot.options[0].id;
    });
    setSlotSelections(defaults);
    setSelectedTiles([]);
    setChallengeFeedback(null);
    setAudioNotice(null);
  }, [activePattern]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const assembledParts = useMemo(() => {
    return activePattern.slots.map((slot) => {
      const pickedId = slotSelections[slot.id];
      return slot.options.find((o) => o.id === pickedId) ?? slot.options[0];
    });
  }, [activePattern, slotSelections]);

  const builtMayan = assembledParts.map((p) => p.mayan).join(' ');
  const builtPhonetic = assembledParts.map((p) => p.phonetic).join(' ');
  const builtEnglish = assembledParts.map((p) => p.english).join(' ');

  const challengePool = useMemo(() => {
    const raw = [...activePattern.challenge.targetTokens, ...activePattern.challenge.distractors];
    return raw.map((word, idx) => ({ id: `${activePattern.id}-${idx}-${word}`, word }));
  }, [activePattern]);

  const isSaved = savedTranslations.some(
    (s) => s.languageId === language.id && s.mayan.toLowerCase() === builtMayan.toLowerCase()
  );

  async function handleListen(rate: number) {
    setIsAudioLoading(true);
    setAudioNotice({ status: 'playing', message: `Preparing ${voiceName} voice…` });
    const res = await speakWithGeminiVoice(builtMayan, language, {
      phoneticHint: builtPhonetic,
      voiceName,
      rate,
      defaultSpeed,
      onEnd: () => setAudioNotice(null),
    });
    setIsAudioLoading(false);
    setAudioNotice({
      status: res.status === 'playing' ? 'playing' : 'fallback',
      message: res.message,
    });
  }

  function handleSaveSentence() {
    const newItem: VocabItem = {
      id: `sent-${Date.now()}`,
      languageId: language.id,
      level: 3,
      unitId: `${language.id}-saved`,
      lessonId: 'sentence-lab',
      mayan: builtMayan,
      english: builtEnglish,
      pronunciation: builtPhonetic,
      stressHint: activePattern.grammarExplanation,
      literalBreakdown: assembledParts.map((p) => ({ part: p.mayan, gloss: p.gloss })),
      exampleMayan: builtMayan,
      exampleEnglish: builtEnglish,
      category: 'Sentence Lab',
    };
    onSaveTranslation(newItem);
  }

  function handleCheckChallenge() {
    const chosenWords = selectedTiles
      .map((id) => challengePool.find((t) => t.id === id)?.word ?? '')
      .join(' ');
    const target = activePattern.challenge.targetTokens.join(' ');
    const isCorrect =
      chosenWords.trim().toLowerCase() === target.trim().toLowerCase();
    setChallengeFeedback({
      isCorrect,
      explanation: activePattern.challenge.explanation,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="border-b border-border pb-6">
        <p className="text-xs font-medium text-ink-muted">
          {language.name} · {language.branch} · Sentence Lab &amp; Grammar Studio
        </p>
        <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          How sentences fit together
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
          Swap aspect markers, pronouns, verbs, and nouns below to see how Mayan grammar builds
          natural meaning—then listen with <span className="font-medium text-ink">{voiceName}</span>{' '}
          or test yourself with a build challenge.
        </p>

        {/* Pattern Picker */}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Grammar pattern">
          {patterns.map((pattern) => {
            const isSelected = pattern.id === activePattern.id;
            return (
              <button
                key={pattern.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActivePatternId(pattern.id)}
                className={`whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary text-surface'
                    : 'border-border bg-surface text-ink hover:border-border-strong'
                }`}
              >
                {pattern.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Formula + Live Assembled Output */}
      <section className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <p className="font-mono text-xs text-accent">{activePattern.formula}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {activePattern.grammarExplanation}
            </p>

            {/* Live Built Sentence */}
            <div className="mt-6 rounded-xl border border-border bg-canvas p-5 text-center">
              <p className="font-display text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                {builtMayan}
              </p>
              <p className="font-mono mt-2 text-sm text-ink-muted">{builtPhonetic}</p>
              <p className="mt-2 text-base font-medium text-ink">{builtEnglish}</p>

              {/* Color-coded role chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {assembledParts.map((part, idx) => (
                  <div
                    key={`${part.id}-${idx}`}
                    className={`rounded-lg border px-2.5 py-1 text-xs ${ROLE_STYLES[part.role]}`}
                  >
                    <span className="font-mono font-semibold">{part.mayan}</span>
                    <span className="ml-1.5 opacity-80">({part.gloss})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Playback & Save Controls */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isAudioLoading}
                onClick={() => handleListen(defaultSpeed === 'slow' ? 0.65 : 1.0)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Listen ({voiceName})
              </button>
              <button
                type="button"
                disabled={isAudioLoading}
                onClick={() => handleListen(0.65)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary-soft disabled:opacity-60"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Slow (0.65×)
              </button>
              <button
                type="button"
                disabled={isSaved}
                onClick={handleSaveSentence}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isSaved
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-border bg-surface text-ink hover:border-accent hover:text-accent'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    Save sentence
                  </>
                )}
              </button>
            </div>

            {audioNotice && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  audioNotice.status === 'fallback'
                    ? 'border-accent/35 bg-accent-soft/70 text-ink'
                    : 'border-primary/25 bg-primary-soft/70 text-primary'
                }`}
              >
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{audioNotice.message}</span>
              </div>
            )}
          </div>

          {/* Slot Substitutions */}
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Swap sentence pieces
            </h2>
            {activePattern.slots.map((slot) => (
              <div key={slot.id} className="space-y-2">
                <p className="text-xs font-medium text-ink-muted">{slot.label}</p>
                <div className="flex flex-wrap gap-2">
                  {slot.options.map((opt) => {
                    const isPicked = slotSelections[slot.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSlotSelections((prev) => ({
                            ...prev,
                            [slot.id]: opt.id,
                          }))
                        }
                        className={`rounded-xl border px-3.5 py-2 text-left transition-colors ${
                          isPicked
                            ? 'border-primary bg-primary text-surface'
                            : 'border-border bg-canvas text-ink hover:border-border-strong'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold">{opt.mayan}</p>
                        <p
                          className={`text-[11px] ${
                            isPicked ? 'text-surface/80' : 'text-ink-muted'
                          }`}
                        >
                          {opt.english}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Build Challenge */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <p className="font-mono text-xs text-accent">Sentence build challenge</p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
              &ldquo;{activePattern.challenge.englishPrompt}&rdquo;
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Tap the pieces in order to assemble this {language.shortName} sentence.
            </p>

            {/* Assembled area */}
            <div className="mt-5 min-h-[72px] rounded-xl border border-dashed border-border-strong bg-canvas p-3">
              {selectedTiles.length === 0 ? (
                <p className="py-2 text-sm text-ink-muted">Tap morpheme tiles below…</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedTiles.map((tileId) => {
                    const tile = challengePool.find((t) => t.id === tileId);
                    if (!tile) return null;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() =>
                          setSelectedTiles((prev) => prev.filter((id) => id !== tile.id))
                        }
                        className="rounded-lg border border-primary bg-primary-soft px-3 py-1.5 font-mono text-sm font-medium text-primary"
                      >
                        {tile.word}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Available pool */}
            <div className="mt-4 flex flex-wrap gap-2">
              {challengePool.map((tile) => {
                const used = selectedTiles.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used}
                    onClick={() => setSelectedTiles((prev) => [...prev, tile.id])}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-sm font-medium transition-colors ${
                      used
                        ? 'border-border/60 bg-surface-muted/40 text-ink-muted/40'
                        : 'border-border-strong bg-surface text-ink hover:border-primary hover:bg-primary-soft/50'
                    }`}
                  >
                    {tile.word}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                disabled={selectedTiles.length === 0}
                onClick={handleCheckChallenge}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:opacity-45"
              >
                Check sentence
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTiles([]);
                  setChallengeFeedback(null);
                }}
                aria-label="Reset challenge"
                className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {challengeFeedback && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                  challengeFeedback.isCorrect
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-accent/35 bg-accent-soft text-ink'
                }`}
              >
                {challengeFeedback.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold">
                    {challengeFeedback.isCorrect
                      ? 'Great sentence!'
                      : `Target: ${activePattern.challenge.targetTokens.join(' ')}`}
                  </p>
                  <p className="mt-0.5 opacity-90">{challengeFeedback.explanation}</p>
                </div>
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
