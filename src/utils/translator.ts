import { COGNATE_GROUPS, LANGUAGES } from '../data/curriculum';
import { DictionaryEntry, getUnifiedDictionary } from '../data/mayanDictionary';
import { LanguageId, VocabItem } from '../types/curriculum';

export type TranslateDirection = 'auto' | 'en-to-mayan' | 'mayan-to-en';
export type MicLanguageCode = 'en-US' | 'es-MX';
export type MatchConfidence = 'exact' | 'close' | 'composite';

export interface MorphemeChip {
  part: string;
  gloss: string;
  role?: string;
}

export interface TranslationResult {
  id: string;
  languageId: LanguageId;
  sourceText: string;
  direction: 'en-to-mayan' | 'mayan-to-en';
  primaryTranslation: string;
  mayanText: string;
  englishText: string;
  phoneticGuide: string;
  syllables: string[];
  morphemeBreakdown: MorphemeChip[];
  cognateNote: string;
  cognateId?: string;
  coachingTip: string;
  engine: 'local' | 'gemini';
  confidence?: MatchConfidence;
  sourceRef?: string;
  alternateMatches?: DictionaryEntry[];
  inputMethod: 'text' | 'voice';
  timestamp: number;
}

export interface PronunciationFeedback {
  transcript: string;
  target: string;
  score: number;
  headline: string;
  tips: string[];
}

export interface DictionaryHint {
  mayan: string;
  english: string;
  notes?: string;
}

export const GOOGLE_TRANSLATE_LANGUAGE_CODES: Partial<Record<LanguageId, string>> = {
  yucatec: 'yua',
  qeqchi: 'kek',
  mam: 'mam',
};

export interface GoogleTranslateResponse {
  supported: boolean;
  translatedText?: string;
  detectedSourceLang?: string;
  sourceEngine?: 'cloud-api' | 'web-fallback';
  languageCode?: string;
  cached?: boolean;
  reason?: string;
  error?: string;
}

export async function translateWithGoogle(
  text: string,
  languageId: LanguageId,
  directionPref: TranslateDirection,
  signal?: AbortSignal,
  extraSaved?: VocabItem[]
): Promise<GoogleTranslateResponse> {
  const code = GOOGLE_TRANSLATE_LANGUAGE_CODES[languageId];
  if (!code) {
    return {
      supported: false,
      reason:
        'Google Translate does not currently support this Mayan branch. Use the offline dictionary and AI coach instead.',
    };
  }

  const direction = detectDirection(text, languageId, directionPref, extraSaved);
  try {
    const response = await fetch('/api/google-translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        text: text.trim().slice(0, 500),
        languageId,
        direction,
      }),
    });

    const data = (await response.json()) as GoogleTranslateResponse;
    if (!response.ok) {
      return {
        supported: true,
        error:
          data?.error ??
          'Google Translate is temporarily unavailable. Use the offline dictionary or AI coach.',
      };
    }

    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { supported: true, error: 'aborted' };
    }
    return {
      supported: true,
      error: 'Could not reach Google Translate right now. Your offline dictionary match is ready.',
    };
  }
}

const HISTORY_STORAGE_KEY = 'mayaatlas_translation_history_v1';
const SAVED_WORDS_STORAGE_KEY = 'mayaatlas_saved_translations_v1';
const MIC_LANG_STORAGE_KEY = 'mayaatlas_mic_lang_v1';
const AUTO_TRANSLATE_VOICE_KEY = 'mayaatlas_auto_translate_voice_v1';

