import { ArrowRight, Award, BookOpen, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { BADGES, getLearnerRank } from '../data/awards';
import { getTotalLessonsForLanguage, getUnitsForLevel, LEVELS } from '../data/curriculum';
import {
  LanguageProfile,
  LearnerProgress,
  Lesson,
  LevelNumber,
  VocabItem,
  VoiceName,
} from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';
import { DailySpotlightCard } from './DailySpotlightCard';
import { GrammarTipsPanel } from './GrammarTipsPanel';
import { MayanStepDivider } from './MayanMotifs';

interface LearnDashboardProps {
  language: LanguageProfile;
  progress: LearnerProgress;
  voiceName: VoiceName;
  defaultSpeed: 'normal' | 'slow';
  onSelectLevel: (level: LevelNumber) => void;
  onStartLesson: (lesson: Lesson) => void;
  onOpenSounds: () => void;
  onOpenAwards: () => void;
  onSaveDailyWord: (item: VocabItem) => void;
}

export function LearnDashboard({
  language,
  progress,
  voiceName,
  defaultSpeed,
  onSelectLevel,
  onStartLesson,
  onOpenSounds,
  onOpenAwards,
  onSaveDailyWord,
}: LearnDashboardProps) {
  const totalLessons = getTotalLessonsForLanguage(language.id);
  const completedInLanguage = language.units.reduce(
    (sum, unit) =>
      sum + unit.lessons.filter((lesson) => progress.completedLessons.includes(lesson.id)).length,
    0
  );
  const progressPercent =
    totalLessons > 0 ? Math.round((completedInLanguage / totalLessons) * 100) : 0;

  const activeLevelMeta =
    LEVELS.find((lvl) => lvl.level === progress.selectedLevel) ?? LEVELS[0];
  const levelUnits = getUnitsForLevel(language.id, progress.selectedLevel);

  const rank = getLearnerRank(progress.xp);
  const unlockedBadges = BADGES.filter((b) => b.current(progress) >= b.target).length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      {/* Editorial Header & Stats Split */}
      <section className="border-b border-border pb-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-ink-muted">
              {language.nativeLabel} · {language.branch} · {language.region}
            </p>
            <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              {language.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-muted sm:text-base">
              {language.orthographyNote}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
              {language.orthographyHighlights.map((highlight, idx) => (
                <span key={highlight} className="inline-flex items-center gap-4">
                  <span className="font-mono text-primary">{highlight}</span>
                  {idx < language.orthographyHighlights.length - 1 && (
                    <span aria-hidden="true" className="text-border-strong">
                      ·
                    </span>
                  )}
                </span>
              ))}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenSounds();
                }}
                className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent-hover"
              >
                Open Sounds Lab
              </button>
            </div>
          </div>

          {/* Persistent Progress Metrics + Awards Trigger */}
          <div className="glass-panel rounded-2xl border border-border p-4 sm:p-5 lg:col-span-5">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Total XP</span>
                </div>
                <p className="font-mono mt-1 text-2xl font-semibold text-ink tabular-nums">
                  {progress.xp}
                </p>
              </div>
              <div className="border-x border-border px-3">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Flame className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Streak</span>
                </div>
                <p className="font-mono mt-1 text-2xl font-semibold text-ink tabular-nums">
                  {progress.streak}
                  <span className="ml-1 font-sans text-xs font-normal text-ink-muted">d</span>
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Lessons</span>
                </div>
                <p className="font-mono mt-1 text-2xl font-semibold text-ink tabular-nums">
                  {completedInLanguage}
                  <span className="text-sm font-normal text-ink-muted">/{totalLessons}</span>
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>
                  {rank.current.title} ({rank.current.mayanName})
                </span>
                <span className="font-mono tabular-nums">{progressPercent}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full origin-left rounded-full bg-primary transition-transform duration-300"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, progressPercent / 100))})`,
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onOpenAwards();
              }}
              className="mt-4 flex min-h-[42px] w-full items-center justify-between rounded-xl border border-border bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <span className="inline-flex items-center gap-2">
                <Award className="h-4 w-4 text-gold" aria-hidden="true" />
                Awards &amp; Medallions
              </span>
              <span className="font-mono text-ink-muted tabular-nums">
                {unlockedBadges}/{BADGES.length}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Word of the Day & Inspirational Mayan Quote */}
      <DailySpotlightCard
        language={language}
        voiceName={voiceName}
        defaultSpeed={defaultSpeed}
        savedIds={progress.starredWords}
        onSaveWord={onSaveDailyWord}
      />

      {/* 10-Level Selector */}
      <section>
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-ink-muted">
            Choose proficiency level (1–10)
          </p>
          <p className="text-xs text-ink-muted sm:hidden">Swipe →</p>
        </div>
        <div
          role="tablist"
          aria-label="Proficiency level"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-5"
        >
          {LEVELS.map((lvl) => {
            const isSelected = lvl.level === progress.selectedLevel;
            const unitsAtLvl = getUnitsForLevel(language.id, lvl.level);
            const lessonCount = unitsAtLvl.reduce((s, u) => s + u.lessons.length, 0);
            const doneCount = unitsAtLvl.reduce(
              (s, u) =>
                s + u.lessons.filter((l) => progress.completedLessons.includes(l.id)).length,
              0
            );

            return (
              <button
                key={lvl.level}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  triggerHaptic('toggle');
                  onSelectLevel(lvl.level);
                }}
                className={`flex min-w-[148px] shrink-0 flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-colors sm:min-w-0 ${
                  isSelected
                    ? 'border-primary bg-primary text-surface'
                    : 'border-border bg-surface text-ink hover:border-border-strong'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-xs">
                  <span className={`font-mono ${isSelected ? 'text-surface/85' : 'text-accent'}`}>
                    L{lvl.level}
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      isSelected ? 'text-surface/80' : 'text-ink-muted'
                    }`}
                  >
                    {doneCount}/{lessonCount}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-semibold w-full">
                  {lvl.label.replace(/^Level \d+:\s*/, '')}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Level Units */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              {activeLevelMeta.label}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{activeLevelMeta.subtitle}</p>
          </div>
          <p className="text-xs text-ink-muted">Jump freely to any language, level, or lesson.</p>
        </div>

        <div className="space-y-6">
          {levelUnits.map((unit) => {
            const unitCompleted = unit.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;

            return (
              <article
                key={unit.id}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative border-b border-border bg-canvas lg:col-span-4 lg:border-r lg:border-b-0">
                    <img
                      src={unit.imagePath}
                      alt={unit.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-44 w-full object-cover lg:h-full"
                    />
                  </div>

                  <div className="p-5 sm:p-6 lg:col-span-8 lg:p-7">
                    <p className="text-xs font-medium text-accent">
                      {unit.number} · {unitCompleted} of {unit.lessons.length} completed
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-semibold tracking-tight text-ink">
                      {unit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {unit.description}
                    </p>

                    <div className="mt-5 divide-y divide-border border-t border-border">
                      {unit.lessons.map((lesson) => {
                        const isCompleted = progress.completedLessons.includes(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              triggerHaptic('tap');
                              onStartLesson(lesson);
                            }}
                            className="group flex min-h-[60px] w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-canvas/55 sm:-mx-3 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-3"
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                                <span className="font-mono">{lesson.number}</span>
                                <span aria-hidden="true">·</span>
                                <span>{lesson.items.length} terms</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  +{lesson.xpReward} XP
                                </span>
                                {isCompleted && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      Completed
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="mt-1 text-base font-semibold text-ink group-hover:text-primary">
                                {lesson.title}
                              </p>
                              <p className="mt-0.5 text-sm text-ink-muted">{lesson.subtitle}</p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-primary">
                              {isCompleted ? 'Review' : 'Start'}
                              <ArrowRight
                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <MayanStepDivider />

      {/* Grammar Tips & Tricks (Apostrophes, Tenses, Questions, Gender & Classifiers) */}
      <GrammarTipsPanel />
    </div>
  );
}
