import { LanguageId } from '../types/curriculum';

export interface DailyWordEntry {
  id: string;
  languageId: LanguageId;
  mayan: string;
  english: string;
  pronunciation: string;
  literal: string;
  exampleMayan: string;
  exampleEnglish: string;
  note: string;
}

export interface MayanQuoteEntry {
  id: string;
  mayan: string;
  english: string;
  pronunciation: string;
  languageLabel: string;
  context: string;
}

export const DAILY_WORDS: DailyWordEntry[] = [
  {
    id: 'wotd-1',
    languageId: 'yucatec',
    mayan: "In laak'",
    english: 'My companion / You are my other self',
    pronunciation: 'een lahk!',
    literal: 'my + other self / sibling',
    exampleMayan: "In laak'ech, táan in wáantik tech.",
    exampleEnglish: 'You are my other self; I am helping you.',
    note: 'Part of the famed greeting “In lak’ech, Ala K’in” expressing reciprocity and community respect.',
  },
  {
    id: 'wotd-2',
    languageId: 'yucatec',
    mayan: "K'iin",
    english: 'Sun / Day / Time',
    pronunciation: 'k!een',
    literal: 'sun / day / destiny',
    exampleMayan: "Ma'alob k'iin ti' teech.",
    exampleEnglish: 'Good day to you.',
    note: 'Pop the k’ with an ejective burst. In Highland K’iche’ this cognate is q’ij.',
  },
  {
    id: 'wotd-3',
    languageId: 'yucatec',
    mayan: "Óol",
    english: 'Heart / Spirit / Will',
    pronunciation: 'ohl (high tone)',
    literal: 'inner heart / mood',
    exampleMayan: "Ki'imak in wóol.",
    exampleEnglish: 'My heart is happy (I am glad).',
    note: 'In Yucatec, emotions are often described through what happens to your óol (spirit).',
  },
  {
    id: 'wotd-4',
    languageId: 'yucatec',
    mayan: 'Balam',
    english: 'Jaguar / Guardian',
    pronunciation: 'bah-LAHM',
    literal: 'jaguar / protector spirit',
    exampleMayan: "Le balamo' ku kanáantik le k'áaxo'.",
    exampleEnglish: 'The jaguar watches over the forest.',
    note: 'Revered across the Maya world as a symbol of strength, night vision, and sacred protection.',
  },
  {
    id: 'wotd-5',
    languageId: 'yucatec',
    mayan: 'Sáasil',
    english: 'Light / Brightness / Clarity',
    pronunciation: 'SAH-seel',
    literal: 'light / illumination',
    exampleMayan: "Ya'ab sáasil yaan te' ka'ano'.",
    exampleEnglish: 'There is much light in the sky.',
    note: 'High tone on the first áa signals a clear pitch lift before falling gently on -sil.',
  },
  {
    id: 'wotd-6',
    languageId: 'yucatec',
    mayan: "Ja'",
    english: 'Water / Rain',
    pronunciation: 'hah (crisp stop)',
    literal: 'water',
    exampleMayan: "Ts'áa ten junp'éel chan ja'.",
    exampleEnglish: 'Give me a little water.',
    note: 'End sharply with a glottal stop—do not let the “a” trail off softly.',
  },
  {
    id: 'wotd-7',
    languageId: 'yucatec',
    mayan: "K'áax",
    english: 'Forest / Bush / Living woods',
    pronunciation: 'k!ahsh',
    literal: 'wilderness / forest',
    exampleMayan: "K'a'anan k-kanáantik le k'áaxo'.",
    exampleEnglish: 'It is important to care for the forest.',
    note: 'Remember x always sounds like English “sh” across every Mayan branch.',
  },
  {
    id: 'wotd-8',
    languageId: 'yucatec',
    mayan: "Ixi'im",
    english: 'Maize / Corn',
    pronunciation: 'ee-SHEE-eem',
    literal: 'shelled corn',
    exampleMayan: "Le ixi'imo' k-kuxtal.",
    exampleEnglish: 'Corn is our life.',
    note: 'One of the oldest shared roots across all Mayan languages (ixim in Mopan, Q’eqchi’, and K’iche’).',
  },
  {
    id: 'wotd-9',
    languageId: 'yucatec',
    mayan: 'Nojoch',
    english: 'Great / Large / Elder',
    pronunciation: 'noh-HOHCH',
    literal: 'big / respected elder',
    exampleMayan: "Nojoch b'e / Nojoch bej.",
    exampleEnglish: 'Great road / main path.',
    note: 'Used both for physical size and to show deep respect to elders.',
  },
  {
    id: 'wotd-10',
    languageId: 'yucatec',
    mayan: 'Múul',
    english: 'Together / Communal mound',
    pronunciation: 'mool (high tone)',
    literal: 'together / shared effort',
    exampleMayan: "Ko'ox meyaj múul.",
    exampleEnglish: 'Let us work together.',
    note: 'Used in words for cooperation, shared harvest, and community gatherings.',
  },
  {
    id: 'wotd-11',
    languageId: 'yucatec',
    mayan: "Ts'aak",
    english: 'Medicine / Healing plant',
    pronunciation: 'ts!ahk',
    literal: 'remedy / healer',
    exampleMayan: "Le xíiwo' yaan u ts'aakil.",
    exampleEnglish: 'That herb has healing power.',
    note: 'The ejective ts’ combines a crisp “ts” with a light pop from the glottis.',
  },
  {
    id: 'wotd-12',
    languageId: 'yucatec',
    mayan: 'Kaaj',
    english: 'Town / Village / Community',
    pronunciation: 'kahzh',
    literal: 'settlement / homeland',
    exampleMayan: "In kaajale' jach jats'uts.",
    exampleEnglish: 'My town is very beautiful.',
    note: 'Adding -al creates “homeland” or “belonging to my town”.',
  },
  {
    id: 'wotd-13',
    languageId: 'yucatec',
    mayan: "Jats'uts",
    english: 'Beautiful / Lovely',
    pronunciation: 'hah-ts!oots',
    literal: 'pretty / well-made',
    exampleMayan: "Jach jats'uts a k'aay.",
    exampleEnglish: 'Your song is very beautiful.',
    note: 'Notice j is soft like English “h” while ts’ pops cleanly.',
  },
  {
    id: 'wotd-14',
    languageId: 'yucatec',
    mayan: "K'aay",
    english: 'Song / To sing',
    pronunciation: 'k!ahy',
    literal: 'melody / voice',
    exampleMayan: "Le ch'íich'o'obo' táan u k'aayo'ob.",
    exampleEnglish: 'The birds are singing.',
    note: 'Add -o’ob to pluralize nouns and third-person verbs.',
  },
];