export function loadTranslationHistory(): TranslationResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTranslationHistory(items: TranslationResult[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedTranslations(): VocabItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedTranslations(items: VocabItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_WORDS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMicLang(): MicLanguageCode {
  if (typeof window === 'undefined') return 'en-US';
  try {
    const val = window.localStorage.getItem(MIC_LANG_STORAGE_KEY);
    return val === 'es-MX' ? 'es-MX' : 'en-US';
  } catch {
    return 'en-US';
  }
}

export function saveMicLang(lang: MicLanguageCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MIC_LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore
  }
}

export function loadAutoTranslateVoice(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTO_TRANSLATE_VOICE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAutoTranslateVoice(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_TRANSLATE_VOICE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore
  }
}

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[áàä]/g, 'a')
    .replace(/[éè]/g, 'e')
    .replace(/[íì]/g, 'i')
    .replace(/[óò]/g, 'o')
    .replace(/[úùü]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[¿?¡!.,;:()"]/g, '')
    .replace(/\s+/g, ' ');
}

function normalizeLoose(value: string): string {
  return normalize(value).replace(/['’‘`\-]/g, '');
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = new Array<number>(rows * cols);
  for (let i = 0; i < rows; i++) dp[i * cols] = i;
  for (let j = 0; j < cols; j++) dp[j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i * cols + j] = Math.min(
        dp[(i - 1) * cols + j] + 1,
        dp[i * cols + (j - 1)] + 1,
        dp[(i - 1) * cols + (j - 1)] + cost
      );
    }
  }
  return dp[rows * cols - 1];
}

function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

const ENGLISH_STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'is',
  'are',
  'am',
  'do',
  'does',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'my',
  'your',
  'this',
  'that',
  'it',
  'and',
  'or',
  'be',
  'very',
]);

export function detectDirection(
  text: string,
  languageId: LanguageId,
  preference: TranslateDirection,
  extraSaved?: VocabItem[]
): 'en-to-mayan' | 'mayan-to-en' {
  if (preference !== 'auto') return preference;

  const hasMayanChars = /k'|t'|p'|ch'|ts'|tz'|q'|[áàéèíìóòúùäöüñ’]/i.test(text);
  if (hasMayanChars) return 'mayan-to-en';

  const norm = normalize(text);
  const dict = getUnifiedDictionary(languageId, extraSaved);
  const exactMayan = dict.some((entry) => {
    const m = normalize(entry.mayan);
    const mLoose = normalizeLoose(entry.mayan);
    return m === norm || (norm.length >= 2 && mLoose === normalizeLoose(text));
  });
  if (exactMayan) return 'mayan-to-en';

  const exactEnglish = dict.some((entry) => {
    const forms = [entry.english, ...(entry.aliases ?? [])];
    return forms.some((f) => normalize(f) === norm);
  });
  if (exactEnglish) return 'en-to-mayan';

  return 'en-to-mayan';
}

function buildCognateNote(cognateId?: string): string {
  if (!cognateId || !COGNATE_GROUPS[cognateId]) {
    return 'Compare related roots in the Sounds Lab or Vocabulary Bank across Yucatec, Mopan, Q’eqchi’, and K’iche’.';
  }
  const group = COGNATE_GROUPS[cognateId];
  const entries = [
    `Yucatec: ${group.forms.yucatec.mayan}`,
    `Mopan: ${group.forms.mopan.mayan}`,
    `Q'eqchi': ${group.forms.qeqchi.mayan}`,
    `K'iche': ${group.forms.kiche.mayan}`,
  ];
  return `${entries.join(' · ')} — ${group.soundShiftNote}`;
}

function splitSyllables(pronunciation: string): string[] {
  const cleaned = pronunciation.replace(/\(.*?\)/g, '').trim();
  const parts = cleaned.split(/[\s\-/]+/).filter(Boolean);
  return parts.length ? parts : [pronunciation];
}

function buildRoleLabel(part: string): string {
  const lower = part.toLowerCase();
  if (['in', 'a', 'u', 'laa', 'nu', 'aw', 'qa'].includes(lower)) return 'Possessive / Set A';
  if (['táan', 'yook', 'choñkol', 'bin', 'k-', 'y-', 'táan'].includes(lower)) return 'Aspect marker';
  if (['ma', 'la', 'bix', "ba'ax", "bajche'", 'k’aru', 'jas', 'chuki'].includes(lower))
    return 'Question / particle';
  if (['le', 'li', 'ti', "sa'", 'ch'].includes(lower)) return 'Article / preposition';
  return 'Root';
}

