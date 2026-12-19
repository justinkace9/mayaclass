import { LanguageId, LevelNumber, Unit, VocabItem } from '../types/curriculum';
import { UNIT_IMAGES } from './cognates';

interface NativeEntry {
  mayan: string;
  english: string;
  pronunciation: string;
  stressHint: string;
  category: string;
  cognateId?: string;
}

type BranchLevelPack = Record<
  LevelNumber extends 5 | 6 | 7 | 8 | 9 | 10 ? LevelNumber : 5 | 6 | 7 | 8 | 9 | 10,
  { title: string; subtitle: string; grammarNote: string; items: NativeEntry[] }
>;

const NATIVE_BRANCH_DATA: Record<Exclude<LanguageId, 'yucatec'>, BranchLevelPack> = {
  mopan: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Everyday Mopan questions and polite “no” phrases.',
      grammarNote: 'Mopan places question words first and uses ma’ for direct negation, echoing Yucatec.',
      items: [
        { mayan: "K'u' a k'ati?", english: 'What do you want?', pronunciation: 'k!oo ah k!ah-TEE', stressHint: 'Pop both k’ consonants cleanly.', category: 'Questions' },
        { mayan: "Tu'ux ka benel?", english: 'Where are you going?', pronunciation: 'too-oosh kah beh-NEHL', stressHint: 'Pronounce x as “sh”.', category: 'Questions', cognateId: 'go_now' },
        { mayan: "Ma' tan in k'ati", english: 'I do not want it', pronunciation: 'mah tahn een k!ah-TEE', stressHint: 'Clip ma’ sharply at the start.', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Past, Future & Time',
      subtitle: 'Time expressions and aspect rhythm in Mopan Maya.',
      grammarNote: 'Notice how Mopan marks ongoing action with tan and future intent with yan/bel.',
      items: [
        { mayan: "Sáama' / Sámak", english: 'Tomorrow', pronunciation: 'SAH-mah', stressHint: 'High tone on the opening syllable.', category: 'Time' },
        { mayan: "Tan in janal", english: 'I am eating', pronunciation: 'tahn een hah-NAHL', stressHint: 'Soft breathy j as English “h”.', category: 'Aspect' },
        { mayan: "Jo'laj", english: 'Yesterday', pronunciation: 'hoh-LAHZH', stressHint: 'Keep the crisp glottal catch after jo’.', category: 'Time' },
      ],
    },
    7: {
      title: 'Kinship & Respect',
      subtitle: 'Warm family terms and polite home expressions.',
      grammarNote: 'Possessive in- (my) and a- (your) attach directly in front of kinship nouns.',
      items: [
        { mayan: "In na' / In tat", english: 'My mother / My father', pronunciation: 'een nah / een taht', stressHint: 'Final glottal stop in na’.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: 'Junp’e naaj', english: 'One house', pronunciation: 'hoon-p!eh nahzh', stressHint: 'Classifier -p’e counts inanimate objects.', category: 'Classifiers', cognateId: 'house' },
        { mayan: "Nojoch winik", english: 'Elder / Respected man', pronunciation: 'noh-HOHCH wee-NEEK', stressHint: 'Nojoch signals size or elder respect.', category: 'Respect' },
      ],
    },
    8: {
      title: 'Market & Daily Needs',
      subtitle: 'Asking prices and sharing food in Mopan communities.',
      grammarNote: 'Pair polite requests with Dyos bo’otik (thank you) for warm hospitality.',
      items: [
        { mayan: "Bajux u tojol?", english: 'How much does it cost?', pronunciation: 'bah-HOOSH oo toh-HOHL', stressHint: 'x = “sh” in bajux.', category: 'Market' },
        { mayan: "Ts'a ten ja'", english: 'Give me water', pronunciation: 'ts!ah tehn hah', stressHint: 'Ejective ts’ and sharp stop on ja’.', category: 'Market', cognateId: 'water' },
        { mayan: 'Waaj / Ixim', english: 'Tortilla / Corn', pronunciation: 'wahzh / ee-SHEEM', stressHint: 'Classic Yucatecan shared staple words.', category: 'Food', cognateId: 'corn' },
      ],
    },
    9: {
      title: 'Forest, Rain & Sky',
      subtitle: 'Nature vocabulary rooted in southern Belize and Petén.',
      grammarNote: 'Mopan preserves k’áax (forest) and ka’an (sky), sharing roots closely with Yucatec.',
      items: [
        { mayan: "K'áax", english: 'Forest / Living woods', pronunciation: 'k!ahsh', stressHint: 'Pop k’ and end with “sh”.', category: 'Nature', cognateId: 'forest' },
        { mayan: "Ka'an", english: 'Sky', pronunciation: 'kah-AHN', stressHint: 'Gentle rearticulated catch in the middle.', category: 'Nature', cognateId: 'sky' },
        { mayan: "Che'", english: 'Tree / Wood', pronunciation: 'cheh (stop)', stressHint: 'End crisply with a glottal stop.', category: 'Nature', cognateId: 'tree' },
      ],
    },
    10: {
      title: 'Storytelling & Blessings',
      subtitle: 'Connected expressions for warm Mopan conversation.',
      grammarNote: 'Traditional closings remind friends to watch over their road (bej / beel).',
      items: [
        { mayan: "Dyos bo'otik", english: 'Thank you very much', pronunciation: 'dyohs boh-OH-teek', stressHint: 'Lit. “God repays it”.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: "Ki'imak in wóol", english: 'I am happy', pronunciation: 'kee-ee-MAHK een wohl', stressHint: 'Literally “sweet is my spirit”.', category: 'Dialogue' },
        { mayan: 'Kanáant a beel', english: 'Take care on your path', pronunciation: 'kah-NAHNT ah bayl', stressHint: 'Warm parting blessing.', category: 'Blessings', cognateId: 'road' },
      ],
    },
  },
  qeqchi: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Asking directly and politely in Q’eqchi’ Maya.',
      grammarNote: 'Q’eqchi’ frequently opens yes/no questions with “ma” and negates with “ink’a’”.',
      items: [
        { mayan: "Bar xikat?", english: 'Where are you going?', pronunciation: 'bahr shee-KAHT', stressHint: 'Pronounce x as “sh”.', category: 'Questions' },
        { mayan: "K'a'ru?", english: 'What?', pronunciation: 'k!ah-ROO', stressHint: 'Clear glottal stops around k’a’.', category: 'Questions' },
        { mayan: "Ink'a' nawaj", english: 'I do not want it', pronunciation: 'een-k!ah nah-WAHZH', stressHint: 'Pop k’ cleanly in ink’a’.', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Time, Sun & Rain',
      subtitle: 'Describing weather and daily rhythms in Alta Verapaz and Toledo.',
      grammarNote: 'Notice Q’eqchi’ keeps uvular q’ in q’e/saq’e (sun/day), unlike Yucatec k’iin.',
      items: [
        { mayan: "Saq'e", english: 'Sun / Daylight', pronunciation: 'sah-Q!EH', stressHint: 'Uvular q’ is pronounced further back in the throat than k’.', category: 'Time', cognateId: 'sun_day' },
        { mayan: "Hab'", english: 'Rain', pronunciation: 'hahb', stressHint: 'Final b’ is softly implosive.', category: 'Weather', cognateId: 'rain' },
        { mayan: 'Wulaj / Ewer', english: 'Tomorrow / Yesterday', pronunciation: 'woo-LAHZH / eh-WEHR', stressHint: 'Pair with verbs to anchor time.', category: 'Time' },
      ],
    },
    7: {
      title: 'Family & Respect',
      subtitle: 'Warm kinship terms and heart-centered greetings.',
      grammarNote: 'Many Q’eqchi’ expressions center on ch’ool (heart/mind).',
      items: [
        { mayan: "In na' / In yuwa'", english: 'My mother / My father', pronunciation: 'een nah / een yoo-WAH', stressHint: 'Sharp final glottal stops.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: "Ma us laa ch'ool?", english: 'Is your heart good?', pronunciation: 'mah oos lah ch!ohl', stressHint: 'Pop ch’ in ch’ool.', category: 'Respect', cognateId: 'greeting_how' },
        { mayan: "Ochoch", english: 'Home / Dwelling', pronunciation: 'oh-CHOHCH', stressHint: 'Possessed home across K’iche’an languages.', category: 'Classifiers', cognateId: 'house' },
      ],
    },
    8: {
      title: 'Market & Sharing Food',
      subtitle: 'Essential Q’eqchi’ market questions and staples.',
      grammarNote: 'Polite market speech begins with a greeting before asking price (jarub’?).',
      items: [
        { mayan: "Jarub' xtz'aq?", english: 'How much does it cost?', pronunciation: 'hah-ROOB shts!ahq', stressHint: 'x = “sh”, ts’ pops cleanly.', category: 'Market' },
        { mayan: "Ha' / Wa", english: 'Water / Tortilla', pronunciation: 'hah / wah', stressHint: 'Notice h in ha’ vs. Yucatec ja’.', category: 'Food', cognateId: 'water' },
        { mayan: 'Ixim', english: 'Corn / Maize', pronunciation: 'ee-SHEEM', stressHint: 'Shared across every Mayan branch.', category: 'Food', cognateId: 'corn' },
      ],
    },
    9: {
      title: 'Highland Forest & Sky',
      subtitle: 'Nature roots connecting Q’eqchi’ mountains and lowlands.',
      grammarNote: 'K’iche’ (forest) derives directly from che’ (tree).',
      items: [
        { mayan: "K'iche'", english: 'Forest / Woods', pronunciation: 'k!ee-CHEH', stressHint: 'Pop k’ and end crisply on che’.', category: 'Nature', cognateId: 'forest' },
        { mayan: 'Choxa', english: 'Sky', pronunciation: 'choh-SHAH', stressHint: 'Remember x = “sh”.', category: 'Nature', cognateId: 'sky' },
        { mayan: "Che'", english: 'Tree / Wood', pronunciation: 'cheh', stressHint: 'Identical across four major branches.', category: 'Nature', cognateId: 'tree' },
      ],
    },
    10: {
      title: 'Gratitude & Community',
      subtitle: 'Warm Q’eqchi’ blessings and everyday fluency.',
      grammarNote: 'B’anyox blends traditional courtesy and everyday warmth.',
      items: [
        { mayan: "B'anyox", english: 'Thank you', pronunciation: 'bahn-YOHSH', stressHint: 'Final x sounds like “sh”.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: "Us laa b'e", english: 'May your road be good', pronunciation: 'oos lah beh', stressHint: 'Blessing for travelers.', category: 'Blessings', cognateId: 'road' },
        { mayan: "Sahil ch'ool", english: 'Joy / Peace of heart', pronunciation: 'sah-HEEL ch!ohl', stressHint: 'Literally “clarity/joy of heart”.', category: 'Fluency' },
      ],
    },
  },
  kiche: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Asking politely and saying “no” in K’iche’.',
      grammarNote: 'K’iche’ opens questions with jas (what), jachin (who), or jawi (where).',
      items: [
        { mayan: 'Jas?', english: 'What?', pronunciation: 'hahs', stressHint: 'Soft breathy j.', category: 'Questions' },
        { mayan: 'Jawi katbe wi?', english: 'Where are you going?', pronunciation: 'hah-WEE kaht-BEH wee', stressHint: 'Natural everyday K’iche’ question.', category: 'Questions' },
        { mayan: 'Man utz taj', english: 'It is not good', pronunciation: 'mahn oots tahzh', stressHint: 'Negation frames the word (man … taj).', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Sun, Days & Rain',
      subtitle: 'Highland timekeeping terms and weather.',
      grammarNote: 'K’iche’ preserves the classic uvular q’ in q’ij (sun/day).',
      items: [
        { mayan: "Q'ij", english: 'Sun / Day', pronunciation: 'q!eeh', stressHint: 'Deep uvular q’ click.', category: 'Time', cognateId: 'sun_day' },
        { mayan: "Jab'", english: 'Rain', pronunciation: 'hahb', stressHint: 'Matches Q’eqchi’ hab’.', category: 'Weather', cognateId: 'rain' },
        { mayan: 'Chwe’q / Iwir', english: 'Tomorrow / Yesterday', pronunciation: 'chwehq / ee-WEER', stressHint: 'Anchors past and future clauses.', category: 'Time' },
      ],
    },
    7: {
      title: 'Respect & Kinship',
      subtitle: 'Addressing family and elders warmly.',
      grammarNote: 'Possessive nu- (my) attaches to kinship nouns like nan (mother) and tat (father).',
      items: [
        { mayan: 'Nunan / Nutat', english: 'My mother / My father', pronunciation: 'noo-NAHN / noo-TAHT', stressHint: 'Clear nu- prefix.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: 'La utz a wach?', english: 'How are you?', pronunciation: 'lah oots ah WAHCH', stressHint: 'Lit. “Is your face well?”.', category: 'Respect', cognateId: 'greeting_how' },
        { mayan: 'Ja / Ochoch', english: 'House / Home', pronunciation: 'hah / oh-CHOHCH', stressHint: 'Shared Highland words for home.', category: 'Classifiers', cognateId: 'house' },
      ],
    },
    8: {
      title: 'At the Highland Market',
      subtitle: 'Prices, food staples, and polite requests.',
      grammarNote: 'Use “Joropa’ rajil?” to ask the price politely.',
      items: [
        { mayan: "Joropa' rajil?", english: 'How much does it cost?', pronunciation: 'hoh-roh-PAH rah-HEEL', stressHint: 'Crisp stop after joropa’.', category: 'Market' },
        { mayan: 'Wa / Ixim', english: 'Tortilla / Corn', pronunciation: 'wah / ee-SHEEM', stressHint: 'x = “sh” in ixim.', category: 'Food', cognateId: 'corn' },
        { mayan: "Ha' / Ja'", english: 'Water', pronunciation: 'hah', stressHint: 'Short crisp glottal stop.', category: 'Food', cognateId: 'water' },
      ],
    },
    9: {
      title: 'Forest, Tree & Sky',
      subtitle: 'Landscape roots in the Guatemalan highlands.',
      grammarNote: 'Notice k’echelaj (forest) and kaj (sky).',
      items: [
        { mayan: "K'echelaj", english: 'Forest / Woods', pronunciation: 'k!eh-chay-LAHZH', stressHint: 'Built from the *che’ (tree) root.', category: 'Nature', cognateId: 'forest' },
        { mayan: "Che'", english: 'Tree / Wood', pronunciation: 'cheh', stressHint: 'Shared across four Mayan branches.', category: 'Nature', cognateId: 'tree' },
        { mayan: 'Kaj', english: 'Sky', pronunciation: 'kahzh', stressHint: 'Compare Yucatec ka’an.', category: 'Nature', cognateId: 'sky' },
      ],
    },
    10: {
      title: 'Gratitude & Fluency',
      subtitle: 'Traditional K’iche’ thanks and parting wishes.',
      grammarNote: 'Maltyox is heard throughout the Guatemalan highlands every day.',
      items: [
        { mayan: 'Maltyox', english: 'Thank you', pronunciation: 'mahl-TYOHSH', stressHint: 'Final x sounds like “sh”.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: "Utz a b'e", english: 'Have a good path', pronunciation: 'oots ah beh', stressHint: 'Kind blessing for travelers.', category: 'Blessings', cognateId: 'road' },
        { mayan: "Jun, ka'ib', oxib'", english: 'One, two, three', pronunciation: 'hoon, kah-EEB, oh-SHEEB', stressHint: 'Retains full -ib’ ending.', category: 'Counting', cognateId: 'three' },
      ],
    },
  },
  kaqchikel: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Core Kaqchikel question words and polite negation.',
      grammarNote: 'Kaqchikel shares close grammar with K’iche’, using achike (what) and mani (no).',
      items: [
        { mayan: 'Achike?', english: 'What?', pronunciation: 'ah-chee-KEH', stressHint: 'Clear, even syllables.', category: 'Questions' },
        { mayan: 'Akuchi’ yab’e wi?', english: 'Where are you going?', pronunciation: 'ah-koo-CHEE yah-BEH wee', stressHint: 'Glottal catch in akuchi’.', category: 'Questions' },
        { mayan: 'Mani', english: 'No / Not', pronunciation: 'mah-NEE', stressHint: 'Common polite refusal.', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Time & Seasons',
      subtitle: 'Talking about day, rain, and tomorrow in Kaqchikel.',
      grammarNote: 'Uvular q’ is preserved in q’ij (sun/day).',
      items: [
        { mayan: "Q'ij", english: 'Sun / Day', pronunciation: 'q!eeh', stressHint: 'Back-of-throat uvular q’.', category: 'Time', cognateId: 'sun_day' },
        { mayan: "Jäb'", english: 'Rain', pronunciation: 'hahb', stressHint: 'Relaxed vowel ä.', category: 'Weather', cognateId: 'rain' },
        { mayan: 'Chwa’q', english: 'Tomorrow', pronunciation: 'chwahq', stressHint: 'Sharp final q.', category: 'Time' },
      ],
    },
    7: {
      title: 'Family & Respect',
      subtitle: 'Possessive forms with family and home.',
      grammarNote: 'Prefix nu- marks “my” in Kaqchikel.',
      items: [
        { mayan: 'Nute’ / Nutata’', english: 'My mother / My father', pronunciation: 'noo-TEH / noo-tah-TAH', stressHint: 'Final glottal stops on both.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: 'Ütz awäch?', english: 'How are you?', pronunciation: 'oots ah-WAHCH', stressHint: 'Warm daily greeting.', category: 'Respect', cognateId: 'greeting_how' },
        { mayan: 'Jay', english: 'House', pronunciation: 'hahy', stressHint: 'Related to K’iche’ ja.', category: 'Classifiers', cognateId: 'house' },
      ],
    },
    8: {
      title: 'Market & Staples',
      subtitle: 'Everyday food and counting at the plaza.',
      grammarNote: 'Notice ixim (corn) and way (tortilla).',
      items: [
        { mayan: "Janpe' rajil?", english: 'How much is it?', pronunciation: 'hahn-PEH rah-HEEL', stressHint: 'Ask after a warm greeting.', category: 'Market' },
        { mayan: 'Ixim / Way', english: 'Corn / Tortilla', pronunciation: 'ee-SHEEM / wahy', stressHint: 'x = “sh”.', category: 'Food', cognateId: 'corn' },
        { mayan: "Ya'", english: 'Water', pronunciation: 'yah', stressHint: 'Sharp final glottal stop.', category: 'Food', cognateId: 'water' },
      ],
    },
    9: {
      title: 'Nature & Land',
      subtitle: 'Mountains, trees, and sky in Kaqchikel.',
      grammarNote: 'Che’ (tree) and kaj (sky) link directly across the highlands.',
      items: [
        { mayan: "K'echelaj", english: 'Forest / Woods', pronunciation: 'k!eh-chay-LAHZH', stressHint: 'Pop initial k’.', category: 'Nature', cognateId: 'forest' },
        { mayan: "Che'", english: 'Tree / Wood', pronunciation: 'cheh', stressHint: 'Crisp glottal stop.', category: 'Nature', cognateId: 'tree' },
        { mayan: 'Kaj', english: 'Sky', pronunciation: 'kahzh', stressHint: 'Compare Yucatec ka’an.', category: 'Nature', cognateId: 'sky' },
      ],
    },
    10: {
      title: 'Gratitude & Fluency',
      subtitle: 'Warm Kaqchikel closings and thanks.',
      grammarNote: 'Matyox is the beloved everyday thank-you.',
      items: [
        { mayan: 'Matyox', english: 'Thank you', pronunciation: 'mah-TYOHSH', stressHint: 'x = “sh”.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: 'Chawila’ awi’', english: 'Take care of yourself', pronunciation: 'chah-wee-LAH ah-WEE', stressHint: 'Common farewell.', category: 'Blessings' },
        { mayan: "B'ey", english: 'Road / Path', pronunciation: 'beh-y', stressHint: 'Part of the shared *b’eh root.', category: 'Fluency', cognateId: 'road' },
      ],
    },
  },
  mam: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Core Mam questions and negation expressions.',
      grammarNote: 'Mam uses distinct Mamean consonants including retroflex ch and crisp ejectives.',
      items: [
        { mayan: 'Ti’?', english: 'What?', pronunciation: 'tee (stop)', stressHint: 'Short glottal stop.', category: 'Questions' },
        { mayan: 'Ja’?', english: 'Where?', pronunciation: 'hah (stop)', stressHint: 'Soft j with crisp end.', category: 'Questions' },
        { mayan: 'Mi’n', english: 'No / Do not', pronunciation: 'meen', stressHint: 'Internal glottal catch.', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Sun, Days & Time',
      subtitle: 'Highland western Guatemalan time terms.',
      grammarNote: 'Notice q’ij (sun/day) connects Mamean with K’iche’an.',
      items: [
        { mayan: "Q'ij", english: 'Sun / Day', pronunciation: 'q!eeh', stressHint: 'Deep uvular q’.', category: 'Time', cognateId: 'sun_day' },
        { mayan: "Jb'al", english: 'Rain', pronunciation: 'hbahl', stressHint: 'Clustered opening consonant.', category: 'Weather', cognateId: 'rain' },
        { mayan: "Nchi'j", english: 'Tomorrow', pronunciation: 'ncheeh', stressHint: 'Glottal catch before final j.', category: 'Time' },
      ],
    },
    7: {
      title: 'Respect & Kinship',
      subtitle: 'Family and greeting phrases in Mam.',
      grammarNote: 'Mam greetings often ask about your spirit/state gently.',
      items: [
        { mayan: 'Ttxu / Tman', english: 'Mother / Father', pronunciation: 'ttshoo / tmahn', stressHint: 'Characteristic Mam initial clusters.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: 'Ja', english: 'House', pronunciation: 'hah', stressHint: 'Matches K’iche’ ja.', category: 'Classifiers', cognateId: 'house' },
        { mayan: 'Jun', english: 'One (1)', pronunciation: 'hoon', stressHint: 'Shared across all Mayan languages.', category: 'Counting', cognateId: 'one' },
      ],
    },
    8: {
      title: 'Market & Staples',
      subtitle: 'Daily staples: water, corn, and tortillas.',
      grammarNote: 'Ixi’n preserves the classic corn root.',
      items: [
        { mayan: "A'", english: 'Water', pronunciation: 'ah (stop)', stressHint: 'Drops the initial h found in Q’eqchi’ ha’.', category: 'Food', cognateId: 'water' },
        { mayan: "Ixi'n", english: 'Corn / Maize', pronunciation: 'ee-SHEEN', stressHint: 'x = “sh”.', category: 'Food', cognateId: 'corn' },
        { mayan: 'Wa', english: 'Tortilla / Food', pronunciation: 'wah', stressHint: 'Short open vowel.', category: 'Food', cognateId: 'tortilla' },
      ],
    },
    9: {
      title: 'Nature & Highland Woods',
      subtitle: 'Trees, sky, and land in Mam.',
      grammarNote: 'Tze’ (tree) keeps the older *t/tz sound compared to Yucatec che’.',
      items: [
        { mayan: "Tze'", english: 'Tree / Wood', pronunciation: 'tseh (stop)', stressHint: 'Compare with Yucatec che’.', category: 'Nature', cognateId: 'tree' },
        { mayan: "K'ul", english: 'Forest / Bush', pronunciation: 'k!ool', stressHint: 'Pop k’ clearly.', category: 'Nature', cognateId: 'forest' },
        { mayan: "Kya'j", english: 'Sky', pronunciation: 'kyahzh', stressHint: 'Palatalized k + y.', category: 'Nature', cognateId: 'sky' },
      ],
    },
    10: {
      title: 'Gratitude & Fluency',
      subtitle: 'Respectful closings in Mam.',
      grammarNote: 'Chjonte is the warm traditional Mam word for thank you.',
      items: [
        { mayan: 'Chjonte', english: 'Thank you', pronunciation: 'chhohn-TEH', stressHint: 'Soft breathy j after ch.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: "B'e", english: 'Road / Path', pronunciation: 'beh', stressHint: 'Shared *b’eh root.', category: 'Fluency', cognateId: 'road' },
        { mayan: 'B’anx', english: 'Good / Well', pronunciation: 'bahnsh', stressHint: 'x = “sh”.', category: 'Dialogue' },
      ],
    },
  },
  chol: {
    5: {
      title: 'Questions & Negation',
      subtitle: 'Ch’ol questions and polite “no” expressions in Chiapas.',
      grammarNote: 'Ch’ol uses chuki (what), baki (where), and ma’añ (no/not).',
      items: [
        { mayan: 'Chuki?', english: 'What?', pronunciation: 'choo-KEE', stressHint: 'Even, crisp vowels.', category: 'Questions' },
        { mayan: 'Baki?', english: 'Where?', pronunciation: 'bah-KEE', stressHint: 'Leads the question clause.', category: 'Questions' },
        { mayan: "Ma'añ", english: 'No / There is not', pronunciation: 'mah-AHN', stressHint: 'Clear glottal catch + palatal ñ.', category: 'Negation', cognateId: 'negation' },
      ],
    },
    6: {
      title: 'Sun, Days & Time',
      subtitle: 'Daily sun and rain in Ch’ol.',
      grammarNote: 'Ch’ol keeps k’in (sun/day) very close to Yucatec k’iin.',
      items: [
        { mayan: "K'in", english: 'Sun / Day', pronunciation: 'k!een', stressHint: 'Pop k’ cleanly.', category: 'Time', cognateId: 'sun_day' },
        { mayan: 'Ja’al', english: 'Rain', pronunciation: 'hah-AHL', stressHint: 'Built directly on ja’ (water).', category: 'Weather', cognateId: 'rain' },
        { mayan: "Ijk'äl", english: 'Tomorrow', pronunciation: 'eehk!-AHL', stressHint: 'Soft j + ejective k’.', category: 'Time' },
      ],
    },
    7: {
      title: 'Family & Respect',
      subtitle: 'Home and kinship words in Ch’ol.',
      grammarNote: 'Notice ototy (house/home) echoes Highland ochoch.',
      items: [
        { mayan: "Ña' / Tat", english: 'Mother / Father', pronunciation: 'nyah / taht', stressHint: 'Ch’ol frequently palatalizes n to ñ.', category: 'Kinship', cognateId: 'my_mother' },
        { mayan: 'Ototy', english: 'House / Home', pronunciation: 'oh-TOHTY', stressHint: 'Light palatal final t.', category: 'Classifiers', cognateId: 'house' },
        { mayan: 'Jun', english: 'One (1)', pronunciation: 'hoon', stressHint: 'Pan-Mayan root.', category: 'Counting', cognateId: 'one' },
      ],
    },
    8: {
      title: 'Market & Staples',
      subtitle: 'Everyday food staples in Chiapas communities.',
      grammarNote: 'Ja’ (water), ixim (corn), and waj (tortilla) link Ch’ol closely to Yucatec.',
      items: [
        { mayan: "Ja'", english: 'Water', pronunciation: 'hah', stressHint: 'End with a sharp glottal stop.', category: 'Food', cognateId: 'water' },
        { mayan: 'Ixim / Waj', english: 'Corn / Tortilla', pronunciation: 'ee-SHEEM / wahzh', stressHint: 'x = “sh”.', category: 'Food', cognateId: 'corn' },
        { mayan: 'Jayp’e?', english: 'How much / How many?', pronunciation: 'hahy-p!eh', stressHint: 'Classifier -p’e for objects.', category: 'Market' },
      ],
    },
    9: {
      title: 'Forest, Tree & Sky',
      subtitle: 'Rainforest terms around Palenque and Chiapas.',
      grammarNote: 'Te’ (tree) preserves the older Proto-Mayan *t sound.',
      items: [
        { mayan: "Te'", english: 'Tree / Wood', pronunciation: 'teh (stop)', stressHint: 'Classic Ch’olan consonant.', category: 'Nature', cognateId: 'tree' },
        { mayan: 'Te’el', english: 'Forest / Woods', pronunciation: 'teh-EHL', stressHint: 'Derived from te’ (tree).', category: 'Nature', cognateId: 'forest' },
        { mayan: 'Panchan', english: 'Sky / Above', pronunciation: 'pahn-CHAHN', stressHint: 'Literally “on top of the sky”.', category: 'Nature', cognateId: 'sky' },
      ],
    },
    10: {
      title: 'Gratitude & Fluency',
      subtitle: 'Warm Ch’ol greetings and thanks.',
      grammarNote: 'Wokolix awal is one of the warmest ways to express deep thanks in Ch’ol.',
      items: [
        { mayan: 'Wokolix awal', english: 'Thank you', pronunciation: 'woh-koh-LEESH ah-WAHL', stressHint: 'Pronounce x as “sh”.', category: 'Fluency', cognateId: 'thanks' },
        { mayan: 'Bij', english: 'Road / Path', pronunciation: 'beezh', stressHint: 'Cognate to Yucatec bej/beel.', category: 'Fluency', cognateId: 'road' },
        { mayan: 'Uts’at', english: 'Good / Well', pronunciation: 'oo-ts!aht', stressHint: 'Pop ts’ cleanly.', category: 'Dialogue' },
      ],
    },
  },
};

export function getNativeAdvancedUnits(languageId: Exclude<LanguageId, 'yucatec'>): Unit[] {
  const pack = NATIVE_BRANCH_DATA[languageId];
  const levels: Array<5 | 6 | 7 | 8 | 9 | 10> = [5, 6, 7, 8, 9, 10];
  const images: Record<number, string> = {
    5: UNIT_IMAGES.greetings,
    6: UNIT_IMAGES.dailyLife,
    7: UNIT_IMAGES.greetings,
    8: UNIT_IMAGES.dailyLife,
    9: UNIT_IMAGES.nature,
    10: UNIT_IMAGES.greetings,
  };

  return levels.map((lvl) => {
    const info = pack[lvl];
    const unitId = `${languageId}-l${lvl}-u1`;
    const lessonId = `${languageId}-l${lvl}-l1`;
    const items: VocabItem[] = info.items.map((entry, idx) => ({
      id: `${languageId}-l${lvl}-n${idx + 1}`,
      languageId,
      level: lvl,
      unitId,
      lessonId,
      mayan: entry.mayan,
      english: entry.english,
      pronunciation: entry.pronunciation,
      stressHint: entry.stressHint,
      literalBreakdown: [{ part: entry.mayan, gloss: entry.english }],
      exampleMayan: entry.mayan,
      exampleEnglish: entry.english,
      category: entry.category,
      cognateId: entry.cognateId,
      builderTokens: entry.mayan.replace(/[?.!,]/g, '').split(/\s+/).slice(0, 5),
      acceptedAnswers: [entry.english.toLowerCase().replace(/[?.!,]/g, '').trim()],
    }));

    return {
      id: unitId,
      level: lvl,
      number: `Unit ${lvl}`,
      title: info.title,
      description: info.subtitle,
      imagePath: images[lvl],
      imageAlt: `${info.title} editorial illustration`,
      lessons: [
        {
          id: lessonId,
          unitId,
          level: lvl,
          number: 'Lesson 1',
          title: info.title,
          subtitle: info.subtitle,
          grammarNote: info.grammarNote,
          xpReward: 25 + lvl,
          items,
        },
      ],
    };
  });
}
