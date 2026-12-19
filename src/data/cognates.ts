import { CognateGroup, LanguageId, LevelMeta } from '../types/curriculum';

export const UNIT_IMAGES = {
  greetings: '/src/assets/images/unit_greetings_editorial_1797143373595.jpg',
  dailyLife: '/src/assets/images/unit_daily_life_editorial_1797143374689.jpg',
  nature: '/src/assets/images/unit_nature_places_editorial_1797143373045.jpg',
};

export const LANGUAGE_ORDER: LanguageId[] = [
  'yucatec',
  'mopan',
  'qeqchi',
  'kiche',
  'kaqchikel',
  'mam',
  'chol',
];

export const LEVELS: LevelMeta[] = [
  {
    level: 1,
    label: 'Level 1: Foundations & Sounds',
    shortLabel: 'L1 Sounds',
    subtitle: 'Greetings, ejectives, glottal stops & core rhythm',
  },
  {
    level: 2,
    label: 'Level 2: Daily Life & Possession',
    shortLabel: 'L2 Daily Life',
    subtitle: 'Numbers, home, food & possessive prefixes',
  },
  {
    level: 3,
    label: 'Level 3: Aspect, Ergativity & Stories',
    shortLabel: 'L3 Aspect',
    subtitle: 'Action markers, person agreement & narrative phrases',
  },
  {
    level: 4,
    label: 'Level 4: Cross-Maya Cognates & Texts',
    shortLabel: 'L4 Cognates',
    subtitle: 'Sound shifts, shared roots & short reading passages',
  },
  {
    level: 5,
    label: 'Level 5: Questions & Negation',
    shortLabel: 'L5 Questions',
    subtitle: 'Asking who, what, where, why & polite negation',
  },
  {
    level: 6,
    label: 'Level 6: Past, Future & Time',
    shortLabel: 'L6 Time',
    subtitle: 'Completed action, future intent, days & seasons',
  },
  {
    level: 7,
    label: 'Level 7: Gender, Respect & Classifiers',
    shortLabel: 'L7 Classifiers',
    subtitle: 'Kinship titles, honorifics & counting shapes (-p’éel / -túul)',
  },
  {
    level: 8,
    label: 'Level 8: Market, Travel & Directions',
    shortLabel: 'L8 Market',
    subtitle: 'Trading, prices, landmarks & spatial directions',
  },
  {
    level: 9,
    label: 'Level 9: Nature, Calendar & Healing',
    shortLabel: 'L9 Nature',
    subtitle: 'Weather, forest lore, herbs & traditional timekeeping',
  },
  {
    level: 10,
    label: 'Level 10: Storytelling & Fluency',
    shortLabel: 'L10 Fluency',
    subtitle: 'Proverbs, connected speech & cultural dialogues',
  },
];

export const MAYAN_SPECIAL_CHARACTERS: Array<{
  char: string;
  label: string;
  group: 'consonant' | 'acute' | 'grave';
}> = [
  { char: "'", label: 'Glottal stop', group: 'consonant' },
  { char: "k'", label: 'Ejective k', group: 'consonant' },
  { char: "t'", label: 'Ejective t', group: 'consonant' },
  { char: "p'", label: 'Ejective p', group: 'consonant' },
  { char: "ch'", label: 'Ejective ch', group: 'consonant' },
  { char: "ts'", label: 'Ejective ts', group: 'consonant' },
  { char: "q'", label: 'Ejective uvular q', group: 'consonant' },
  { char: 'á', label: 'High-tone / acute a', group: 'acute' },
  { char: 'é', label: 'High-tone / acute e', group: 'acute' },
  { char: 'í', label: 'High-tone / acute i', group: 'acute' },
  { char: 'ó', label: 'High-tone / acute o', group: 'acute' },
  { char: 'ú', label: 'High-tone / acute u', group: 'acute' },
  { char: 'à', label: 'Low-tone / grave a', group: 'grave' },
  { char: 'è', label: 'Low-tone / grave e', group: 'grave' },
  { char: 'ì', label: 'Low-tone / grave i', group: 'grave' },
  { char: 'ò', label: 'Low-tone / grave o', group: 'grave' },
  { char: 'ù', label: 'Low-tone / grave u', group: 'grave' },
];

