import { DefaultSpeed, LanguageProfile, VoiceName } from '../types/curriculum';
import { loadVoicePrefs } from './cloudSync';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface SpeechResult {
  status: 'playing' | 'fallback' | 'error';
  message: string;
  rate?: number;
  voiceName?: VoiceName;
}

export interface AudioSnapshot {
  status: PlaybackStatus;
  label: string;
  voiceName: VoiceName;
  rate: number;
  currentTime: number;
  duration: number;
  message: string | null;
}

const audioCache = new Map<string, { base64: string; mime: string }>();
let activeAudioEl: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;
let activeRequestId = 0;

let snapshot: AudioSnapshot = {
  status: 'idle',
  label: '',
  voiceName: 'Kore',
  rate: 1.0,
  currentTime: 0,
  duration: 0,
  message: null,
};

const listeners = new Set<(next: AudioSnapshot) => void>();

function emitSnapshot(patch: Partial<AudioSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // ignore listener errors
    }
  });
}

export function getAudioSnapshot(): AudioSnapshot {
  return snapshot;
}

export function subscribeAudio(listener: (next: AudioSnapshot) => void): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

function cleanupActiveAudio(): void {
  if (activeAudioEl) {
    const el = activeAudioEl;
    activeAudioEl = null;
    try {
      el.ontimeupdate = null;
      el.onloadedmetadata = null;
      el.onended = null;
      el.onerror = null;
      el.onpause = null;
      el.onplay = null;
      el.pause();
      el.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

export function pauseSpeech(): void {
  if (activeAudioEl && !activeAudioEl.paused) {
    try {
      activeAudioEl.pause();
      emitSnapshot({
        status: 'paused',
        currentTime: activeAudioEl.currentTime || snapshot.currentTime,
        message: `Paused (${snapshot.voiceName})`,
      });
    } catch {
      // ignore
    }
    return;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        emitSnapshot({ status: 'paused', message: 'Paused' });
      }
    } catch {
      // ignore
    }
  }
}

export function resumeSpeech(): void {
  if (activeAudioEl && activeAudioEl.paused) {
    void activeAudioEl
      .play()
      .then(() => {
        emitSnapshot({
          status: 'playing',
          message: `Speaking with ${snapshot.voiceName} (${snapshot.rate <= 0.72 ? '0.65× slow' : 'normal speed'}).`,
        });
      })
      .catch(() => {
        emitSnapshot({
          status: 'error',
          message: 'Could not resume audio playback. Tap Listen to play again.',
        });
      });
    return;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        emitSnapshot({ status: 'playing', message: 'Resumed playback' });
      }
    } catch {
      // ignore
    }
  }
}

export function stopSpeech(): void {
  activeRequestId += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // ignore
    }
    activeAbortController = null;
  }

  cleanupActiveAudio();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  emitSnapshot({
    status: 'idle',
    label: '',
    currentTime: 0,
    duration: 0,
    message: null,
  });
}

export function seekSpeech(percent: number): void {
  if (!activeAudioEl || !Number.isFinite(activeAudioEl.duration) || activeAudioEl.duration <= 0) {
    return;
  }
  const clamped = Math.max(0, Math.min(1, percent));
  try {
    activeAudioEl.currentTime = activeAudioEl.duration * clamped;
    emitSnapshot({ currentTime: activeAudioEl.currentTime });
  } catch {
    // ignore
  }
}

/**
 * Play natural Gemini AI TTS using the user's selected narrator voice (from Settings).
 * Supports aborting in-flight requests via stopSpeech(), plus live pause/resume/progress.
 */