function buildCoachingTip(mayanText: string, languageId: LanguageId): string {
  const tips: string[] = [];
  if (/x/i.test(mayanText)) {
    tips.push('pronounce every "x" softly like English "sh"');
  }
  if (/k'|t'|p'|ch'|ts'|tz'|q'/.test(mayanText)) {
    tips.push("pop ejective consonants (e.g., k', q', ch') using air from your throat");
  } else if (/'|’/.test(mayanText)) {
    tips.push("pause briefly at each apostrophe (') to make a crisp glottal stop");
  }
  if (languageId === 'yucatec' && /[áàéèíìóòúù]/.test(mayanText)) {
    tips.push('lift pitch gently on acute vowels (á) and keep grave vowels (à) low and steady');
  }
  if (tips.length === 0) {
    return 'Read each syllable evenly and keep pure, crisp vowels without English glides.';
  }
  return `Tip: ${tips.join('; ')}.`;
}

function scoreEntry(
  entry: DictionaryEntry,
  normQuery: string,
  looseQuery: string,
  direction: 'en-to-mayan' | 'mayan-to-en'
): number {
  const queryTokens = normQuery.split(' ').filter(Boolean);
  const mayanForms = entry.mayan.split('/').map((s) => s.trim());
  const englishForms = [
    ...entry.english.split('/').map((s) => s.trim()),
    ...(entry.aliases ?? []),
  ];

  const primaryTargets = direction === 'mayan-to-en' ? mayanForms : englishForms;
  let best = 0;

  for (const rawTarget of primaryTargets) {
    const tNorm = normalize(rawTarget);
    const tLoose = normalizeLoose(rawTarget);
    if (!tNorm) continue;

    if (tNorm === normQuery) return 1.0;
    if (tLoose === looseQuery && looseQuery.length >= 2) {
      best = Math.max(best, 0.96);
      continue;
    }

    if (tNorm.includes(normQuery) && normQuery.length >= 3) {
      const ratio = normQuery.length / tNorm.length;
      best = Math.max(best, 0.72 + Math.min(0.2, ratio * 0.2));
    } else if (normQuery.includes(tNorm) && tNorm.length >= 3) {
      const ratio = tNorm.length / normQuery.length;
      best = Math.max(best, 0.62 + Math.min(0.22, ratio * 0.22));
    }

    const targetTokens = tNorm.split(' ').filter((w) => w.length >= 2);
    if (queryTokens.length > 0 && targetTokens.length > 0) {
      let hits = 0;
      for (const qt of queryTokens) {
        if (targetTokens.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        const overlap = hits / Math.max(queryTokens.length, targetTokens.length);
        best = Math.max(best, 0.45 + overlap * 0.4);
      }
    }

    if (looseQuery.length >= 3 && Math.abs(tLoose.length - looseQuery.length) <= 3) {
      const sim = similarity(looseQuery, tLoose);
      if (sim >= 0.68) {
        best = Math.max(best, sim * 0.9);
      }
    }
  }

  return best;
}

export function translateLocally(
  text: string,
  languageId: LanguageId,
  directionPref: TranslateDirection,
  inputMethod: 'text' | 'voice',
  extraSaved?: VocabItem[]
): TranslationResult | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const direction = detectDirection(trimmed, languageId, directionPref, extraSaved);
  const norm = normalize(trimmed);
  const loose = normalizeLoose(trimmed);
  const dict = getUnifiedDictionary(languageId, extraSaved);

  const ranked = dict
    .map((entry) => ({
      entry,
      score: scoreEntry(entry, norm, loose, direction),
    }))
    .filter((item) => item.score >= 0.56)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    const top = ranked[0];
    const alternates = ranked.slice(1, 7).map((r) => r.entry);
    const entry = top.entry;
    const confidence: MatchConfidence = top.score >= 0.92 ? 'exact' : 'close';

    return {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      languageId,
      sourceText: trimmed,
      direction,
      primaryTranslation: direction === 'mayan-to-en' ? entry.english : entry.mayan,
      mayanText: entry.mayan,
      englishText: entry.english,
      phoneticGuide: entry.pronunciation,
      syllables: splitSyllables(entry.pronunciation),
      morphemeBreakdown: (entry.literalBreakdown ?? [{ part: entry.mayan, gloss: entry.english }]).map(
        (b) => ({
          part: b.part,
          gloss: b.gloss,
          role: buildRoleLabel(b.part),
        })
      ),
      cognateNote: buildCognateNote(entry.cognateId),
      cognateId: entry.cognateId,
      coachingTip: `${entry.stressHint ? `${entry.stressHint} ` : ''}${buildCoachingTip(entry.mayan, languageId)}`,
      engine: 'local',
      confidence,
      sourceRef: entry.sourceRef,
      alternateMatches: alternates,
      inputMethod,
      timestamp: Date.now(),
    };
  }

  // Fallback: word-by-word decomposition across the unified offline dictionary
  const rawTokens = norm.split(' ').filter((w) => w.length >= 2);
  const contentTokens =
    direction === 'en-to-mayan'
      ? rawTokens.filter((w) => !ENGLISH_STOP_WORDS.has(w))
      : rawTokens;
  const searchTokens = contentTokens.length > 0 ? contentTokens : rawTokens;

  const matchedEntries: DictionaryEntry[] = [];
  for (const tok of searchTokens) {
    const found = dict.find((entry) => {
      if (direction === 'mayan-to-en') {
        const mLoose = normalizeLoose(entry.mayan);
        return mLoose === tok || entry.mayan.toLowerCase().split(/[\s/]+/).includes(tok);
      }
      const englishCandidates = [
        ...entry.english.split('/').map((s) => normalize(s)),
        ...(entry.aliases ?? []).map((s) => normalize(s)),
      ];
      return englishCandidates.some((c) => c === tok || c.split(' ').includes(tok));
    });
    if (found) matchedEntries.push(found);
  }

  if (matchedEntries.length > 0) {
    const unique = Array.from(new Map(matchedEntries.map((m) => [m.id, m])).values()).slice(0, 6);
    const joinedMayan = unique.map((m) => m.mayan).join(' · ');
    const joinedEnglish = unique.map((m) => m.english).join(' · ');
    const joinedPhonetic = unique.map((m) => m.pronunciation).join('  /  ');

    return {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      languageId,
      sourceText: trimmed,
      direction,
      primaryTranslation: direction === 'mayan-to-en' ? joinedEnglish : joinedMayan,
      mayanText: joinedMayan,
      englishText: joinedEnglish,
      phoneticGuide: joinedPhonetic,
      syllables: unique.flatMap((m) => splitSyllables(m.pronunciation)),
      morphemeBreakdown: unique.flatMap((m) =>
        (m.literalBreakdown ?? [{ part: m.mayan, gloss: m.english }]).map((b) => ({
          part: b.part,
          gloss: b.gloss,
          role: buildRoleLabel(b.part),
        }))
      ),
      cognateNote: buildCognateNote(unique[0].cognateId),
      cognateId: unique[0].cognateId,
      coachingTip: `Word-by-word roots from the offline ${LANGUAGES[languageId].shortName} dictionary. Tap "Enhance with AI" for a natural full-sentence translation.`,
      engine: 'local',
      confidence: 'composite',
      sourceRef: unique[0].sourceRef,
      alternateMatches: unique,
      inputMethod,
      timestamp: Date.now(),
    };
  }

  return null;
}