export const COGNATE_GROUPS: Record<string, CognateGroup> = {
  water: {
    id: 'water',
    concept: 'Water',
    protoHint: 'Proto-Mayan *ha’',
    soundShiftNote:
      'Yucatec and Mopan often write the soft breathy sound as j (ja’), while Q’eqchi’ and K’iche’ retain h or j depending on modern orthography.',
    forms: {
      yucatec: { mayan: "ja'", pronunciation: 'hah (stop)', note: 'j = soft h' },
      mopan: { mayan: "ja'", pronunciation: 'hah (stop)', note: 'j = soft h' },
      qeqchi: { mayan: "ha'", pronunciation: 'hah (stop)', note: 'h = soft breath' },
      kiche: { mayan: "ha'", pronunciation: 'hah (stop)', note: 'also spelled ja’' },
    },
  },
  sun_day: {
    id: 'sun_day',
    concept: 'Sun / Day',
    protoHint: 'Proto-Mayan *q’iinh',
    soundShiftNote:
      'Classic Mayan shift: Yucatecan languages (Yucatec, Mopan) shifted Proto-Mayan *q’ to k’ and final *h to n, giving k’iin. Highland languages like K’iche’ preserve uvular q’ (q’ij).',
    forms: {
      yucatec: { mayan: "k'iin", pronunciation: 'k!een', note: 'q’ → k’ shift' },
      mopan: { mayan: "k'iin", pronunciation: 'k!een', note: 'q’ → k’ shift' },
      qeqchi: { mayan: "q'e / saq'e", pronunciation: 'sah-Q!EH', note: 'preserves uvular q’' },
      kiche: { mayan: "q'ij", pronunciation: 'q!eeh', note: 'preserves uvular q’' },
    },
  },
  road: {
    id: 'road',
    concept: 'Road / Path',
    protoHint: 'Proto-Mayan *b’eh',
    soundShiftNote:
      'All four share the b + e root for path. That is why greetings like “Bix a beel?” literally ask “How is your road?”',
    forms: {
      yucatec: { mayan: 'bej / beel', pronunciation: 'behzh / bayl' },
      mopan: { mayan: 'bej / beel', pronunciation: 'behzh / bayl' },
      qeqchi: { mayan: "b'e", pronunciation: 'beh (implosive b)' },
      kiche: { mayan: "b'e", pronunciation: 'beh (implosive b)' },
    },
  },
  corn: {
    id: 'corn',
    concept: 'Corn / Maize',
    protoHint: 'Proto-Mayan *ixi’m',
    soundShiftNote:
      'One of the most stable words in the entire Mayan family! In every branch, x is pronounced “sh”.',
    forms: {
      yucatec: { mayan: "ixi'im", pronunciation: 'ee-SHEE-eem', note: 'rearticulated i’i' },
      mopan: { mayan: 'ixim', pronunciation: 'ee-SHEEM' },
      qeqchi: { mayan: 'ixim', pronunciation: 'ee-SHEEM' },
      kiche: { mayan: 'ixim', pronunciation: 'ee-SHEEM' },
    },
  },
  tortilla: {
    id: 'tortilla',
    concept: 'Tortilla / Food',
    protoHint: 'Proto-Mayan *waaj',
    soundShiftNote:
      'Yucatec and Mopan keep the long aa and final j (waaj); Q’eqchi’ and K’iche’ simplify it to wa.',
    forms: {
      yucatec: { mayan: 'waaj', pronunciation: 'wahzh' },
      mopan: { mayan: 'waaj', pronunciation: 'wahzh' },
      qeqchi: { mayan: 'wa', pronunciation: 'wah' },
      kiche: { mayan: 'wa', pronunciation: 'wah' },
    },
  },
  house: {
    id: 'house',
    concept: 'House / Home',
    protoHint: 'Proto-Mayan *naah / *ochoch',
    soundShiftNote:
      'Yucatecan keeps the *naah root (naj/naaj), while K’iche’an languages use *ja for a building and *ochoch for a possessed home.',
    forms: {
      yucatec: { mayan: 'naj', pronunciation: 'nahzh' },
      mopan: { mayan: 'naaj', pronunciation: 'nahzh' },
      qeqchi: { mayan: "kab'l / ochoch", pronunciation: 'kahb-l / oh-CHOHCH' },
      kiche: { mayan: 'ja / ochoch', pronunciation: 'hah / oh-CHOHCH' },
    },
  },
  tree: {
    id: 'tree',
    concept: 'Tree / Wood',
    protoHint: 'Proto-Mayan *te’',
    soundShiftNote:
      'Another hallmark Mayan sound shift: Proto-Mayan *t shifted to ch in Yucatecan and K’iche’an, giving che’ across all four.',
    forms: {
      yucatec: { mayan: "che'", pronunciation: 'cheh (stop)' },
      mopan: { mayan: "che'", pronunciation: 'cheh (stop)' },
      qeqchi: { mayan: "che'", pronunciation: 'cheh (stop)' },
      kiche: { mayan: "che'", pronunciation: 'cheh (stop)' },
    },
  },
  sky: {
    id: 'sky',
    concept: 'Sky',
    protoHint: 'Proto-Mayan *ka’nh',
    soundShiftNote:
      'Notice the close match between Yucatec and Mopan (ka’an), while Q’eqchi’ and K’iche’ share the choxa / kaj forms.',
    forms: {
      yucatec: { mayan: "ka'an", pronunciation: 'kah-AHN' },
      mopan: { mayan: "ka'an", pronunciation: 'kah-AHN' },
      qeqchi: { mayan: 'choxa', pronunciation: 'choh-SHAH' },
      kiche: { mayan: 'kaj', pronunciation: 'kahzh' },
    },
  },
  rain: {
    id: 'rain',
    concept: 'Rain',
    protoHint: 'Proto-Mayan *hab’ / *chaak',
    soundShiftNote:
      'Yucatec preserves cháak (also associated with the rain deity); Q’eqchi’ and K’iche’ use the older *hab’ root.',
    forms: {
      yucatec: { mayan: 'cháak', pronunciation: 'chahk (high tone)' },
      mopan: { mayan: "ch'akab", pronunciation: 'ch!ah-KAHB' },
      qeqchi: { mayan: "hab'", pronunciation: 'hahb (implosive b)' },
      kiche: { mayan: "jab'", pronunciation: 'hahb (implosive b)' },
    },
  },
  greeting_how: {
    id: 'greeting_how',
    concept: 'How are you?',
    soundShiftNote:
      'Mayan greetings center on either your “road/path” (Yucatec, Mopan) or your “heart/spirit” (Q’eqchi’, K’iche’).',
    forms: {
      yucatec: { mayan: 'Bix a beel?', pronunciation: 'beesh ah BAYL', note: 'lit. how is your road?' },
      mopan: { mayan: 'Bix a beel?', pronunciation: 'beesh ah BAYL', note: 'lit. how is your road?' },
      qeqchi: { mayan: "Ma us laa ch'ool?", pronunciation: 'mah oos lah ch!ohl', note: 'lit. is your heart good?' },
      kiche: { mayan: 'La utz a wach?', pronunciation: 'lah oots ah WAHCH', note: 'lit. is your face good?' },
    },
  },
  thanks: {
    id: 'thanks',
    concept: 'Thank you',
    soundShiftNote:
      'Lowland Yucatec and Mopan share “dyos bo’otik” (literally “God repays it”), while Q’eqchi’ and K’iche’ use short fused forms like b’anyox / maltyox.',
    forms: {
      yucatec: { mayan: "Dyos bo'otik", pronunciation: 'dyohs boh-OH-teek' },
      mopan: { mayan: "Dyos bo'otik", pronunciation: 'dyohs boh-OH-teek' },
      qeqchi: { mayan: "B'anyox", pronunciation: 'bahn-YOHSH' },
      kiche: { mayan: 'Maltyox', pronunciation: 'mahl-TYOHSH' },
    },
  },
  one: {
    id: 'one',
    concept: 'One (1)',
    protoHint: 'Proto-Mayan *juun',
    soundShiftNote:
      'The root jun/juun runs across the whole Mayan family—often followed by a shape classifier in Yucatecan languages.',
    forms: {
      yucatec: { mayan: 'jun', pronunciation: 'hoon' },
      mopan: { mayan: 'jun', pronunciation: 'hoon' },
      qeqchi: { mayan: 'jun', pronunciation: 'hoon' },
      kiche: { mayan: 'jun', pronunciation: 'hoon' },
    },
  },
  two: {
    id: 'two',
    concept: 'Two (2)',
    protoHint: 'Proto-Mayan *ka’ib’',
    soundShiftNote:
      'Yucatec drops the final *b’ (leaving ka’), whereas Q’eqchi’ and K’iche’ retain the full two-syllable ending (-ib’).',
    forms: {
      yucatec: { mayan: "ka'", pronunciation: 'kah (stop)' },
      mopan: { mayan: "ka'a", pronunciation: 'kah-AH' },
      qeqchi: { mayan: "wiib'", pronunciation: 'weeb' },
      kiche: { mayan: "ka'ib'", pronunciation: 'kah-EEB' },
    },
  },
  three: {
    id: 'three',
    concept: 'Three (3)',
    protoHint: 'Proto-Mayan *oxib’',
    soundShiftNote:
      'All four keep the x = “sh” consonant! Yucatec marks a high tone on óox.',
    forms: {
      yucatec: { mayan: 'óox', pronunciation: 'ohsh (high tone)' },
      mopan: { mayan: 'ox', pronunciation: 'ohsh' },
      qeqchi: { mayan: "oxib'", pronunciation: 'oh-SHEEB' },
      kiche: { mayan: "oxib'", pronunciation: 'oh-SHEEB' },
    },
  },
  forest: {
    id: 'forest',
    concept: 'Forest / Woods',
    soundShiftNote:
      'Yucatec and Mopan share k’áax, while Q’eqchi’ and K’iche’ build words for forest directly from the root che’ (tree).',
    forms: {
      yucatec: { mayan: "k'áax", pronunciation: 'k!ahsh' },
      mopan: { mayan: "k'áax", pronunciation: 'k!ahsh' },
      qeqchi: { mayan: "k'iche'", pronunciation: 'k!ee-CHEH' },
      kiche: { mayan: "k'echelaj", pronunciation: 'k!eh-chay-LAHZH' },
    },
  },
  my_mother: {
    id: 'my_mother',
    concept: 'My mother',
    soundShiftNote:
      'Notice how possessive prefixes attach directly before *na’ / *nan across branches (in in Yucatec/Mopan/Q’eqchi’, nu in K’iche’).',
    forms: {
      yucatec: { mayan: "in na'", pronunciation: 'een nah (stop)' },
      mopan: { mayan: "in na'", pronunciation: 'een nah (stop)' },
      qeqchi: { mayan: "in na'", pronunciation: 'een nah (stop)' },
      kiche: { mayan: 'nunan', pronunciation: 'noo-NAHN' },
    },
  },
  negation: {
    id: 'negation',
    concept: 'No / Not',
    soundShiftNote:
      'Short negation particles carry crisp glottal stops across the lowlands (ma’) and highlands (man / ink’a’).',
    forms: {
      yucatec: { mayan: "ma'", pronunciation: 'mah (stop)' },
      mopan: { mayan: "ma'", pronunciation: 'mah (stop)' },
      qeqchi: { mayan: "ink'a'", pronunciation: 'een-K!AH (stop)' },
      kiche: { mayan: 'man / maj', pronunciation: 'mahn / mahzh' },
    },
  },
  go_now: {
    id: 'go_now',
    concept: 'I am going',
    soundShiftNote:
      'The root *b’in / *bin (go) appears across lowland Yucatecan verbs paired with aspect or person markers.',
    forms: {
      yucatec: { mayan: 'táan in bin', pronunciation: 'tahn een been' },
      mopan: { mayan: "bin in ka'aj", pronunciation: 'been een KAH-ahzh' },
      qeqchi: { mayan: "xik we", pronunciation: 'sheek way' },
      kiche: { mayan: 'kinb’e', pronunciation: 'keen-BEH' },
    },
  },
};
