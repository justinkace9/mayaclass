import { AlertCircle, CheckCircle2, HelpCircle, Volume2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { LanguageProfile } from '../types/curriculum';
import { speakMayanPhrase } from '../utils/speech';

interface SoundsGuideProps {
  language: LanguageProfile;
}

export function SoundsGuide({ language }: SoundsGuideProps) {
  const { soundsGuide } = language;
  const [notice, setNotice] = useState<{
    word: string;
    message: string;
    pronunciation: string;
  } | null>(null);
  const [pairAnswers, setPairAnswers] = useState<Record<string, 'A' | 'B'>>({});

  function handleTrySound(word: string, pronunciation: string) {
    const res = speakMayanPhrase(word, language, () => setNotice(null));
    setNotice({
      word,
      message: res.message,
      pronunciation,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="border-b border-border pb-7">
        <p className="text-xs font-medium text-ink-muted">
          {language.name} · {language.branch} · Sounds &amp; Orthography Lab
        </p>
        <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          How {language.shortName} sounds are written
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
          {soundsGuide.overview}
        </p>

        {notice && (
          <div
            role="status"
            className="mt-5 flex max-w-2xl items-start gap-2.5 rounded-xl border border-border bg-accent-soft/60 px-4 py-3 text-xs leading-relaxed text-ink"
          >
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <span className="font-semibold">{notice.word}:</span> {notice.message}{' '}
              <span className="font-mono text-ink-muted">({notice.pronunciation})</span>
            </div>
          </div>
        )}
      </section>

      {/* Interactive Practice Pairs */}
      {soundsGuide.practicePairs.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Interactive practice pairs
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Compare contrasting sounds and tones in {language.shortName}, then select the right form.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {soundsGuide.practicePairs.map((pair) => {
              const picked = pairAnswers[pair.id];
              const isCorrect = picked === pair.correctSide;

              return (
                <div
                  key={pair.id}
                  className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
                >
                  <p className="font-mono text-xs font-medium text-accent">{pair.focus}</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{pair.prompt}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {(['A', 'B'] as const).map((side) => {
                      const word = side === 'A' ? pair.wordA : pair.wordB;
                      const chosen = picked === side;
                      const rightChoice = side === pair.correctSide;

                      let cardStyle =
                        'border-border bg-canvas hover:border-border-strong text-ink';
                      if (picked) {
                        if (rightChoice) {
                          cardStyle = 'border-primary bg-primary-soft text-primary';
                        } else if (chosen) {
                          cardStyle = 'border-accent bg-accent-soft text-accent';
                        } else {
                          cardStyle = 'border-border bg-canvas/60 text-ink-muted opacity-70';
                        }
                      }

                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() =>
                            setPairAnswers((prev) => ({
                              ...prev,
                              [pair.id]: side,
                            }))
                          }
                          className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${cardStyle}`}
                        >
                          <span className="font-display text-xl font-semibold">{word.mayan}</span>
                          <span className="font-mono mt-1 text-[11px] opacity-80">
                            {word.pronunciation}
                          </span>
                          {picked && (
                            <span className="mt-1 text-xs opacity-90">{word.meaning}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {picked && (
                    <div
                      role="status"
                      className={`mt-4 flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-primary-soft text-primary'
                          : 'bg-accent-soft text-ink'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      )}
                      <span>
                        <span className="font-semibold">
                          {isCorrect ? 'Spot on!' : 'Try noticing:'}
                        </span>{' '}
                        {pair.explanation}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Common Pitfalls */}
      <section className="mt-10">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Common orthographic pitfalls
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {soundsGuide.pitfalls.map((pitfall) => (
            <div
              key={pitfall.title}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-accent">{pitfall.symbols}</p>
                <h3 className="font-display mt-1.5 text-xl font-semibold text-ink">
                  {pitfall.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {pitfall.explanation}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5">
                <div>
                  <p className="font-display text-lg font-semibold text-primary">
                    {pitfall.exampleMayan}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    {pitfall.examplePronunciation} · {pitfall.exampleEnglish}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTrySound(pitfall.exampleMayan, pitfall.examplePronunciation)}
                  aria-label={`Listen to ${pitfall.exampleMayan}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-primary transition-colors hover:border-primary hover:bg-primary-soft"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ejectives */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Glottalized &amp; ejective consonants
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="divide-y divide-border">
            {soundsGuide.ejectives.map((entry) => (
              <div
                key={entry.symbol}
                className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <div className="sm:col-span-2">
                  <span className="font-mono text-2xl font-semibold text-primary">
                    {entry.symbol}
                  </span>
                </div>
                <div className="sm:col-span-6">
                  <p className="text-sm font-semibold text-ink">{entry.label}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">
                    {entry.description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
                  <div className="sm:text-right">
                    <p className="font-display text-base font-semibold text-ink">
                      {entry.exampleMayan}
                    </p>
                    <p className="font-mono text-xs text-ink-muted">
                      {entry.pronunciation} · {entry.exampleEnglish}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTrySound(entry.exampleMayan, entry.pronunciation)}
                    aria-label={`Listen to ${entry.exampleMayan}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-primary transition-colors hover:border-primary hover:bg-primary-soft"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vowels & Tone */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Vowel length, tone &amp; stress
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {soundsGuide.vowelsAndStress.map((entry) => (
            <div
              key={entry.symbol}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5"
            >
              <div>
                <p className="font-mono text-lg font-semibold text-primary">{entry.symbol}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{entry.label}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {entry.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <div>
                  <p className="font-display text-base font-semibold text-ink">
                    {entry.exampleMayan}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    {entry.pronunciation} · {entry.exampleEnglish}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTrySound(entry.exampleMayan, entry.pronunciation)}
                  aria-label={`Listen to ${entry.exampleMayan}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-primary transition-colors hover:border-primary hover:bg-primary-soft"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
