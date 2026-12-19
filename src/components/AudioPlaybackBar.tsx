import { Loader2, Pause, Play, Square, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { triggerHaptic } from '../utils/haptics';
import {
  AudioSnapshot,
  getAudioSnapshot,
  pauseSpeech,
  resumeSpeech,
  seekSpeech,
  stopSpeech,
  subscribeAudio,
} from '../utils/speech';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = String(whole % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function AudioPlaybackBar() {
  const [audio, setAudio] = useState<AudioSnapshot>(() => getAudioSnapshot());

  useEffect(() => subscribeAudio(setAudio), []);

  if (audio.status === 'idle') return null;

  const progressPct =
    audio.duration > 0 ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)) : 0;

  return (
    <div
      role="region"
      aria-label="Audio playback controls"
      className="glass-panel fixed inset-x-3 bottom-[74px] z-40 mx-auto max-w-xl rounded-2xl border border-border-strong px-4 py-2.5 shadow-xl md:bottom-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            {audio.status === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{audio.label}</p>
            <p className="font-mono text-[11px] text-ink-muted tabular-nums">
              {audio.voiceName} ·{' '}
              {audio.status === 'loading'
                ? 'Loading…'
                : audio.status === 'paused'
                  ? `Paused ${formatTime(audio.currentTime)}`
                  : `${formatTime(audio.currentTime)}${audio.duration > 0 ? ` / ${formatTime(audio.duration)}` : ''}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {audio.status === 'playing' && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                pauseSpeech();
              }}
              aria-label="Pause playback"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-primary transition-colors hover:border-primary"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {audio.status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                resumeSpeech();
              }}
              aria-label="Resume playback"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-surface transition-colors hover:bg-primary-hover"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic('toggle');
              stopSpeech();
            }}
            aria-label="Stop playback"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-accent/40 bg-accent-soft px-3 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-surface"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Stop</span>
          </button>
        </div>
      </div>

      {/* Slim interactive scrub bar */}
      {audio.status !== 'loading' && audio.duration > 0 && (
        <button
          type="button"
          aria-label="Seek playback position"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            seekSpeech(pct);
          }}
          className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
        >
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-100"
            style={{ width: `${progressPct}%` }}
          />
        </button>
      )}
    </div>
  );
}
