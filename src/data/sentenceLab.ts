import { LanguageId } from '../types/curriculum';

export interface SentenceSlotOption {
  id: string;
  mayan: string;
  phonetic: string;
  english: string;
  gloss: string;
  role: 'aspect' | 'pronoun' | 'verb' | 'object' | 'particle' | 'adjective';
}

export interface SentenceSlot {
  id: string;
  label: string;
  role: 'aspect' | 'pronoun' | 'verb' | 'object' | 'particle' | 'adjective';
  options: SentenceSlotOption[];
}

export interface SentencePattern {
  id: string;
  languageIds: LanguageId[];
  title: string;
  concept: string;
  formula: string;
  grammarExplanation: string;
  slots: SentenceSlot[];
  challenge: {
    englishPrompt: string;
    targetTokens: string[];
    distractors: string[];
    explanation: string;
  };
}

export const SENTENCE_PATTERNS: SentencePattern[] = [
  {
    id: 'yucatec-progressive',
    languageIds: ['yucatec', 'mopan'],
    title: 'Progressive Aspect (Right Now)',
    concept: 'Build ongoing actions with táan + Set A pronoun + verb',
    formula: 'Aspect (táan) + Person (in / a / u) + Action + Place',
    grammarExplanation:
      'In Yucatec Maya, verbs start with an aspect marker instead of a tense ending. Pair táan (ongoing) with a Set A pronoun (in = I, a = you, u = he/she) right before the verb.',
    slots: [
      {
        id: 'aspect',
        label: 'Aspect',
        role: 'aspect',
        options: [
          { id: 'taan', mayan: 'Táan', phonetic: 'tahn', english: 'is/are currently', gloss: 'ongoing', role: 'aspect' },
          { id: 'k', mayan: 'K-', phonetic: 'k', english: 'usually', gloss: 'habitual', role: 'aspect' },
        ],
      },
      {
        id: 'person',
        label: 'Person (Set A)',
        role: 'pronoun',
        options: [
          { id: 'in', mayan: 'in', phonetic: 'een', english: 'I', gloss: '1sg', role: 'pronoun' },
          { id: 'a', mayan: 'a', phonetic: 'ah', english: 'you', gloss: '2sg', role: 'pronoun' },
          { id: 'u', mayan: 'u', phonetic: 'oo', english: 'he / she', gloss: '3sg', role: 'pronoun' },
        ],
      },
      {
        id: 'verb',
        label: 'Action',
        role: 'verb',
        options: [
          { id: 'bin', mayan: 'bin', phonetic: 'been', english: 'go', gloss: 'go', role: 'verb' },
          { id: 'kanik', mayan: 'kanik', phonetic: 'kah-NEEK', english: 'learn', gloss: 'learn', role: 'verb' },
          { id: 'wilik', mayan: 'wilik', phonetic: 'wee-LEEK', english: 'see', gloss: 'see', role: 'verb' },
        ],
      },
      {
        id: 'object',
        label: 'Destination / Object',
        role: 'object',
        options: [
          { id: 'kaax', mayan: "ti' le k'áaxo'", phonetic: 'tee lay k!ah-SHOH', english: 'to/in the forest', gloss: 'forest', role: 'object' },
          { id: 'maaya', mayan: "màaya t'àan", phonetic: 'MAH-yah t!ahn', english: 'Yucatec Maya', gloss: 'Maya language', role: 'object' },
          { id: 'kaaj', mayan: "ti' le kaajo'", phonetic: 'tee lay kah-HOH', english: 'to/in the town', gloss: 'town', role: 'object' },
        ],
      },
    ],
    challenge: {
      englishPrompt: 'I am learning Yucatec Maya',
      targetTokens: ['Táan', 'in', 'kanik', 'màaya', "t'àan"],
      distractors: ['u', 'bin'],
      explanation: 'Táan marks ongoing action, in means "I", and kanik is "learn" before màaya t’àan.',
    },
  },
  {
    id: 'yucatec-possession',
    languageIds: ['yucatec', 'mopan'],
    title: 'Possession & Family',
    concept: 'Use Set A prefixes before nouns to say my, your, or their',
    formula: 'Possessor (in / a / u) + Noun + Location',
    grammarExplanation:
      'The exact same Set A prefixes used on verbs also mark possession on nouns: in (my), a (your), u (his/her). No separate verb "to have" is needed for simple location phrases.',
    slots: [
      {
        id: 'poss',
        label: 'Possessor',
        role: 'pronoun',
        options: [
          { id: 'in', mayan: 'In', phonetic: 'een', english: 'My', gloss: '1sg.poss', role: 'pronoun' },
          { id: 'a', mayan: 'A', phonetic: 'ah', english: 'Your', gloss: '2sg.poss', role: 'pronoun' },
          { id: 'u', mayan: 'U', phonetic: 'oo', english: 'His / Her', gloss: '3sg.poss', role: 'pronoun' },
        ],
      },
      {
        id: 'noun',
        label: 'Noun',
        role: 'object',
        options: [
          { id: 'na', mayan: "na'", phonetic: 'nah (stop)', english: 'mother', gloss: 'mother', role: 'object' },
          { id: 'taat', mayan: 'taat', phonetic: 'taht', english: 'father', gloss: 'father', role: 'object' },
          { id: 'naj', mayan: 'naj', phonetic: 'nahzh', english: 'house', gloss: 'house', role: 'object' },
        ],
      },
      {
        id: 'loc',
        label: 'Location',
        role: 'particle',
        options: [
          { id: 'yaan-kool', mayan: "yaan ti' kool", phonetic: 'yahn tee kohl', english: 'is at the milpa', gloss: 'exists at field', role: 'particle' },
          { id: 'yaan-naj', mayan: "yaan ti' naj", phonetic: 'yahn tee nahzh', english: 'is at home', gloss: 'exists at house', role: 'particle' },
          { id: 'yaan-kaaj', mayan: "yaan ti' kaaj", phonetic: 'yahn tee kahzh', english: 'is in the village', gloss: 'exists in town', role: 'particle' },
        ],
      },
    ],
    challenge: {
      englishPrompt: 'My father is at the milpa',
      targetTokens: ['In', 'taat', 'yaan', "ti'", 'kool'],
      distractors: ['A', "na'"],
      explanation: 'In (my) attaches before taat (father), followed by yaan ti’ kool (is at the cornfield).',
    },
  },
  {
    id: 'yucatec-existence',
    languageIds: ['yucatec', 'mopan'],
    title: 'Describing Places & Numbers',
    concept: 'Combine yàan (there is) + number + classifier p’éel + noun',
    formula: 'Yàan + Number + Classifier (p’éel) + Noun',
    grammarExplanation:
      "When counting objects in Yucatec and Mopan, place the classifier p'éel between the number and the noun: jun p'éel (one), ka' p'éel (two), óox p'éel (three).",
    slots: [
      {
        id: 'exist',
        label: 'Existence',
        role: 'particle',
        options: [
          { id: 'yaan', mayan: 'Yàan', phonetic: 'yahn', english: 'There is / are', gloss: 'exist', role: 'particle' },
          { id: 'minaan', mayan: 'Mina’an', phonetic: 'mee-nah-AHN', english: 'There is no', gloss: 'not-exist', role: 'particle' },
        ],
      },
      {
        id: 'num',
        label: 'Number',
        role: 'adjective',
        options: [
          { id: 'jun', mayan: "jun p'éel", phonetic: 'hoon p!ayl', english: 'one', gloss: '1 + CL', role: 'adjective' },
          { id: 'ka', mayan: "ka' p'éel", phonetic: 'kah p!ayl', english: 'two', gloss: '2 + CL', role: 'adjective' },
          { id: 'oox', mayan: "óox p'éel", phonetic: 'ohsh p!ayl', english: 'three', gloss: '3 + CL', role: 'adjective' },
        ],
      },
      {
        id: 'place',
        label: 'Item / Place',
        role: 'object',
        options: [
          { id: 'tsonoot', mayan: "ts'ono'ot", phonetic: 'ts!oh-noh-OHT', english: 'cenote', gloss: 'cenote', role: 'object' },
          { id: 'waaj', mayan: 'waaj', phonetic: 'wahzh', english: 'tortilla', gloss: 'tortilla', role: 'object' },
          { id: 'che', mayan: "che'", phonetic: 'cheh (stop)', english: 'tree', gloss: 'tree', role: 'object' },
        ],
      },
    ],
    challenge: {
      englishPrompt: 'There is one cenote',
      targetTokens: ['Yàan', 'jun', "p'éel", "ts'ono'ot"],
      distractors: ['óox', 'waaj'],
      explanation: "Yàan (there is) + jun p'éel (one object) + ts'ono'ot (cenote).",
    },
  },
  {
    id: 'qeqchi-yook',
    languageIds: ['qeqchi'],
    title: 'Ongoing Clauses with Yook',
    concept: 'Describe weather and everyday actions in Q’eqchi’',
    formula: 'Yook (ongoing) + li (the) + Subject / Action',
    grammarExplanation:
      "Q'eqchi' opens many everyday sentences with yook (happening now) followed by the article li ('the') and the noun or weather event.",
    slots: [
      {
        id: 'yook',
        label: 'Aspect',
        role: 'aspect',
        options: [
          { id: 'yook', mayan: 'Yook', phonetic: 'yohk', english: 'There is ongoing', gloss: 'progressive', role: 'aspect' },
          { id: 'wan', mayan: 'Wan', phonetic: 'wahn', english: 'There is', gloss: 'exist', role: 'aspect' },
        ],
      },
      {
        id: 'subj',
        label: 'Subject',
        role: 'object',
        options: [
          { id: 'hab', mayan: "li hab'", phonetic: 'lee hahb', english: 'rain', gloss: 'the rain', role: 'object' },
          { id: 'saqe', mayan: "li saq'e", phonetic: 'lee sah-Q!EH', english: 'sunlight', gloss: 'the sun', role: 'object' },
          { id: 'ha', mayan: "li ha'", phonetic: 'lee hah (stop)', english: 'water', gloss: 'the water', role: 'object' },
        ],
      },
      {
        id: 'loc',
        label: 'Place',
        role: 'particle',
        options: [
          { id: 'tzuul', mayan: "sa' li tzuul", phonetic: 'sah lee tsool', english: 'in the mountain', gloss: 'at mountain', role: 'particle' },
          { id: 'kalebaal', mayan: "sa' li k'aleb'aal", phonetic: 'sah lee k!ah-lay-BAHL', english: 'in the village', gloss: 'at village', role: 'particle' },
        ],
      },
    ],
    challenge: {
      englishPrompt: 'It is raining in the mountain',
      targetTokens: ['Yook', 'li', "hab'", "sa'", 'li', 'tzuul'],
      distractors: ["saq'e", 'jun'],
      explanation: "Yook li hab' means 'it is raining', and sa' li tzuul specifies 'in the mountain'.",
    },
  },
  {
    id: 'highland-greetings',
    languageIds: ['kiche', 'kaqchikel', 'mam', 'chol'],
    title: 'Everyday Sentence Frames',
    concept: 'Combine core greeting, motion, and place phrases',
    formula: 'Frame + Core Word + Context',
    grammarExplanation:
      'Highland and Ch’olan languages place aspect and person markers right before the verb root, keeping word order compact and rhythmic.',
    slots: [
      {
        id: 'frame',
        label: 'Opening / Frame',
        role: 'aspect',
        options: [
          { id: 'etz', mayan: 'Utz', phonetic: 'oots', english: 'Good / well', gloss: 'good', role: 'aspect' },
          { id: 'nim', mayan: 'Nim', phonetic: 'neem', english: 'Big / great', gloss: 'big', role: 'aspect' },
        ],
      },
      {
        id: 'art',
        label: 'Article',
        role: 'particle',
        options: [
          { id: 'ri', mayan: 'ri', phonetic: 'ree', english: 'the', gloss: 'DET', role: 'particle' },
          { id: 'a', mayan: 'a', phonetic: 'ah', english: 'your', gloss: '2sg.poss', role: 'particle' },
        ],
      },
      {
        id: 'root',
        label: 'Core Root',
        role: 'object',
        options: [
          { id: 'qij', mayan: "q'ij", phonetic: 'q!eeh', english: 'day / sun', gloss: 'sun/day', role: 'object' },
          { id: 'che', mayan: "che'", phonetic: 'cheh (stop)', english: 'tree / wood', gloss: 'tree', role: 'object' },
          { id: 'wach', mayan: 'wach', phonetic: 'wahch', english: 'face / presence', gloss: 'face', role: 'object' },
        ],
      },
    ],
    challenge: {
      englishPrompt: 'Good is the day (Good day)',
      targetTokens: ['Utz', 'ri', "q'ij"],
      distractors: ['Nim', "che'"],
      explanation: 'Mayan often forms descriptive sentences with no separate "is" verb: Utz (good) + ri q’ij (the day).',
    },
  },
];

export function getPatternsForLanguage(languageId: LanguageId): SentencePattern[] {
  const exact = SENTENCE_PATTERNS.filter((p) => p.languageIds.includes(languageId));
  return exact.length > 0 ? exact : [SENTENCE_PATTERNS[0]];
}
