import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getAllVocabForLanguage } from '../data/curriculum';
import { LanguageProfile, Lesson, VocabItem } from '../types/curriculum';
import { speakMayanPhrase, stopSpeech } from '../utils/speech';
import { CharacterHelperBar } from './CharacterHelperBar';
import { CognateBridge } from './CognateBridge';

interface LessonPlayerProps {
  language: LanguageProfile;
  lesson: Lesson;
  starredWords: string[];
  onToggleStar: (wordId: string) => void;
  onCompleteLesson: (lessonId: string, xpEarned: number) => void;
  onBack: () => void;
}

type PlayerMode = 'flashcards' | 'quiz';

type QuizQuestion =
  | {
      id: string;
      kind: 'mc-mayan-to-en' | 'mc-en-to-mayan';
      item: VocabItem;
      prompt: string;
      subPrompt: string;
      options: string[];
      correctAnswer: string;
      explanation: string;
    }
  | {
      id: string;
      kind: 'builder';
      item: VocabItem;
      prompt: string;
      subPrompt: string;
      tiles: Array<{ id: string; text: string }>;
      correctTokens: string[];
      correctAnswer: string;
      explanation: string;
    }
  | {
      id: string;
      kind: 'typed-mayan';
      item: VocabItem;
      prompt: string;
      subPrompt: string;
      correctAnswer: string;
      acceptedAnswers: string[];
      explanation: string;
    };

function normalizeBasic(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[?.!,;:]/g, '')
    .replace(/\s+/g, ' ');
}

