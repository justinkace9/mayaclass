export type LanguageId =
  | 'yucatec'
  | 'mopan'
  | 'qeqchi'
  | 'kiche'
  | 'kaqchikel'
  | 'mam'
  | 'chol';

export type LevelNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type AppView = 'learn' | 'math' | 'sentences' | 'translator' | 'sounds' | 'vocabulary';

export type VoiceName = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
export type DefaultSpeed = 'normal' | 'slow';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface LevelMeta {
  level: LevelNumber;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export interface LiteralPart {
  part: string;
  gloss: string;
}

export interface VocabItem {
  id: string;
  languageId: LanguageId;
  level: LevelNumber;
  unitId: string;
  lessonId: string;
  mayan: string;
  english: string;
  pronunciation: string;
  stressHint: string;
  literalBreakdown: LiteralPart[];
  exampleMayan: string;
  exampleEnglish: string;
  category: string;
  cognateId?: string;
  acceptedAnswers?: string[];
  builderTokens?: string[];
  grammarTip?: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  level: LevelNumber;
  number: string;
  title: string;
  subtitle: string;
  grammarNote: string;
  xpReward: number;
  items: VocabItem[];
}

export interface Unit {
  id: string;
  level: LevelNumber;
  number: string;
  title: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  lessons: Lesson[];
}

export interface SoundEntry {
  symbol: string;
  label: string;
  description: string;
  exampleMayan: string;
  exampleEnglish: string;
  pronunciation: string;
}

export interface OrthographyPitfall {
  title: string;
  symbols: string;
  explanation: string;
  exampleMayan: string;
  examplePronunciation: string;
  exampleEnglish: string;
}

export interface MinimalPairItem {
  id: string;
  focus: string;
  prompt: string;
  wordA: { mayan: string; pronunciation: string; meaning: string };
  wordB: { mayan: string; pronunciation: string; meaning: string };
  correctSide: 'A' | 'B';
  question: string;
  explanation: string;
}

export interface SoundsGuideData {
  overview: string;
  ejectives: SoundEntry[];
  vowelsAndStress: SoundEntry[];
  pitfalls: OrthographyPitfall[];
  practicePairs: MinimalPairItem[];
}

export interface CognateForm {
  mayan: string;
  pronunciation: string;
  note?: string;
}

export interface CognateGroup {
  id: string;
  concept: string;
  protoHint?: string;
  soundShiftNote: string;
  forms: {
    yucatec: CognateForm;
    mopan: CognateForm;
    qeqchi: CognateForm;
    kiche: CognateForm;
  };
}

export interface LanguageProfile {
  id: LanguageId;
  name: string;
  shortName: string;
  nativeLabel: string;
  branch: string;
  region: string;
  speakersNote: string;
  orthographyNote: string;
  orthographyHighlights: string[];
  speechCodes: string[];
  units: Unit[];
  soundsGuide: SoundsGuideData;
}

export interface LearnerProgress {
  selectedLanguage: LanguageId;
  selectedLevel: LevelNumber;
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  completedLessons: string[];
  starredWords: string[];
  mathSolvedCount?: number;
  translationsCount?: number;
  earnedBadges?: string[];
}