/**
 * Extracts up to 8 relevant offline dictionary entries to pass as grounding hints
 * to POST /api/translate so AI translations remain faithful to authentic Mayan roots.
 */
export function getGroundingHintsForAi(
  text: string,
  languageId: LanguageId,
  extraSaved?: VocabItem[]
): DictionaryHint[] {
  const dict = getUnifiedDictionary(languageId, extraSaved);
  const norm = normalize(text);
  const loose = normalizeLoose(text);
  const tokens = norm.split(' ').filter((t) => t.length >= 2 && !ENGLISH_STOP_WORDS.has(t));

  const hintMap = new Map<string, { score: number; hint: DictionaryHint }>();

  const consider = (entry: DictionaryEntry, score: number) => {
    const existing = hintMap.get(entry.id);
    if (!existing || score > existing.score) {
      hintMap.set(entry.id, {
        score,
        hint: {
          mayan: entry.mayan,
          english: entry.english,
          notes: entry.sourceRef,
        },
      });
    }
  };

  for (const entry of dict) {
    const s1 = scoreEntry(entry, norm, loose, 'en-to-mayan');
    const s2 = scoreEntry(entry, norm, loose, 'mayan-to-en');
    const best = Math.max(s1, s2);
    if (best >= 0.62) consider(entry, best);

    for (const tok of tokens) {
      const mTokens = normalize(entry.mayan).split(/[\s/]+/);
      const eTokens = normalize(entry.english).split(/[\s/]+/);
      if (mTokens.includes(tok) || eTokens.includes(tok)) {
        consider(entry, 0.7);
      }
    }
  }

  return Array.from(hintMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((item) => item.hint);
}

/**
 * Searches the unified offline dictionary for the browsable Dictionary Drawer.
 */
export function searchDictionary(
  languageId: LanguageId,
  query: string,
  category: string,
  extraSaved?: VocabItem[]
): DictionaryEntry[] {
  const dict = getUnifiedDictionary(languageId, extraSaved);
  const byCat =
    category && category !== 'All'
      ? dict.filter((entry) => {
          if (category === 'Curriculum') {
            return (
              entry.sourceRef === 'MayaAtlas Curriculum' ||
              entry.sourceRef === 'Saved Phrase' ||
              entry.category === 'Curriculum'
            );
          }
          return entry.category.toLowerCase() === category.toLowerCase();
        })
      : dict;

  const trimmed = query.trim();
  if (!trimmed) return byCat;

  const norm = normalize(trimmed);
  const loose = normalizeLoose(trimmed);

  return byCat
    .map((entry) => {
      const m = normalize(entry.mayan);
      const mLoose = normalizeLoose(entry.mayan);
      const e = normalize(entry.english);
      const aliasHit = (entry.aliases ?? []).some(
        (a) => normalize(a).includes(norm) || norm.includes(normalize(a))
      );
      let score = 0;
      if (m === norm || e === norm) score = 1;
      else if (mLoose === loose && loose.length >= 2) score = 0.95;
      else if (m.includes(norm) || e.includes(norm) || aliasHit) score = 0.8;
      else {
        const s = Math.max(
          scoreEntry(entry, norm, loose, 'en-to-mayan'),
          scoreEntry(entry, norm, loose, 'mayan-to-en')
        );
        if (s >= 0.58) score = s;
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.entry);
}

export async function translateWithGemini(
  text: string,
  languageId: LanguageId,
  directionPref: TranslateDirection,
  inputMethod: 'text' | 'voice',
  extraSaved?: VocabItem[],
  googleTranslateHint?: string
): Promise<{ result?: TranslationResult; error?: string }> {
  const direction = detectDirection(text, languageId, directionPref, extraSaved);
  const dictionaryHints = getGroundingHintsForAi(text, languageId, extraSaved);

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text.trim(),
        languageId,
        direction,
        dictionaryHints,
        googleTranslateHint: googleTranslateHint?.trim() || undefined,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data?.result) {
      return {
        error:
          data?.error ??
          'AI translation is temporarily unavailable. Try a core phrase with the offline engine.',
      };
    }

    const r = data.result;
    return {
      result: {
        id: `tr-ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        languageId,
        sourceText: text.trim(),
        direction:
          r.detectedDirection === 'mayan-to-en' ? 'mayan-to-en' : 'en-to-mayan',
        primaryTranslation: r.primaryTranslation ?? text.trim(),
        mayanText: r.mayanText ?? r.primaryTranslation ?? text.trim(),
        englishText: r.englishText ?? text.trim(),
        phoneticGuide: r.phoneticGuide ?? '',
        syllables: Array.isArray(r.syllables)
          ? r.syllables
          : splitSyllables(r.phoneticGuide ?? ''),
        morphemeBreakdown: Array.isArray(r.morphemeBreakdown) ? r.morphemeBreakdown : [],
        cognateNote: r.cognateNote ?? '',
        coachingTip: r.coachingTip ?? '',
        engine: 'gemini',
        confidence: 'exact',
        sourceRef:
          dictionaryHints.length > 0
            ? `Grounded in ${dictionaryHints.length} offline dictionary ${
                dictionaryHints.length === 1 ? 'root' : 'roots'
              }`
            : 'AI Linguistic Coach',
        inputMethod,
        timestamp: Date.now(),
      },
    };
  } catch {
    return {
      error:
        'Could not reach the AI translation route. You can continue using the offline phrase engine.',
    };
  }
}

export function evaluatePronunciation(
  recognizedTranscript: string,
  targetMayan: string,
  phoneticGuide: string
): PronunciationFeedback {
  const userNorm = normalize(recognizedTranscript);
  const targetNorm = normalize(targetMayan);
  const phoneticNorm = normalize(phoneticGuide.replace(/\(.*?\)/g, ''));

  const userTokens = new Set(userNorm.split(' ').filter(Boolean));
  const targetTokens = Array.from(new Set(targetNorm.split(' ').filter(Boolean)));
  const phoneticTokens = Array.from(new Set(phoneticNorm.split(' ').filter(Boolean)));

  const compareAgainst = (tokens: string[]) => {
    if (!tokens.length || !userTokens.size) return 0;
    let matched = 0;
    for (const tok of tokens) {
      if (userTokens.has(tok)) {
        matched += 1;
      } else if (
        Array.from(userTokens).some(
          (u) => u.length >= 2 && tok.length >= 2 && (u.includes(tok) || tok.includes(u))
        )
      ) {
        matched += 0.65;
      }
    }
    return Math.min(100, Math.round((matched / tokens.length) * 100));
  };

  const score = Math.max(compareAgainst(targetTokens), compareAgainst(phoneticTokens));
  const tips: string[] = [];

  if (/x/i.test(targetMayan)) {
    tips.push('Remember: Mayan "x" sounds like English "sh" (e.g., bix → "beesh").');
  }
  if (/k'|t'|p'|ch'|ts'|tz'|q'/.test(targetMayan)) {
    tips.push(
      "Try popping glottalized consonants (k', q', ch') sharply from the throat instead of plain breath."
    );
  }
  if (/'|’/.test(targetMayan)) {
    tips.push(
      "Pause very briefly at each apostrophe (')—browsers often merge words if there is no stop."
    );
  }
  if (/[áàéèíìóòúù]/.test(targetMayan)) {
    tips.push(
      'Keep accented vowels clear and distinct: high-tone (á) rises slightly while low-tone (à) stays calm.'
    );
  }
  if (tips.length === 0) {
    tips.push('Speak at a calm, even pace so each syllable comes through clearly.');
  }

  let headline = 'Keep practicing — great effort!';
  if (score >= 80) {
    headline = 'Clear pronunciation match!';
  } else if (score >= 50) {
    headline = 'Good rhythm — fine-tune a sound or two';
  }

  return {
    transcript: recognizedTranscript,
    target: targetMayan,
    score,
    headline,
    tips,
  };
}
