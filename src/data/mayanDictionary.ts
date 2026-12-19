import { LanguageId, LiteralPart, VocabItem } from '../types/curriculum';
import { getAllVocabForLanguage } from './curriculum';
import { DICT_HIGHLAND_CHOL } from './dictHighlandChol';
import { DICT_YUCATEC_MOPAN } from './dictYucatecMopan';

export interface DictionaryEntry {
  id: string;
  languageId: LanguageId;
  mayan: string;
  english: string;
  aliases?: string[];
  category: string;
  pos: 'noun' | 'verb' | 'adjective' | 'phrase' | 'pronoun' | 'particle' | 'question' | 'number';
  pronunciation: string;
  literalBreakdown?: LiteralPart[];
  stressHint?: string;
  exampleMayan?: string;
  exampleEnglish?: string;
  cognateId?: string;
  sourceRef: string;
}

export const DICTIONARY_CATEGORIES = [
  'All',
  'Greetings',
  'Questions',
  'People',
  'Family',
  'Verbs',
  'Food & Drink',
  'Nature & Sky',
  'Animals',
  'Body & Health',
  'House & Travel',
  'Descriptions',
  'Feelings',
  'Time & Numbers',
  'Curriculum',
] as const;

export type DictionaryCategory = (typeof DICTIONARY_CATEGORIES)[number];

const ALL_CORE_ENTRIES: DictionaryEntry[] = [
  ...DICT_YUCATEC_MOPAN,
  ...DICT_HIGHLAND_CHOL,
];

const cache = new Map<LanguageId, DictionaryEntry[]>();

function keyFor(mayan: string, english: string): string {
  const norm = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/[áàä]/g, 'a')
      .replace(/[éè]/g, 'e')
      .replace(/[íì]/g, 'i')
      .replace(/[óò]/g, 'o')
      .replace(/[úùü]/g, 'u')
      .replace(/[?.!,;:]/g, '')
      .replace(/\s+/g, ' ');
  return `${norm(mayan)}|${norm(english)}`;
}

/**
 * Returns the merged offline dictionary for a Mayan language, combining
 * published lexicon entries (Bolles/FAMSI, Christenson/FAMSI, ALMG, Hopkins/FAMSI)
 * with all 10 levels of MayaAtlas curriculum vocabulary.
 */
export function getUnifiedDictionary(
  languageId: LanguageId,
  extraSaved?: VocabItem[]
): DictionaryEntry[] {
  let base = cache.get(languageId);
  if (!base) {
    const core = ALL_CORE_ENTRIES.filter((entry) => entry.languageId === languageId);
    const seen = new Set(core.map((e) => keyFor(e.mayan, e.english)));
    const vocab = getAllVocabForLanguage(languageId);

    const fromVocab: DictionaryEntry[] = [];
    for (const item of vocab) {
      const k = keyFor(item.mayan, item.english);
      if (seen.has(k)) continue;
      seen.add(k);
      fromVocab.push({
        id: `cv-${item.id}`,
        languageId: item.languageId,
        mayan: item.mayan,
        english: item.english,
        aliases: item.acceptedAnswers,
        category: item.category || 'Curriculum',
        pos: item.mayan.includes(' ') ? 'phrase' : 'noun',
        pronunciation: item.pronunciation,
        literalBreakdown: item.literalBreakdown,
        stressHint: item.stressHint,
        exampleMayan: item.exampleMayan,
        exampleEnglish: item.exampleEnglish,
        cognateId: item.cognateId,
        sourceRef: 'MayaAtlas Curriculum',
      });
    }

    base = [...core, ...fromVocab];
    cache.set(languageId, base);
  }

  if (!extraSaved || extraSaved.length === 0) {
    return base;
  }

  const seen = new Set(base.map((e) => keyFor(e.mayan, e.english)));
  const savedEntries: DictionaryEntry[] = [];
  for (const s of extraSaved) {
    if (s.languageId !== languageId) continue;
    const k = keyFor(s.mayan, s.english);
    if (seen.has(k)) continue;
    seen.add(k);
    savedEntries.push({
      id: `sv-${s.id}`,
      languageId: s.languageId,
      mayan: s.mayan,
      english: s.english,
      category: 'Curriculum',
      pos: s.mayan.includes(' ') ? 'phrase' : 'noun',
      pronunciation: s.pronunciation,
      literalBreakdown: s.literalBreakdown,
      stressHint: s.stressHint,
      exampleMayan: s.exampleMayan,
      exampleEnglish: s.exampleEnglish,
      cognateId: s.cognateId,
      sourceRef: 'Saved Phrase',
    });
  }

  return savedEntries.length > 0 ? [...savedEntries, ...base] : base;
}

export function getDictionaryCountsByLanguage(): Record<LanguageId, number> {
  const ids: LanguageId[] = ['yucatec', 'mopan', 'qeqchi', 'kiche', 'kaqchikel', 'mam', 'chol'];
  return ids.reduce(
    (acc, id) => {
      acc[id] = getUnifiedDictionary(id).length;
      return acc;
    },
    {} as Record<LanguageId, number>
  );
}
