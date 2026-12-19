import { User } from 'firebase/auth';
import { Cloud, CloudOff, Loader2, LogOut, Volume2, X } from 'lucide-react';
import { useState } from 'react';
import { DefaultSpeed, LanguageProfile, ThemeMode, VoiceName } from '../types/curriculum';
import { CloudUserPrefs, VOICE_OPTIONS } from '../utils/cloudSync';
import { loadHapticsEnabled, saveHapticsEnabled, triggerHaptic } from '../utils/haptics';
import { speakWithGeminiVoice } from '../utils/speech';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  language: LanguageProfile;
  prefs: CloudUserPrefs;
  onUpdatePrefs: (next: CloudUserPrefs) => void;
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  user: User | null;
  authReady: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function SettingsDrawer({
  open,
  onClose,
  language,
  prefs,
  onUpdatePrefs,
  themeMode,
  onChangeThemeMode,
  user,
  authReady,
  syncStatus,
  onSignIn,
  onSignOut,
}: SettingsDrawerProps) {
  const [previewingVoice, setPreviewingVoice] = useState<VoiceName | null>(null);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [hapticsEnabled, setHapticsEnabled] = useState(() => loadHapticsEnabled());

  if (!open) return null;

  async function handlePreview(voiceId: VoiceName) {
    setPreviewingVoice(voiceId);
    setPreviewMessage(null);
    const sample =
      language.id === 'yucatec'
        ? { text: 'Bix a beel?', phonetic: 'beesh ah BAYL' }
        : { text: "Ki' a wóol", phonetic: 'kee ah WOHL' };

    const res = await speakWithGeminiVoice(sample.text, language, {
      phoneticHint: sample.phonetic,
      voiceName: voiceId,
      rate: prefs.defaultSpeed === 'slow' ? 0.65 : 1.0,
      onEnd: () => setPreviewingVoice(null),
    });

    if (res.status !== 'playing') {
      setPreviewMessage(res.message);
      setPreviewingVoice(null);
    }
  }

  async function handleSignInClick() {
    setSigningIn(true);
    setAuthError(null);
    try {
      await onSignIn();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In could not complete. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-label="Settings and Account"
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">Settings &amp; Account</h2>
            <p className="text-xs text-ink-muted">Narrator voice &amp; cross-device sync</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto p-5">
          {/* Google Sign-In & Cloud Sync */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">Account &amp; Cloud Sync</h3>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                {user ? (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {syncStatus === 'syncing'
                      ? 'Syncing…'
                      : syncStatus === 'error'
                        ? 'Sync issue'
                        : 'Synced'}
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    Guest mode
                  </>
                )}
              </span>
            </div>

            <div className="rounded-xl border border-border bg-canvas p-4">
              {!authReady ? (
                <div className="flex items-center gap-2 text-sm text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Checking account…
                </div>
              ) : user ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {user.displayName ?? 'MayaAtlas Learner'}
                    </p>
                    <p className="text-xs text-ink-muted">{user.email}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Your XP, streaks, completed lessons, starred words, saved translations, and
                    narrator voice sync automatically across devices.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-ink-muted">
                    You can study freely as a guest on this device. Sign in with Google anytime to
                    back up your progress and merge it across devices.
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handleSignInClick()}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:opacity-60"
                  >
                    {signingIn && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Sign in with Google
                  </button>
                </div>
              )}

              {authError && (
                <p role="alert" className="mt-2.5 text-xs text-accent">
                  {authError}
                </p>
              )}
            </div>
          </section>

          {/* Narrator Voice Picker */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">App Narrator Voice (Google AI)</h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Choose a female or male voice character to read pronunciations, sentences, and
                translations aloud.
              </p>
            </div>

            <div className="space-y-2">
              {VOICE_OPTIONS.map((voice) => {
                const selected = prefs.voiceName === voice.id;
                const isPreviewing = previewingVoice === voice.id;
                return (
                  <div
                    key={voice.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                      selected
                        ? 'border-primary bg-primary-soft/60'
                        : 'border-border bg-canvas hover:border-border-strong'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdatePrefs({ ...prefs, voiceName: voice.id })}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-ink">{voice.label}</span>
                        <span className="text-xs text-ink-muted">· {voice.gender}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">{voice.description}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handlePreview(voice.id)}
                      aria-label={`Preview ${voice.label} voice`}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-primary hover:border-primary"
                    >
                      {isPreviewing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Preview
                    </button>
                  </div>
                );
              })}
            </div>

            {previewMessage && (
              <p role="status" className="text-xs text-accent">
                {previewMessage}
              </p>
            )}
          </section>

          {/* Default Speed */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-ink">Default Reading Speed</h3>
            <div className="grid grid-cols-2 gap-2">
              {(['normal', 'slow'] as DefaultSpeed[]).map((spd) => {
                const active = prefs.defaultSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      triggerHaptic('toggle');
                      onUpdatePrefs({ ...prefs, defaultSpeed: spd });
                    }}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary bg-primary text-surface'
                        : 'border-border bg-canvas text-ink hover:border-border-strong'
                    }`}
                  >
                    {spd === 'normal' ? 'Normal (1.0×)' : 'Slow (0.65×)'}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Appearance Theme */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-ink">Appearance</h3>
            <div className="grid grid-cols-3 gap-2">
              {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => {
                const active = themeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      triggerHaptic('toggle');
                      onChangeThemeMode(mode);
                    }}
                    className={`min-h-[42px] rounded-xl border px-2 py-2 text-sm font-medium capitalize transition-colors ${
                      active
                        ? 'border-primary bg-primary text-surface'
                        : 'border-border bg-canvas text-ink hover:border-border-strong'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Mobile Haptics */}
          <section className="flex items-center justify-between gap-4 rounded-xl border border-border bg-canvas p-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Mobile Haptics</h3>
              <p className="text-xs text-ink-muted">Subtle vibration feedback on taps and quizzes</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hapticsEnabled}
              onClick={() => {
                const next = !hapticsEnabled;
                setHapticsEnabled(next);
                saveHapticsEnabled(next);
                if (next) triggerHaptic('success');
              }}
              className={`min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                hapticsEnabled
                  ? 'border-primary bg-primary text-surface'
                  : 'border-border bg-surface text-ink-muted'
              }`}
            >
              {hapticsEnabled ? 'On' : 'Off'}
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}
