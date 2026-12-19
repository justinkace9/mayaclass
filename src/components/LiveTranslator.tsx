import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Globe,
  HelpCircle,
  History,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getAllVocabForLanguage } from '../data/curriculum';
import {
  DICTIONARY_CATEGORIES,
  DictionaryEntry,
  getUnifiedDictionary,
} from '../data/mayanDictionary';
import { LanguageProfile, VocabItem } from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';
import {
  AudioSnapshot,
  getAudioSnapshot,
  pauseSpeech,
  resumeSpeech,
  seekSpeech,
  speakMayanPhrase,
  stopSpeech,
  subscribeAudio,
} from '../utils/speech';
import {
  detectDirection,
  evaluatePronunciation,
  GOOGLE_TRANSLATE_LANGUAGE_CODES,
  loadAutoTranslateVoice,
  loadMicLang,
  loadTranslationHistory,
  MicLanguageCode,
  MorphemeChip,
  PronunciationFeedback,
  saveAutoTranslateVoice,
  saveMicLang,
  saveTranslationHistory,
  searchDictionary,
  TranslateDirection,
  translateLocally,
  translateWithGemini,
  translateWithGoogle,
  TranslationResult,
} from '../utils/translator';
import { CharacterHelperBar } from './CharacterHelperBar';
import { CognateBridge } from './CognateBridge';