function stripToneAccents(value: string): string {
  return value
    .replace(/[áà]/g, 'a')
    .replace(/[éè]/g, 'e')
    .replace(/[íì]/g, 'i')
    .replace(/[óò]/g, 'o')
    .replace(/[úù]/g, 'u')
    .replace(/[ä]/g, 'a')
    .replace(/[ü]/g, 'u');
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  let s = seed;
  for (let i = result.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildQuizQuestions(language: LanguageProfile, lesson: Lesson): QuizQuestion[] {
  const allVocab = getAllVocabForLanguage(language.id);
  const questions: QuizQuestion[] = [];

  lesson.items.forEach((item, index) => {
    const distractorsPool = allVocab.filter((v) => v.id !== item.id);
    const seedBase = lesson.id.length * 17 + index * 31;

    if (index % 2 === 0) {
      const wrongEn = deterministicShuffle(
        Array.from(new Set(distractorsPool.map((d) => d.english))).filter((e) => e !== item.english),
        seedBase + 1
      ).slice(0, 3);
      questions.push({
        id: `${item.id}-mc-me`,
        kind: 'mc-mayan-to-en',
        item,
        prompt: item.mayan,
        subPrompt: `Pronunciation: ${item.pronunciation}`,
        options: deterministicShuffle([item.english, ...wrongEn], seedBase + 2),
        correctAnswer: item.english,
        explanation: `${item.mayan} means "${item.english}". ${item.stressHint}`,
      });
    } else {
      const wrongMayan = deterministicShuffle(
        Array.from(new Set(distractorsPool.map((d) => d.mayan))).filter((m) => m !== item.mayan),
        seedBase + 3
      ).slice(0, 3);
      questions.push({
        id: `${item.id}-mc-em`,
        kind: 'mc-en-to-mayan',
        item,
        prompt: item.english,
        subPrompt: `Choose the matching ${language.shortName} phrase`,
        options: deterministicShuffle([item.mayan, ...wrongMayan], seedBase + 4),
        correctAnswer: item.mayan,
        explanation: `"${item.english}" is "${item.mayan}" (${item.pronunciation}).`,
      });
    }
  });

  // Word-tile sentence builder
  const builderCandidate =
    lesson.items.find((i) => i.builderTokens && i.builderTokens.length >= 2) ??
    lesson.items.find((i) => i.mayan.trim().split(/\s+/).length >= 2);
  if (builderCandidate) {
    const tokens =
      builderCandidate.builderTokens && builderCandidate.builderTokens.length >= 2
        ? builderCandidate.builderTokens
        : builderCandidate.mayan.split(/\s+/);

    const extraDistractor =
      allVocab
        .find((v) => v.id !== builderCandidate.id && v.mayan.split(/\s+/).length === 1)
        ?.mayan.replace(/[?.!,]/g, '') ?? "ma'";
    const rawTiles = [...tokens, extraDistractor].map((text, idx) => ({
      id: `tile-${idx}-${text}`,
      text,
    }));
    questions.splice(Math.min(1, questions.length), 0, {
      id: `${builderCandidate.id}-builder`,
      kind: 'builder',
      item: builderCandidate,
      prompt: builderCandidate.english,
      subPrompt: 'Tap the word tiles in order to assemble the phrase',
      tiles: deterministicShuffle(rawTiles, lesson.id.length * 43 + 7),
      correctTokens: tokens,
      correctAnswer: tokens.join(' '),
      explanation: `Word-by-word: ${builderCandidate.literalBreakdown
        .map((b) => `${b.part} (${b.gloss})`)
        .join(' + ')}.`,
    });
  }

  // Typed translation input (tone-forgiving with reminder)
  const typedCandidate =
    lesson.items.find((i) => /['áéíóúàèìòù]/.test(i.mayan)) ??
    lesson.items[lesson.items.length - 1];
  if (typedCandidate) {
    questions.push({
      id: `${typedCandidate.id}-typed`,
      kind: 'typed-mayan',
      item: typedCandidate,
      prompt: typedCandidate.english,
      subPrompt: `Type the ${language.shortName} form. Missing tone marks are accepted with a gentle reminder.`,
      correctAnswer: typedCandidate.mayan,
      acceptedAnswers: [typedCandidate.mayan],
      explanation: `Standard spelling: "${typedCandidate.mayan}" (${typedCandidate.pronunciation}). ${typedCandidate.stressHint}`,
    });
  }

  return questions;
}

export function LessonPlayer({
  language,
  lesson,
  starredWords,
  onToggleStar,
  onCompleteLesson,
  onBack,
}: LessonPlayerProps) {
  const [mode, setMode] = useState<PlayerMode>('flashcards');
  const [cardIndex, setCardIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [audioNotice, setAudioNotice] = useState<{ status: 'playing' | 'fallback'; message: string } | null>(null);

  const quizQuestions = useMemo(() => buildQuizQuestions(language, lesson), [language, lesson]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const [typedValue, setTypedValue] = useState('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    toneReminder?: string;
    explanation: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [hasAwardedXp, setHasAwardedXp] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const activeCard = lesson.items[cardIndex];
  const activeQuestion = quizQuestions[questionIndex];

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    setAudioNotice(null);
    stopSpeech();
  }, [cardIndex, mode]);

  function handleListen(text: string) {
    const result = speakMayanPhrase(
      text,
      language,
      () => setAudioNotice(null),
      undefined,
      undefined,
      (res) =>
        setAudioNotice({
          status: res.status === 'playing' ? 'playing' : 'fallback',
          message: res.message,
        })
    );
    setAudioNotice({
      status: result.status === 'playing' ? 'playing' : 'fallback',
      message: result.message,
    });
  }

  function handleInsertCharacter(char: string) {
    if (feedback) return;
    const input = inputRef.current;
    if (!input) {
      setTypedValue((prev) => prev + char);
      return;
    }

    const start = input.selectionStart ?? typedValue.length;
    const end = input.selectionEnd ?? typedValue.length;
    const nextValue = typedValue.slice(0, start) + char + typedValue.slice(end);
    setTypedValue(nextValue);

    requestAnimationFrame(() => {
      input.focus();
      const cursor = start + char.length;
      input.setSelectionRange(cursor, cursor);
    });
  }

  function checkAnswer() {
    if (!activeQuestion || feedback) return;

    let isCorrect = false;
    let toneReminder: string | undefined;

    if (activeQuestion.kind === 'mc-mayan-to-en' || activeQuestion.kind === 'mc-en-to-mayan') {
      if (!selectedOption) return;
      isCorrect = selectedOption === activeQuestion.correctAnswer;
    } else if (activeQuestion.kind === 'builder') {
      if (!selectedTileIds.length) return;
      const assembled = selectedTileIds
        .map((id) => activeQuestion.tiles.find((t) => t.id === id)?.text ?? '')
        .join(' ');
      isCorrect = normalizeBasic(assembled) === normalizeBasic(activeQuestion.correctAnswer);
    } else if (activeQuestion.kind === 'typed-mayan') {
      if (!typedValue.trim()) return;
      const userNorm = normalizeBasic(typedValue);
      const exactMatch = activeQuestion.acceptedAnswers.some(
        (ans) => normalizeBasic(ans) === userNorm
      );
      if (exactMatch) {
        isCorrect = true;
      } else {
        const userNoTone = stripToneAccents(userNorm);
        const toneForgivenMatch = activeQuestion.acceptedAnswers.some(
          (ans) => stripToneAccents(normalizeBasic(ans)) === userNoTone
        );
        if (toneForgivenMatch) {
          isCorrect = true;
          toneReminder = `Accepted! Watch the tone/accent marks: "${activeQuestion.correctAnswer}".`;
        }
      }
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }
    setFeedback({
      isCorrect,
      toneReminder,
      explanation: activeQuestion.explanation,
    });
  }

  function handleNextQuestion() {
    if (questionIndex < quizQuestions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
      setSelectedTileIds([]);
      setTypedValue('');
      setFeedback(null);
    } else {
      setQuizFinished(true);
      if (!hasAwardedXp) {
        onCompleteLesson(lesson.id, lesson.xpReward);
        setHasAwardedXp(true);
      }
    }
  }

  function handleRestartQuiz() {
    setQuestionIndex(0);
    setSelectedOption(null);
    setSelectedTileIds([]);
    setTypedValue('');
    setFeedback(null);
    setCorrectCount(0);
    setQuizFinished(false);
    setHasAwardedXp(false);
  }

  const canCheckAnswer =
    activeQuestion &&
    !feedback &&
    (activeQuestion.kind === 'mc-mayan-to-en' || activeQuestion.kind === 'mc-en-to-mayan'
      ? Boolean(selectedOption)
      : activeQuestion.kind === 'builder'
        ? selectedTileIds.length > 0
        : typedValue.trim().length > 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Lesson Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to {language.shortName} · Level {lesson.level}
          </button>
          <p className="mt-2 text-xs text-ink-muted">
            {lesson.number} · {lesson.items.length} terms · +{lesson.xpReward} XP
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {lesson.title}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Lesson mode"
          className="inline-flex shrink-0 items-center rounded-xl border border-border bg-surface-muted/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'flashcards'}
            onClick={() => setMode('flashcards')}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              mode === 'flashcards'
                ? 'bg-surface text-primary shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Flashcards
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quiz'}
            onClick={() => setMode('quiz')}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              mode === 'quiz'
                ? 'bg-surface text-primary shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Practice Quiz
          </button>
        </div>
      </div>

      {/* Grammar Note */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-surface-muted/45 px-4 py-3 text-sm leading-relaxed text-ink-muted">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <span className="font-semibold text-ink">Language note:</span> {lesson.grammarNote}
        </p>
      </div>

      {/* FLASHCARD MODE */}
      {mode === 'flashcards' && activeCard && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-mono tabular-nums">
              Card {cardIndex + 1} of {lesson.items.length}
            </span>
            <span>{activeCard.category}</span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => handleListen(activeCard.mayan)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-border bg-canvas px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary-soft"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Listen
              </button>

              <button
                type="button"
                onClick={() => onToggleStar(activeCard.id)}
                aria-label={
                  starredWords.includes(activeCard.id)
                    ? `Remove ${activeCard.mayan} from starred words`
                    : `Star ${activeCard.mayan} for review`
                }
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  starredWords.includes(activeCard.id)
                    ? 'border-accent/40 bg-accent-soft text-accent'
                    : 'border-border bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                <Star
                  className={`h-4 w-4 ${
                    starredWords.includes(activeCard.id) ? 'fill-accent text-accent' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{starredWords.includes(activeCard.id) ? 'Starred' : 'Star'}</span>
              </button>
            </div>

            {audioNotice && (
              <div
                role="status"
                className={`flex items-start gap-2.5 border-b border-border/70 px-5 py-3 text-xs leading-relaxed sm:px-6 ${
                  audioNotice.status === 'fallback'
                    ? 'bg-accent-soft/65 text-ink'
                    : 'bg-primary-soft/65 text-primary'
                }`}
              >
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <span className="font-semibold">
                    {audioNotice.status === 'fallback' ? 'Phonetic guide:' : 'Audio:'}
                  </span>{' '}
                  {audioNotice.message}
                  {audioNotice.status === 'fallback' && (
                    <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                      Try saying: {activeCard.pronunciation} — {activeCard.stressHint}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="px-5 py-8 text-center sm:px-8 sm:py-11">
              <p className="font-display text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
                {activeCard.mayan}
              </p>
              <p className="font-mono mt-3 text-sm text-ink-muted sm:text-base">
                {activeCard.pronunciation}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-xs text-ink-muted">
                {activeCard.stressHint}
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => setIsRevealed((r) => !r)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  {isRevealed ? 'Hide meaning & breakdown' : 'Reveal meaning & breakdown'}
                </button>
              </div>

              {isRevealed && (
                <div className="mt-8 border-t border-border pt-6 text-left">
                  <p className="text-center font-display text-2xl font-semibold text-ink">
                    {activeCard.english}
                  </p>

                  <div className="mt-6">
                    <p className="text-xs font-medium text-ink-muted">
                      Literal root-by-root breakdown
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-3">
                      {activeCard.literalBreakdown.map((piece, idx) => (
                        <div
                          key={`${piece.part}-${idx}`}
                          className="rounded-lg border border-border bg-canvas px-3.5 py-2"
                        >
                          <p className="font-mono text-sm font-semibold text-primary">
                            {piece.part}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">{piece.gloss}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl bg-canvas px-4 py-3.5">
                    <p className="text-xs font-medium text-ink-muted">In a sentence</p>
                    <p className="font-display mt-1 text-lg text-ink">
                      {activeCard.exampleMayan}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">{activeCard.exampleEnglish}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inline Cognate Bridge Card */}
          <CognateBridge key={activeCard.id} cognateId={activeCard.cognateId} />

          {/* Card Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                setIsRevealed(false);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            {cardIndex < lesson.items.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setCardIndex((i) => Math.min(lesson.items.length - 1, i + 1));
                  setIsRevealed(false);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
              >
                Next card
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('quiz')}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-accent-hover"
              >
                Start practice quiz
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === 'quiz' && !quizFinished && activeQuestion && (
        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span className="font-mono tabular-nums">
                Question {questionIndex + 1} of {quizQuestions.length}
              </span>
              <span>
                {activeQuestion.kind === 'mc-mayan-to-en' ||
                activeQuestion.kind === 'mc-en-to-mayan'
                  ? 'Multiple choice'
                  : activeQuestion.kind === 'builder'
                    ? 'Word-tile builder'
                    : 'Typed translation'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full origin-left rounded-full bg-primary transition-transform duration-300"
                style={{
                  transform: `scaleX(${(questionIndex + (feedback ? 1 : 0)) / quizQuestions.length})`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
            <p className="text-xs font-medium text-ink-muted">{activeQuestion.subPrompt}</p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-ink sm:text-3xl">
              {activeQuestion.prompt}
            </h2>

            {(activeQuestion.kind === 'mc-mayan-to-en' ||
              activeQuestion.kind === 'mc-en-to-mayan') && (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeQuestion.options.map((option) => {
                  const isPicked = selectedOption === option;
                  const isRightOption = option === activeQuestion.correctAnswer;

                  let style =
                    'border-border bg-canvas text-ink hover:border-border-strong hover:bg-surface-muted/40';
                  if (feedback) {
                    if (isRightOption) {
                      style = 'border-primary bg-primary-soft text-primary';
                    } else if (isPicked && !feedback.isCorrect) {
                      style = 'border-accent bg-accent-soft text-accent';
                    } else {
                      style = 'border-border bg-canvas/50 text-ink-muted opacity-70';
                    }
                  } else if (isPicked) {
                    style = 'border-primary bg-primary-soft text-primary';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setSelectedOption(option)}
                      className={`min-h-[52px] rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-base ${style}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}

            {activeQuestion.kind === 'builder' && (
              <div className="mt-6 space-y-4">
                <div className="min-h-[68px] rounded-xl border border-dashed border-border-strong bg-canvas p-3">
                  {selectedTileIds.length === 0 ? (
                    <p className="py-2 text-sm text-ink-muted">
                      Tap tiles below to place them here...
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedTileIds.map((tileId) => {
                        const tile = activeQuestion.tiles.find((t) => t.id === tileId);
                        if (!tile) return null;
                        return (
                          <button
                            key={tile.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() =>
                              setSelectedTileIds((prev) => prev.filter((id) => id !== tile.id))
                            }
                            className="min-h-[40px] rounded-lg border border-primary bg-primary-soft px-3.5 py-2 font-mono text-sm font-medium text-primary transition-colors hover:bg-primary/15"
                          >
                            {tile.text}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeQuestion.tiles.map((tile) => {
                    const isUsed = selectedTileIds.includes(tile.id);
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        disabled={Boolean(feedback) || isUsed}
                        onClick={() => setSelectedTileIds((prev) => [...prev, tile.id])}
                        className={`min-h-[42px] rounded-lg border px-4 py-2 font-mono text-sm font-medium transition-colors ${
                          isUsed
                            ? 'border-border/60 bg-surface-muted/40 text-ink-muted/40'
                            : 'border-border-strong bg-surface text-ink hover:border-primary hover:bg-primary-soft/50'
                        }`}
                      >
                        {tile.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeQuestion.kind === 'typed-mayan' && (
              <div className="mt-6 space-y-3">
                <CharacterHelperBar
                  onInsert={handleInsertCharacter}
                  disabled={Boolean(feedback)}
                  label="Mayan character & tone helper bar"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={typedValue}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTypedValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canCheckAnswer) {
                      checkAnswer();
                    }
                  }}
                  placeholder={`Type in ${language.shortName}...`}
                  className="w-full rounded-xl border border-border-strong bg-canvas px-4 py-3.5 font-mono text-base text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-70"
                />
              </div>
            )}

            {feedback && (
              <div
                role="status"
                className={`mt-6 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm ${
                  feedback.isCorrect
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-accent/35 bg-accent-soft text-ink'
                }`}
              >
                {feedback.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold">
                    {feedback.isCorrect ? 'Correct!' : `Answer: ${activeQuestion.correctAnswer}`}
                  </p>
                  {feedback.toneReminder && (
                    <p className="mt-0.5 font-medium text-accent">{feedback.toneReminder}</p>
                  )}
                  <p className="mt-0.5 leading-relaxed opacity-90">{feedback.explanation}</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-5">
              {!feedback ? (
                <button
                  type="button"
                  disabled={!canCheckAnswer}
                  onClick={checkAnswer}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Check answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
                >
                  {questionIndex < quizQuestions.length - 1 ? 'Next question' : 'Finish lesson'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QUIZ COMPLETION */}
      {mode === 'quiz' && quizFinished && (
        <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-3xl font-semibold text-ink">Lesson completed</h2>
          <p className="mt-2 text-sm text-ink-muted">
            You answered{' '}
            <span className="font-mono font-semibold text-ink tabular-nums">
              {correctCount}/{quizQuestions.length}
            </span>{' '}
            correctly and earned{' '}
            <span className="font-mono font-semibold text-accent tabular-nums">
              +{lesson.xpReward} XP
            </span>
            .
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-border-strong"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Practice again
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
            >
              Back to learning path
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
