import { Bookmark, BookmarkCheck, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { getDailyQuote, getDailyWord } from '../data/dailyContent';
import { LanguageProfile, VocabItem, VoiceName } from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';
import { speakWithGeminiVoice } from '../utils/speech';

interface DailySpotlightCardProps {
  language: LanguageProfile;
  voiceName: VoiceName;
  defaultSpeed: 'normal' | 'slow';
  savedIds: string[];
  onSaveWord: (item: VocabItem) => void;
}

export function DailySpotlightCard({
  language,
  voiceName,
  defaultSpeed,
  savedIds,
  onSaveWord,
}: DailySpotlightCardProps) {
  const [mode, setMode] = useState<'word' | 'quote'>('word');
  const [audioMsg, setAudioMsg] = useState<string | null>(null);

  const word = getDailyWord();
  const quote = getDailyQuote();
  const isSaved = savedIds.includes(word.id);

  async function handleListen(text: string, phonetic: string) {
    triggerHaptic('tap');
    setAudioMsg(`Loading ${voiceName} voice…`);
    const res = await speakWithGeminiVoice(text, language, {
      phoneticHint: phonetic,
      voiceName,
      rate: defaultSpeed === 'slow' ? 0.65 : 1.0,
      onEnd: () => setAudioMsg(null),
    });
    setAudioMsg(res.message);
  }

  function handleSaveDaily() {
    triggerHaptic('success');
    onSaveWord({
      id: word.id,
      languageId: word.languageId,
      level: 1,
      unitId: `${word.languageId}-daily`,
      lessonId: 'word-of-the-day',
      mayan: word.mayan,
      english: word.english,
      pronunciation: word.pronunciation,
      stressHint: word.note,
      literalBreakdown: [{ part: word.mayan, gloss: word.literal }],
      exampleMayan: word.exampleMayan,
      exampleEnglish: word.exampleEnglish,
      category: 'Word of the Day',
    });
  }

  return (
    <section className="glass-panel rounded-2xl border border-border p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-accent">
          {mode === 'word' ? 'Word of the Day · Daily rotation' : 'Daily Mayan Greeting & Quote'}
        </p>
        <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('toggle');
              setMode('word');
              setAudioMsg(null);
            }}
            className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
              mode === 'word' ? 'bg-primary text-surface' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Word
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('toggle');
              setMode('quote');
              setAudioMsg(null);
            }}
            className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
              mode === 'quote' ? 'bg-primary text-surface' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Greeting
          </button>
        </div>
      </div>

      {mode === 'word' ? (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <h2 className="font-display text-3xl font-semibold text-primary sm:text-4xl">
              {word.mayan}
            </h2>
            <p className="font-mono mt-1 text-xs text-ink-muted">{word.pronunciation}</p>
            <p className="mt-2 text-base font-semibold text-ink">{word.english}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{word.note}</p>
          </div>
          <div className="space-y-3 rounded-xl border border-border bg-surface p-4 md:col-span-5">
            <p className="text-xs font-medium text-ink-muted">In a sentence</p>
            <p className="font-display text-lg font-medium text-ink">{word.exampleMayan}</p>
            <p className="text-xs text-ink-muted">{word.exampleEnglish}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleListen(word.mayan, word.pronunciation)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-surface hover:bg-primary-hover"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                Listen
              </button>
              <button
                type="button"
                disabled={isSaved}
                onClick={handleSaveDaily}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-border bg-canvas text-ink hover:border-accent'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    Save word
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="font-display text-2xl font-semibold text-primary sm:text-3xl">
            &ldquo;{quote.mayan}&rdquo;
          </p>
          <p className="font-mono text-xs text-ink-muted">{quote.pronunciation}</p>
          <p className="text-base font-medium text-ink">{quote.english}</p>
          <p className="text-sm text-ink-muted">
            {quote.languageLabel} · {quote.context}
          </p>
          <button
            type="button"
            onClick={() => void handleListen(quote.mayan, quote.pronunciation)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-surface hover:bg-primary-hover"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            Hear greeting ({voiceName})
          </button>
        </div>
      )}

      {audioMsg && (
        <p role="status" className="mt-3 text-xs text-ink-muted">
          {audioMsg}
        </p>
      )}
    </section>
  );
}