export const MAYAN_QUOTES: MayanQuoteEntry[] = [
  {
    id: 'q-1',
    mayan: "In laak'ech, ala k'iin.",
    english: 'I am your other self, and you are my other self.',
    pronunciation: 'een lahk!-ehch, ah-lah k!een',
    languageLabel: 'Yucatec Maya greeting',
    context: 'A poetic traditional affirmation of unity, empathy, and mutual respect.',
  },
  {
    id: 'q-2',
    mayan: "Utz'ujub' a wóol, bix a beel?",
    english: 'May your spirit be well; how is your path?',
    pronunciation: 'oo-ts!oo-hoob ah WOHL, beesh ah BAYL',
    languageLabel: 'Yucatec Maya blessing',
    context: 'In Mayan tradition, life is spoken of as a road (bej / beel) walked together.',
  },
  {
    id: 'q-3',
    mayan: "Ma'alob u k'iinil u ka'ansa'al t'aan.",
    english: 'Every day is a good day to learn our language.',
    pronunciation: 'mah-ah-LOHB oo k!ee-NEEL oo kah-ahn-SAH-ahl t!ahn',
    languageLabel: 'MayaAtlas daily proverb',
    context: 'Speak even one greeting aloud each day to keep your ear sharp.',
  },
  {
    id: 'q-4',
    mayan: "Ch'a' a wóol ti' a k'iin.",
    english: 'Take heart and gather strength for your day.',
    pronunciation: 'ch!ah ah WOHL tee ah k!een',
    languageLabel: 'Yucatec encouragement',
    context: 'Literally “take your spirit into your sun/day”.',
  },
  {
    id: 'q-5',
    mayan: "B'anyox re li q'e a'in.",
    english: 'Gratitude for this day.',
    pronunciation: 'bahn-YOHSH reh lee q!eh ah-EEN',
    languageLabel: "Q'eqchi' Maya greeting",
    context: 'A gentle morning expression honoring the new sun.',
  },
  {
    id: 'q-6',
    mayan: "Maltyox che ri q'ij.",
    english: 'Thank you for this sun and day.',
    pronunciation: 'mahl-TYOHSH chay ree q!eeh',
    languageLabel: "K'iche' Maya gratitude",
    context: 'Compare q’ij (K’iche’) with k’iin (Yucatec) and q’e (Q’eqchi’).',
  },
  {
    id: 'q-7',
    mayan: "Ko'ox xíimbal yéetel ki'imak óolal.",
    english: 'Let us walk with a joyful heart.',
    pronunciation: 'koh-ohsh SHEE-mbahl yay-tehl kee-ee-MAHK oh-LAHL',
    languageLabel: 'Yucatec Maya reflection',
    context: 'Combines the hortative ko’ox (“let’s go”) with ki’imak óolal (“joy”).',
  },
];

export function getDayIndex(total: number, offset = 0): number {
  const now = new Date();
  const daysSinceEpoch = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  return ((daysSinceEpoch + offset) % total + total) % total;
}

export function getDailyWord(offset = 0): DailyWordEntry {
  return DAILY_WORDS[getDayIndex(DAILY_WORDS.length, offset)];
}

export function getDailyQuote(offset = 0): MayanQuoteEntry {
  return MAYAN_QUOTES[getDayIndex(MAYAN_QUOTES.length, offset)];
}
