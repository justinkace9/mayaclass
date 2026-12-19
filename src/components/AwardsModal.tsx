import { Award, CheckCircle2, Cloud, Lock, X } from 'lucide-react';
import { BADGES, getLearnerRank } from '../data/awards';
import { LearnerProgress } from '../types/curriculum';
import { MayanGlyphMark } from './MayanMotifs';

interface AwardsModalProps {
  open: boolean;
  onClose: () => void;
  progress: LearnerProgress;
  isSignedIn: boolean;
  onSignIn: () => void;
}

export function AwardsModal({
  open,
  onClose,
  progress,
  isSignedIn,
  onSignIn,
}: AwardsModalProps) {
  if (!open) return null;

  const rank = getLearnerRank(progress.xp);
  const unlockedCount = BADGES.filter((b) => b.current(progress) >= b.target).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Awards and Achievements"
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-gold" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Awards &amp; Medallions
              </h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {unlockedCount} of {BADGES.length} earned
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close awards"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Current Rank Banner */}
          <div className="glass-panel rounded-2xl border border-border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-accent">
                  Rank {rank.current.level} · {rank.current.mayanName}
                </p>
                <h3 className="font-display mt-0.5 text-2xl font-semibold text-ink">
                  {rank.current.title}
                </h3>
              </div>
              <p className="font-mono text-xl font-semibold text-primary tabular-nums">
                {progress.xp} XP
              </p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${rank.progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-muted tabular-nums">
              {rank.next
                ? `${rank.next.minXp - progress.xp} XP to reach ${rank.next.title} (${rank.next.mayanName})`
                : 'Highest scholar rank reached!'}
            </p>
          </div>

          {!isSignedIn && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs text-ink">
                <Cloud className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Sign in with Google to save your badges, math stats, and streaks across devices.</span>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[38px] shrink-0 whitespace-nowrap rounded-lg bg-primary px-3.5 text-xs font-medium text-surface hover:bg-primary-hover"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {/* Badges Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BADGES.map((badge) => {
              const cur = Math.min(badge.target, badge.current(progress));
              const unlocked = cur >= badge.target;
              const pct = Math.round((cur / badge.target) * 100);
              return (
                <div
                  key={badge.id}
                  className={`flex gap-3.5 rounded-xl border p-4 transition-colors ${
                    unlocked
                      ? 'border-primary/40 bg-primary-soft/60'
                      : 'border-border bg-canvas'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      unlocked
                        ? 'border-primary/30 bg-surface text-primary'
                        : 'border-border bg-surface-muted/60 text-ink-muted'
                    }`}
                  >
                    {unlocked ? (
                      <MayanGlyphMark size={24} />
                    ) : (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{badge.title}</p>
                      {unlocked && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-accent">{badge.mayanSubtitle}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {badge.description}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {cur}/{badge.target}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