interface LiveTranslatorProps {
  language: LanguageProfile;
  savedTranslations: VocabItem[];
  onSaveTranslation: (item: VocabItem) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function LiveTranslator({
  language,
  savedTranslations,
  onSaveTranslation,
}: LiveTranslatorProps) {
  const [direction, setDirection] = useState<TranslateDirection>('auto');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [selectedMorpheme, setSelectedMorpheme] = useState<MorphemeChip | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Hybrid Google Translate auto-compare state
  const [gtState, setGtState] = useState<{
    status: 'idle' | 'loading' | 'ready' | 'unsupported' | 'error';
    sourceText: string;
    translatedText: string;
    direction: 'en-to-mayan' | 'mayan-to-en';
    sourceEngine?: 'cloud-api' | 'web-fallback';
    languageCode?: string;
    cached?: boolean;
    message?: string;
  }>({
    status: 'idle',
    sourceText: '',
    translatedText: '',
    direction: 'en-to-mayan',
  });

  // Voice input state (fixed explicit EN/ES selector + interim streaming + optional auto-translate)
  const [micLang, setMicLang] = useState<MicLanguageCode>(() => loadMicLang());
  const [autoTranslateVoice, setAutoTranslateVoice] = useState<boolean>(() =>
    loadAutoTranslateVoice()
  );
  const [isListeningInput, setIsListeningInput] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Global audio subscription for inline Pause / Resume / Stop & scrub bar
  const [audioSnap, setAudioSnap] = useState<AudioSnapshot>(() => getAudioSnapshot());
  const [audioNotice, setAudioNotice] = useState<{
    status: 'playing' | 'fallback';
    message: string;
  } | null>(null);

  // Pronunciation coach state
  const [isPracticing, setIsPracticing] = useState(false);
  const [pronFeedback, setPronFeedback] = useState<PronunciationFeedback | null>(null);

  // Drawers
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<TranslationResult[]>(() => loadTranslationHistory());
  const [dictOpen, setDictOpen] = useState(false);
  const [dictQuery, setDictQuery] = useState('');
  const [dictCategory, setDictCategory] = useState<string>('All');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dictSearchRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const speechPrefixRef = useRef('');
  const finalTranscriptRef = useRef('');
  const latestTranscriptRef = useRef('');
  const gtAbortRef = useRef<AbortController | null>(null);

  const starterExamples = getAllVocabForLanguage(language.id).slice(0, 4);
  const totalDictCount = useMemo(
    () => getUnifiedDictionary(language.id, savedTranslations).length,
    [language.id, savedTranslations]
  );
  const filteredDictEntries = useMemo(
    () => searchDictionary(language.id, dictQuery, dictCategory, savedTranslations),
    [language.id, dictQuery, dictCategory, savedTranslations]
  );

  useEffect(() => subscribeAudio(setAudioSnap), []);

  useEffect(() => {
    saveTranslationHistory(history);
  }, [history]);

  useEffect(() => {
    saveMicLang(micLang);
  }, [micLang]);

  useEffect(() => {
    saveAutoTranslateVoice(autoTranslateVoice);
  }, [autoTranslateVoice]);

  useEffect(() => {
    return () => {
      if (gtAbortRef.current) {
        gtAbortRef.current.abort();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Reset coaching output when user switches language
  useEffect(() => {
    if (gtAbortRef.current) {
      gtAbortRef.current.abort();
      gtAbortRef.current = null;
    }
    setResult(null);
    setSelectedMorpheme(null);
    setPronFeedback(null);
    setAudioNotice(null);
    setErrorMessage(null);
    setStatusMessage(null);
    setGtState({
      status: 'idle',
      sourceText: '',
      translatedText: '',
      direction: 'en-to-mayan',
    });
  }, [language.id]);

  function pushToHistory(entry: TranslationResult) {
    setHistory((prev) => {
      const deduped = prev.filter(
        (item) =>
          !(
            item.sourceText.toLowerCase() === entry.sourceText.toLowerCase() &&
            item.languageId === entry.languageId &&
            item.engine === entry.engine
          )
      );
      return [entry, ...deduped].slice(0, 25);
    });
  }

  function handleInsertChar(char: string) {
    const el = textareaRef.current;
    if (!el) {
      setInputText((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? inputText.length;
    const end = el.selectionEnd ?? inputText.length;
    const next = inputText.slice(0, start) + char + inputText.slice(end);
    setInputText(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + char.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function handleInsertDictChar(char: string) {
    const el = dictSearchRef.current;
    if (!el) {
      setDictQuery((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? dictQuery.length;
    const end = el.selectionEnd ?? dictQuery.length;
    const next = dictQuery.slice(0, start) + char + dictQuery.slice(end);
    setDictQuery(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + char.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function runGoogleCompare(text: string) {
    if (gtAbortRef.current) {
      gtAbortRef.current.abort();
      gtAbortRef.current = null;
    }

    const code = GOOGLE_TRANSLATE_LANGUAGE_CODES[language.id];
    const resolvedDir = detectDirection(text, language.id, direction, savedTranslations);

    if (!code) {
      setGtState({
        status: 'unsupported',
        sourceText: text,
        translatedText: '',
        direction: resolvedDir,
        message: `Google Translate does not currently list ${language.shortName}. Showing the verified offline dictionary and AI linguistic coach.`,
      });
      return;
    }

    const controller = new AbortController();
    gtAbortRef.current = controller;

    setGtState({
      status: 'loading',
      sourceText: text,
      translatedText: '',
      direction: resolvedDir,
      languageCode: code,
    });

    const gtRes = await translateWithGoogle(
      text,
      language.id,
      direction,
      controller.signal,
      savedTranslations
    );

    if (controller.signal.aborted || gtRes.error === 'aborted') {
      return;
    }

    if (!gtRes.supported) {
      setGtState({
        status: 'unsupported',
        sourceText: text,
        translatedText: '',
        direction: resolvedDir,
        message:
          gtRes.reason ??
          `Google Translate does not currently support ${language.shortName}.`,
      });
      return;
    }

    if (gtRes.error || !gtRes.translatedText) {
      setGtState({
        status: 'error',
        sourceText: text,
        translatedText: '',
        direction: resolvedDir,
        languageCode: code,
        message:
          gtRes.error ??
          'Google Translate is temporarily unavailable. Your offline dictionary match is ready.',
      });
      return;
    }

    setGtState({
      status: 'ready',
      sourceText: text,
      translatedText: gtRes.translatedText,
      direction: resolvedDir,
      sourceEngine: gtRes.sourceEngine,
      languageCode: gtRes.languageCode ?? code,
      cached: gtRes.cached,
    });
  }

  function handleTranslateLocal(sourceOverride?: string, method: 'text' | 'voice' = 'text') {
    const text = (sourceOverride ?? inputText).trim();
    if (!text) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setAudioNotice(null);
    setPronFeedback(null);
    setSelectedMorpheme(null);

    const local = translateLocally(text, language.id, direction, method, savedTranslations);
    if (local) {
      setResult(local);
      pushToHistory(local);
      setStatusMessage(null);
    } else {
      setResult(null);
      setStatusMessage(
        GOOGLE_TRANSLATE_LANGUAGE_CODES[language.id]
          ? `No exact entry in the offline ${language.shortName} dictionary (${totalDictCount} entries). Checking Google Translate live below—or tap "Enhance with AI" for syllable coaching.`
          : `No close match found in the offline ${language.shortName} dictionary (${totalDictCount} entries). Click "Enhance with AI" to translate open-ended sentences, or browse the Dictionary.`
      );
    }

    void runGoogleCompare(text);
  }

  function handleSelectDictionaryEntry(entry: DictionaryEntry, closeDrawer = false) {
    triggerHaptic('tap');
    setInputText(entry.mayan);
    const local = translateLocally(
      entry.mayan,
      language.id,
      'mayan-to-en',
      'text',
      savedTranslations
    );
    if (local) {
      setResult(local);
      pushToHistory(local);
      setStatusMessage(null);
      setErrorMessage(null);
      setSelectedMorpheme(null);
      setPronFeedback(null);
    }
    if (closeDrawer) {
      setDictOpen(false);
    }
  }

  async function handleTranslateWithAi(gtHintOverride?: string) {
    const text = inputText.trim();
    if (!text || isAiLoading) return;

    setIsAiLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    setAudioNotice(null);
    setPronFeedback(null);
    setSelectedMorpheme(null);

    const activeGtHint =
      gtHintOverride ??
      (gtState.status === 'ready' &&
      gtState.sourceText.trim().toLowerCase() === text.toLowerCase()
        ? gtState.translatedText
        : undefined);

    const { result: aiResult, error } = await translateWithGemini(
      text,
      language.id,
      direction,
      'text',
      savedTranslations,
      activeGtHint
    );
    setIsAiLoading(false);

    if (error || !aiResult) {
      setErrorMessage(error ?? 'Unable to complete AI translation right now.');
      return;
    }

    setResult(aiResult);
    pushToHistory(aiResult);
  }

  function handleSaveGoogleResult() {
    if (gtState.status !== 'ready' || !gtState.translatedText) return;
    triggerHaptic('toggle');
    const isMayanToEn = gtState.direction === 'mayan-to-en';
    const mayanText = isMayanToEn ? gtState.sourceText : gtState.translatedText;
    const englishText = isMayanToEn ? gtState.translatedText : gtState.sourceText;
    onSaveTranslation({
      id: `saved-gt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      languageId: language.id,
      level: 1,
      unitId: `${language.id}-saved`,
      lessonId: 'google-translate-saved',
      mayan: mayanText,
      english: englishText,
      pronunciation: 'Tap Listen or Enhance with AI for syllables',
      stressHint: '',
      literalBreakdown: [{ part: mayanText, gloss: englishText }],
      exampleMayan: mayanText,
      exampleEnglish: englishText,
      category: 'Google Translate',
    });
  }

  function handleListenGoogleResult() {
    if (gtState.status !== 'ready' || !gtState.translatedText) return;
    const speakText =
      gtState.direction === 'mayan-to-en' ? gtState.sourceText : gtState.translatedText;
    triggerHaptic('tap');
    speakMayanPhrase(speakText, language, undefined, 0.95);
  }

  function startSpeechRecognition(purpose: 'input' | 'pronunciation') {
    setMicError(null);
    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();

    if (!SpeechRecognitionCtor) {
      setMicError(
        'Voice input is not supported in this browser. Try Chrome, Edge, or Safari, or type using the helper bar above.'
      );
      return;
    }

    // Toggle off if already recording
    if (recognitionRef.current) {
      triggerHaptic('tap');
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      return;
    }

    // Stop any audio playback before listening
    if (audioSnap.status !== 'idle') {
      stopSpeech();
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      // Fixed: always respect explicit EN/ES mic language selector for input dictation
      // (previously Auto-Detect forced es-MX when Yucatec was selected).
      recognition.lang =
        purpose === 'input'
          ? micLang
          : language.speechCodes[0] === 'yua'
            ? 'es-MX'
            : 'en-US';
      recognition.interimResults = purpose === 'input';
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      speechPrefixRef.current = purpose === 'input' ? inputText.trim() : '';
      finalTranscriptRef.current = '';
      latestTranscriptRef.current = '';

      recognition.onresult = (event) => {
        if (purpose === 'pronunciation') {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
          if (transcript && result) {
            const evaluated = evaluatePronunciation(
              transcript,
              result.mayanText,
              result.phoneticGuide
            );
            setPronFeedback(evaluated);
          }
          return;
        }

        let finalChunk = '';
        let interimChunk = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res?.[0]?.transcript ?? '';
          if (res.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += text;
          }
        }

        const cleanFinal = finalChunk.trim();
        const cleanInterim = interimChunk.trim();
        if (cleanFinal) {
          finalTranscriptRef.current = cleanFinal;
        }

        const spoken = [cleanFinal, cleanInterim].filter(Boolean).join(' ').trim();
        latestTranscriptRef.current = spoken;

        if (spoken) {
          const combined = speechPrefixRef.current
            ? `${speechPrefixRef.current} ${spoken}`
            : spoken;
          setInputText(combined);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(
            'Microphone access was denied. Enable microphone permission in your browser settings to use Tap to Speak.'
          );
        } else if (event.error === 'no-speech') {
          setMicError(
            'No speech was detected. Tap the microphone and speak clearly close to your device.'
          );
        } else if (event.error !== 'aborted') {
          setMicError('Voice recognition could not complete. Please try again or type your phrase.');
        }
      };

      recognition.onend = () => {
        const captured = (finalTranscriptRef.current || latestTranscriptRef.current).trim();
        recognitionRef.current = null;
        setIsListeningInput(false);
        setIsPracticing(false);

        if (purpose === 'input' && captured && autoTranslateVoice) {
          const combined = speechPrefixRef.current
            ? `${speechPrefixRef.current} ${captured}`
            : captured;
          handleTranslateLocal(combined, 'voice');
        }
      };

      recognitionRef.current = recognition;
      triggerHaptic('tap');
      if (purpose === 'input') {
        setIsListeningInput(true);
      } else {
        setIsPracticing(true);
      }
      recognition.start();
    } catch {
      setMicError('Could not start the microphone. Check browser permissions and try again.');
      setIsListeningInput(false);
      setIsPracticing(false);
    }
  }

  function handlePlayback(rate: number) {
    if (!result) return;
    triggerHaptic('tap');
    const res = speakMayanPhrase(
      result.mayanText,
      language,
      () => setAudioNotice(null),
      rate,
      result.phoneticGuide,
      (finalRes) =>
        setAudioNotice(
          finalRes.status === 'fallback' && finalRes.message !== 'Playback stopped.'
            ? { status: 'fallback', message: finalRes.message }
            : null
        )
    );
    if (res.status === 'fallback') {
      setAudioNotice({ status: 'fallback', message: res.message });
    } else {
      setAudioNotice(null);
    }
  }

  function handleSaveCurrentResult() {
    if (!result) return;
    triggerHaptic('toggle');
    const newItem: VocabItem = {
      id: `saved-${result.id}`,
      languageId: result.languageId,
      level: 1,
      unitId: `${result.languageId}-saved`,
      lessonId: 'translator-saved',
      mayan: result.mayanText,
      english: result.englishText,
      pronunciation: result.phoneticGuide,
      stressHint: result.coachingTip,
      literalBreakdown: result.morphemeBreakdown.map((m) => ({
        part: m.part,
        gloss: m.gloss,
      })),
      exampleMayan: result.mayanText,
      exampleEnglish: result.englishText,
      category: 'Saved Translation',
      cognateId: result.cognateId,
    };
    onSaveTranslation(newItem);
  }

  function handleSaveDictionaryEntry(entry: DictionaryEntry) {
    triggerHaptic('toggle');
    const newItem: VocabItem = {
      id: `saved-dict-${entry.id}`,
      languageId: entry.languageId,
      level: 1,
      unitId: `${entry.languageId}-saved`,
      lessonId: 'dictionary-saved',
      mayan: entry.mayan,
      english: entry.english,
      pronunciation: entry.pronunciation,
      stressHint: entry.stressHint ?? '',
      literalBreakdown: entry.literalBreakdown ?? [{ part: entry.mayan, gloss: entry.english }],
      exampleMayan: entry.exampleMayan ?? entry.mayan,
      exampleEnglish: entry.exampleEnglish ?? entry.english,
      category: entry.category,
      cognateId: entry.cognateId,
    };
    onSaveTranslation(newItem);
  }

  const isAlreadySaved = Boolean(
    result &&
      savedTranslations.some(
        (s) =>
          s.languageId === result.languageId &&
          s.mayan.toLowerCase() === result.mayanText.toLowerCase()
      )
  );

  const isCurrentResultAudioActive =
    Boolean(result) &&
    audioSnap.status !== 'idle' &&
    audioSnap.label === result?.mayanText;

  const progressPct =
    audioSnap.duration > 0
      ? Math.min(100, Math.max(0, (audioSnap.currentTime / audioSnap.duration) * 100))
      : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header Row */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium text-ink-muted">
            {language.name} · {language.branch} · Offline Dictionary &amp; AI Coach
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Translate &amp; Practice Aloud
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
            Instant offline lookup across {totalDictCount} {language.shortName} words and phrases
            with grounded AI enhancement, syllable guides, and full audio controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setDictOpen(true);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Dictionary</span>
            <span className="font-mono text-xs text-ink-muted tabular-nums">({totalDictCount})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setHistoryOpen(true);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <History className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>History</span>
            <span className="font-mono text-xs text-ink-muted tabular-nums">({history.length})</span>
          </button>
        </div>
      </section>

      {/* Two-Way Input Panel */}
      <section className="mt-7 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        {/* Direction Toggle + Fixed Tap-to-Speak Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Translation direction"
            className="inline-flex flex-wrap items-center rounded-xl border border-border bg-surface-muted/70 p-1"
          >
            {(
              [
                { id: 'auto', label: 'Auto-Detect' },
                { id: 'en-to-mayan', label: `English → ${language.shortName}` },
                { id: 'mayan-to-en', label: `${language.shortName} → English` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={direction === opt.id}
                onClick={() => setDirection(opt.id)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  direction === opt.id
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Explicit Mic Language Switch (fixes English vs Spanish recognition bug) */}
            <div
              role="group"
              aria-label="Microphone dictation language"
              className="inline-flex items-center rounded-xl border border-border bg-canvas p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setMicLang('en-US')}
                aria-pressed={micLang === 'en-US'}
                className={`rounded-lg px-2.5 py-1.5 transition-colors ${
                  micLang === 'en-US'
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setMicLang('es-MX')}
                aria-pressed={micLang === 'es-MX'}
                className={`rounded-lg px-2.5 py-1.5 transition-colors ${
                  micLang === 'es-MX'
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                ES
              </button>
            </div>

            <button
              type="button"
              onClick={() => startSpeechRecognition('input')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isListeningInput
                  ? 'border-accent bg-accent text-surface'
                  : 'border-border-strong bg-canvas text-primary hover:border-primary hover:bg-primary-soft'
              }`}
            >
              {isListeningInput ? (
                <>
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    <span className="h-3 w-0.5 animate-pulse rounded-full bg-surface" />
                    <span className="h-4 w-0.5 animate-pulse rounded-full bg-surface" />
                    <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-surface" />
                  </span>
                  <span>Listening ({micLang === 'en-US' ? 'EN' : 'ES'})… Stop</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>Tap to Speak</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Auto-translate voice option */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <label className="inline-flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={autoTranslateVoice}
              onChange={(e) => setAutoTranslateVoice(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong accent-primary"
            />
            <span>Auto-translate when voice dictation finishes</span>
          </label>
          {isListeningInput && (
            <span className="font-mono text-accent">
              Streaming live into text box…
            </span>
          )}
        </div>

        {/* Mayan Character Helper Bar */}
        <div className="mt-3">
          <CharacterHelperBar
            onInsert={handleInsertChar}
            label="Mayan glottal stop & tone helper bar"
          />
        </div>

        {/* Multi-line Input */}
        <textarea
          ref={textareaRef}
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              handleTranslateLocal();
            }
          }}
          placeholder={`Type or speak a word, phrase, or sentence in English or ${language.name}…`}
          className="mt-3 w-full resize-y rounded-xl border border-border-strong bg-canvas px-4 py-3 text-base text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        {/* Quick Examples + Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-ink-muted">Try:</span>
            {starterExamples.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setInputText(ex.mayan);
                  handleTranslateLocal(ex.mayan, 'text');
                }}
                className="rounded-lg border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-primary hover:text-primary"
              >
                {ex.mayan}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {inputText && (
              <button
                type="button"
                onClick={() => setInputText('')}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-border bg-canvas px-3 py-2 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              disabled={!inputText.trim() || isAiLoading}
              onClick={() => void handleTranslateWithAi()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border-strong bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isAiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
              Enhance with AI
            </button>

            <button
              type="button"
              disabled={!inputText.trim()}
              onClick={() => handleTranslateLocal()}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-primary px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              Translate
            </button>
          </div>
        </div>

        {/* Notices / Errors */}
        {micError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent/35 bg-accent-soft/75 px-4 py-3 text-xs leading-relaxed text-ink"
          >
            <MicOff className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{micError}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/55 px-4 py-3 text-xs leading-relaxed text-ink"
          >
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent/35 bg-accent-soft/75 px-4 py-3 text-xs leading-relaxed text-ink"
          >
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </section>

      {/* Live Google Translate Auto-Compare Card */}
      {gtState.status !== 'idle' && (
        <section
          aria-label="Google Translate live comparison"
          className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-canvas/70 px-5 py-2.5 sm:px-6">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="font-medium text-ink">
                {gtState.sourceEngine === 'cloud-api'
                  ? 'Google Cloud Translation'
                  : 'Google Translate'}
              </span>
              {gtState.languageCode && (
                <>
                  <span aria-hidden="true" className="text-border-strong">
                    ·
                  </span>
                  <span className="font-mono">{gtState.languageCode}</span>
                </>
              )}
              {gtState.status === 'ready' && result && (
                <>
                  <span aria-hidden="true" className="text-border-strong">
                    ·
                  </span>
                  <span>
                    {gtState.translatedText.trim().toLowerCase() ===
                    result.primaryTranslation.trim().toLowerCase()
                      ? 'Matches dictionary'
                      : 'Side-by-side compare'}
                  </span>
                </>
              )}
              {gtState.cached && (
                <>
                  <span aria-hidden="true" className="text-border-strong">
                    ·
                  </span>
                  <span>Cached</span>
                </>
              )}
            </div>

            {gtState.status === 'error' && (
              <button
                type="button"
                onClick={() => void runGoogleCompare(gtState.sourceText || inputText.trim())}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            )}
          </div>

          <div className="px-5 py-4 sm:px-6">
            {gtState.status === 'loading' && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
                  <span>Checking Google Translate ({gtState.languageCode})…</span>
                </div>
                <div className="h-6 w-2/3 animate-pulse rounded-lg bg-surface-muted" />
              </div>
            )}

            {gtState.status === 'unsupported' && (
              <p className="text-xs leading-relaxed text-ink-muted">{gtState.message}</p>
            )}

            {gtState.status === 'error' && (
              <p className="text-xs leading-relaxed text-ink-muted">{gtState.message}</p>
            )}

            {gtState.status === 'ready' && (() => {
              const gtMayanText =
                gtState.direction === 'mayan-to-en'
                  ? gtState.sourceText
                  : gtState.translatedText;
              const gtIsSaved = savedTranslations.some(
                (s) =>
                  s.languageId === language.id &&
                  s.mayan.toLowerCase() === gtMayanText.toLowerCase()
              );
              const gtIsAudioActive =
                audioSnap.status !== 'idle' && audioSnap.label === gtMayanText;

              return (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                      {gtState.translatedText}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Spoken aloud using MayaAtlas narrator voice (Google Translate audio is unavailable for Mayan).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleListenGoogleResult}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-surface transition-colors hover:bg-primary-hover sm:text-sm"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      Listen
                    </button>

                    {gtIsAudioActive && (
                      <>
                        <button
                          type="button"
                          disabled={audioSnap.status === 'loading'}
                          onClick={() => {
                            triggerHaptic('tap');
                            if (audioSnap.status === 'paused') resumeSpeech();
                            else pauseSpeech();
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-primary/40 bg-primary-soft px-3 py-2 text-xs font-medium text-primary hover:bg-primary/15 disabled:opacity-50"
                        >
                          {audioSnap.status === 'paused' ? (
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          ) : (
                            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          )}
                          {audioSnap.status === 'paused' ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic('tap');
                            stopSpeech();
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-accent/45 bg-accent-soft px-3 py-2 text-xs font-medium text-accent hover:bg-accent/15"
                        >
                          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                          Stop
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      disabled={gtIsSaved}
                      onClick={handleSaveGoogleResult}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        gtIsSaved
                          ? 'border-primary/30 bg-primary-soft text-primary'
                          : 'border-border-strong bg-canvas text-ink hover:border-accent hover:text-accent'
                      }`}
                    >
                      {gtIsSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          Save
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isAiLoading}
                      onClick={() => void handleTranslateWithAi(gtState.translatedText)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-45"
                    >
                      {isAiLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      )}
                      Coach with AI
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* Deep Translation & Coaching Output Card */}
      {result && (
        <section className="mt-7 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            {/* Result Top Strip (unboxed clean metadata) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-canvas/70 px-5 py-3 sm:px-6">
              <div className="text-xs text-ink-muted">
                <span>
                  {result.direction === 'mayan-to-en'
                    ? `${language.shortName} → English`
                    : `English → ${language.shortName}`}
                </span>
                <span aria-hidden="true" className="mx-2 text-border-strong">
                  ·
                </span>
                <span className="font-mono">
                  {result.engine === 'gemini'
                    ? 'AI-enhanced'
                    : result.confidence === 'exact'
                      ? 'Exact dictionary match'
                      : result.confidence === 'close'
                        ? 'Close dictionary match'
                        : 'Word-by-word roots'}
                </span>
                {result.sourceRef && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-border-strong">
                      ·
                    </span>
                    <span>{result.sourceRef}</span>
                  </>
                )}
                {result.inputMethod === 'voice' && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-border-strong">
                      ·
                    </span>
                    <span>Voice input</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveCurrentResult}
                disabled={isAlreadySaved}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isAlreadySaved
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-border bg-surface text-ink hover:border-accent hover:text-accent'
                }`}
              >
                {isAlreadySaved ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    Save to Vocabulary Bank
                  </>
                )}
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {/* Primary Translation */}
              <p className="text-xs font-medium text-ink-muted">Primary translation</p>
              <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                {result.primaryTranslation}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {result.direction === 'mayan-to-en' ? result.mayanText : result.englishText}
              </p>

              {/* Playback Controls: Listen Normal / Slow + Live Pause / Resume / Stop */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePlayback(0.95)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Listen Normal
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayback(0.65)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary-soft"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Listen Slow (0.65×)
                </button>

                {isCurrentResultAudioActive && (
                  <>
                    <button
                      type="button"
                      disabled={audioSnap.status === 'loading'}
                      onClick={() => {
                        triggerHaptic('tap');
                        if (audioSnap.status === 'paused') {
                          resumeSpeech();
                        } else {
                          pauseSpeech();
                        }
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-primary/40 bg-primary-soft px-3.5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/15 disabled:opacity-50"
                    >
                      {audioSnap.status === 'loading' ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : audioSnap.status === 'paused' ? (
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                      )}
                      {audioSnap.status === 'loading'
                        ? 'Loading…'
                        : audioSnap.status === 'paused'
                          ? 'Resume'
                          : 'Pause'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        stopSpeech();
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-accent/45 bg-accent-soft px-3.5 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent/15"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      Stop
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => startSpeechRecognition('pronunciation')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    isPracticing
                      ? 'border-accent bg-accent text-surface'
                      : 'border-accent/40 bg-accent-soft text-accent hover:bg-accent/15'
                  }`}
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  {isPracticing ? 'Listening… say the phrase' : 'Test My Pronunciation'}
                </button>
              </div>

              {/* Inline Audio Progress Scrub Bar */}
              {isCurrentResultAudioActive && audioSnap.duration > 0 && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {formatTime(audioSnap.currentTime)}
                  </span>
                  <button
                    type="button"
                    aria-label="Seek translation audio"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pct = (e.clientX - rect.left) / rect.width;
                      seekSpeech(pct);
                    }}
                    className="relative h-2 flex-1 cursor-pointer overflow-hidden rounded-full bg-surface-muted"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-100"
                      style={{ width: `${progressPct}%` }}
                    />
                  </button>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {formatTime(audioSnap.duration)}
                  </span>
                </div>
              )}

              {audioNotice && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-accent-soft/60 px-4 py-3 text-xs leading-relaxed text-ink"
                >
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{audioNotice.message}</span>
                </div>
              )}

              {/* Pronunciation Feedback Panel */}
              {pronFeedback && (
                <div
                  role="status"
                  className={`mt-4 rounded-xl border p-4 text-sm ${
                    pronFeedback.score >= 70
                      ? 'border-primary/30 bg-primary-soft/75 text-primary'
                      : 'border-accent/35 bg-accent-soft/70 text-ink'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{pronFeedback.headline}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      Match: {pronFeedback.score}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Heard:{' '}
                    <span className="font-mono text-ink">&ldquo;{pronFeedback.transcript}&rdquo;</span>
                  </p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink">
                    {pronFeedback.tips.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Phonetic & Syllable Guide */}
              <div className="mt-6 border-t border-border pt-5">
                <p className="text-xs font-medium text-ink-muted">
                  Phonetic &amp; syllable pronunciation guide
                </p>
                <p className="font-mono mt-1.5 text-base font-medium text-ink">
                  {result.phoneticGuide}
                </p>
                {result.syllables.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {result.syllables.map((syl, idx) => (
                      <span
                        key={`${syl}-${idx}`}
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                          syl === syl.toUpperCase() && syl.length > 1
                            ? 'border-accent/40 bg-accent-soft font-semibold text-accent'
                            : 'border-border bg-canvas text-ink-muted'
                        }`}
                      >
                        {syl}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                  {result.coachingTip}
                </p>
              </div>

              {/* Interactive Word-by-Word / Morpheme Chips */}
              {result.morphemeBreakdown.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="text-xs font-medium text-ink-muted">
                    Word-by-word &amp; morpheme breakdown (tap a piece to inspect)
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {result.morphemeBreakdown.map((chip, idx) => {
                      const isActive =
                        selectedMorpheme?.part === chip.part &&
                        selectedMorpheme?.gloss === chip.gloss;
                      return (
                        <button
                          key={`${chip.part}-${idx}`}
                          type="button"
                          onClick={() => setSelectedMorpheme(isActive ? null : chip)}
                          className={`rounded-xl border px-3.5 py-2 text-left transition-colors ${
                            isActive
                              ? 'border-primary bg-primary-soft text-primary'
                              : 'border-border bg-canvas text-ink hover:border-border-strong'
                          }`}
                        >
                          <p className="font-mono text-sm font-semibold">{chip.part}</p>
                          <p className="text-[11px] text-ink-muted">{chip.gloss}</p>
                        </button>
                      );
                    })}
                  </div>
                  {selectedMorpheme && (
                    <p className="mt-3 text-xs text-ink-muted">
                      <span className="font-mono font-semibold text-primary">
                        {selectedMorpheme.part}
                      </span>{' '}
                      — {selectedMorpheme.role ?? 'Morpheme'} meaning{' '}
                      <span className="font-medium text-ink">
                        &ldquo;{selectedMorpheme.gloss}&rdquo;
                      </span>
                      .
                    </p>
                  )}
                </div>
              )}

              {/* Closest Dictionary Matches */}
              {result.alternateMatches && result.alternateMatches.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="text-xs font-medium text-ink-muted">
                    Closest dictionary matches
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {result.alternateMatches.map((alt) => (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => handleSelectDictionaryEntry(alt)}
                        className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-left text-xs transition-colors hover:border-primary hover:bg-primary-soft"
                      >
                        <span className="font-semibold text-primary">{alt.mayan}</span>
                        <span className="mx-1.5 text-border-strong">·</span>
                        <span className="text-ink-muted">{alt.english}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Cross-Dialect Cognate Note */}
              {result.cognateNote && (
                <div className="mt-6 rounded-xl bg-canvas px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
                  <p className="font-semibold text-ink">Cross-dialect cognate note</p>
                  <p className="mt-1">{result.cognateNote}</p>
                </div>
              )}
            </div>
          </div>

          <CognateBridge key={result.id} cognateId={result.cognateId} />
        </section>
      )}

      {/* Slide-Over Offline Dictionary Browser Drawer */}
      {dictOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-[1px]"
          onClick={() => setDictOpen(false)}
        >
          <aside
            role="dialog"
            aria-label={`${language.shortName} offline dictionary`}
            className="flex h-full w-full max-w-lg flex-col border-l border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {language.shortName} Offline Dictionary
                </h2>
                <p className="text-xs text-ink-muted">
                  {filteredDictEntries.length} of {totalDictCount} entries · works offline
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDictOpen(false)}
                aria-label="Close dictionary drawer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 border-b border-border bg-canvas/50 p-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  ref={dictSearchRef}
                  type="search"
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  placeholder={`Search English or ${language.shortName}…`}
                  className="w-full rounded-xl border border-border-strong bg-surface py-2.5 pr-3 pl-10 text-sm text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <CharacterHelperBar
                onInsert={handleInsertDictChar}
                label="Quick Mayan characters"
              />

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {DICTIONARY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDictCategory(cat)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      dictCategory === cat
                        ? 'border-primary bg-primary text-surface'
                        : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {filteredDictEntries.length === 0 ? (
                <div className="rounded-xl border border-border bg-canvas px-5 py-10 text-center">
                  <p className="font-display text-lg font-semibold text-ink">No matching entries</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Try clearing the category filter or searching without accents/apostrophes.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredDictEntries.map((entry) => {
                    const saved = savedTranslations.some(
                      (s) =>
                        s.languageId === entry.languageId &&
                        s.mayan.toLowerCase() === entry.mayan.toLowerCase()
                    );
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-border bg-canvas p-3.5 transition-colors hover:border-border-strong"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-base font-semibold text-primary">
                              {entry.mayan}
                            </p>
                            <p className="text-sm text-ink">{entry.english}</p>
                            <p className="mt-1 font-mono text-[11px] text-ink-muted">
                              {entry.pronunciation} · {entry.category} · {entry.sourceRef}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('tap');
                                speakMayanPhrase(
                                  entry.mayan,
                                  language,
                                  undefined,
                                  0.95,
                                  entry.pronunciation
                                );
                              }}
                              aria-label={`Listen to ${entry.mayan}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary hover:border-primary"
                            >
                              <Volume2 className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              disabled={saved}
                              onClick={() => handleSaveDictionaryEntry(entry)}
                              aria-label={saved ? `${entry.mayan} saved` : `Save ${entry.mayan}`}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                                saved
                                  ? 'border-primary/30 bg-primary-soft text-primary'
                                  : 'border-border bg-surface text-ink-muted hover:border-accent hover:text-accent'
                              }`}
                            >
                              {saved ? (
                                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Bookmark className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSelectDictionaryEntry(entry, true)}
                              className="inline-flex min-h-[36px] items-center rounded-lg bg-primary px-2.5 text-xs font-medium text-surface hover:bg-primary-hover"
                            >
                              Use
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Slide-Over Translation History Drawer */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-[1px]"
          onClick={() => setHistoryOpen(false)}
        >
          <aside
            role="dialog"
            aria-label="Translation history"
            className="flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Translation History
                </h2>
                <p className="text-xs text-ink-muted">
                  Saved locally · {history.length}{' '}
                  {history.length === 1 ? 'entry' : 'entries'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history drawer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {history.length === 0 ? (
                <div className="rounded-xl border border-border bg-canvas px-5 py-10 text-center">
                  <p className="font-display text-lg font-semibold text-ink">No history yet</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Translate a phrase by text or voice and it will appear here for quick replay.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-border bg-canvas p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setInputText(item.sourceText);
                            setResult(item);
                            setHistoryOpen(false);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="font-mono text-[11px] text-ink-muted">
                            {item.languageId} · {item.engine === 'gemini' ? 'AI' : 'Offline'} ·{' '}
                            {item.inputMethod}
                          </p>
                          <p className="font-display mt-1 text-base font-semibold text-primary">
                            {item.primaryTranslation}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {item.sourceText}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic('tap');
                            speakMayanPhrase(
                              item.mayanText,
                              language,
                              undefined,
                              0.9,
                              item.phoneticGuide
                            );
                          }}
                          aria-label={`Replay ${item.mayanText}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary hover:border-primary"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div className="border-t border-border p-4">
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm font-medium text-accent transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Clear history
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