export async function speakWithGeminiVoice(
  text: string,
  language: LanguageProfile,
  options?: {
    phoneticHint?: string;
    voiceName?: VoiceName;
    rate?: number;
    defaultSpeed?: DefaultSpeed;
    onEnd?: () => void;
  }
): Promise<SpeechResult> {
  const cleanText = text.trim();
  if (!cleanText) {
    return { status: 'error', message: 'No text provided for playback.' };
  }

  const prefs = loadVoicePrefs();
  const voiceName = options?.voiceName ?? prefs.voiceName;
  const rate =
    options?.rate ??
    ((options?.defaultSpeed ?? prefs.defaultSpeed) === 'slow' ? 0.65 : 1.0);
  const isSlow = rate <= 0.72;
  const cacheKey = `${voiceName}|${isSlow ? 'slow' : 'normal'}|${cleanText}`;

  // Stop any current playback and invalidate previous pending request
  stopSpeech();
  const reqId = ++activeRequestId;
  const controller = new AbortController();
  activeAbortController = controller;

  emitSnapshot({
    status: 'loading',
    label: cleanText,
    voiceName,
    rate,
    currentTime: 0,
    duration: 0,
    message: `Preparing ${voiceName} voice…`,
  });

  try {
    let cached = audioCache.get(cacheKey);
    if (!cached) {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: cleanText,
          phoneticHint: options?.phoneticHint,
          voiceName,
          rate,
          languageId: language.id,
        }),
      });

      const data = await response.json();

      // Bail if user stopped or started a newer clip while fetching
      if (reqId !== activeRequestId) {
        return { status: 'fallback', voiceName, rate, message: 'Playback stopped.' };
      }

      if (!response.ok || !data?.audioBase64) {
        const msg =
          data?.error ??
          `Voice playback is unavailable right now. Practice aloud using the syllable guide.`;
        emitSnapshot({ status: 'idle', message: null, currentTime: 0, duration: 0, label: '' });
        return {
          status: 'fallback',
          voiceName,
          rate,
          message: msg,
        };
      }

      cached = {
        base64: data.audioBase64 as string,
        mime: (data.mimeType as string) || 'audio/wav',
      };
      audioCache.set(cacheKey, cached);
    }

    if (reqId !== activeRequestId) {
      return { status: 'fallback', voiceName, rate, message: 'Playback stopped.' };
    }

    if (activeAbortController === controller) {
      activeAbortController = null;
    }

    const audio = new Audio(`data:${cached.mime};base64,${cached.base64}`);
    audio.playbackRate = isSlow ? 0.85 : 1.0;
    activeAudioEl = audio;

    audio.onloadedmetadata = () => {
      if (activeAudioEl === audio) {
        emitSnapshot({
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        });
      }
    };

    audio.ontimeupdate = () => {
      if (activeAudioEl === audio) {
        emitSnapshot({
          currentTime: audio.currentTime || 0,
          duration: Number.isFinite(audio.duration) ? audio.duration : snapshot.duration,
        });
      }
    };

    audio.onended = () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        emitSnapshot({
          status: 'idle',
          label: '',
          currentTime: 0,
          duration: 0,
          message: null,
        });
      }
      options?.onEnd?.();
    };

    audio.onerror = () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        emitSnapshot({
          status: 'idle',
          label: '',
          currentTime: 0,
          duration: 0,
          message: null,
        });
      }
      options?.onEnd?.();
    };

    await audio.play();

    if (reqId !== activeRequestId) {
      cleanupActiveAudio();
      return { status: 'fallback', voiceName, rate, message: 'Playback stopped.' };
    }

    const playingMsg = `Speaking with ${voiceName} (${isSlow ? '0.65× slow' : 'normal speed'}).`;
    emitSnapshot({
      status: 'playing',
      voiceName,
      rate,
      message: playingMsg,
      duration: Number.isFinite(audio.duration) ? audio.duration : 0,
    });

    return {
      status: 'playing',
      voiceName,
      rate,
      message: playingMsg,
    };
  } catch (err) {
    if (controller.signal.aborted || reqId !== activeRequestId) {
      return { status: 'fallback', voiceName, rate, message: 'Playback stopped.' };
    }

    if (activeAbortController === controller) {
      activeAbortController = null;
    }

    const detail = err instanceof Error ? err.message : '';
    const msg = detail
      ? `Could not play ${voiceName}: ${detail}`
      : `Could not play AI voice audio. Use the syllable guide below to practice aloud.`;
    emitSnapshot({
      status: 'idle',
      label: '',
      currentTime: 0,
      duration: 0,
      message: null,
    });
    return {
      status: 'fallback',
      voiceName,
      rate,
      message: msg,
    };
  }
}

/**
 * Compatibility wrapper used across existing views — routes directly to Gemini AI TTS
 * with the active narrator voice saved in Settings.
 */
export function speakMayanPhrase(
  text: string,
  language: LanguageProfile,
  onEnd?: () => void,
  rate?: number,
  phoneticHint?: string,
  onStatus?: (result: SpeechResult) => void
): SpeechResult {
  const prefs = loadVoicePrefs();
  void speakWithGeminiVoice(text, language, { onEnd, rate, phoneticHint }).then((res) => {
    onStatus?.(res);
  });
  return {
    status: 'playing',
    voiceName: prefs.voiceName,
    rate: rate ?? (prefs.defaultSpeed === 'slow' ? 0.65 : 1.0),
    message: `Playing with ${prefs.voiceName} narrator…`,
  };
}
