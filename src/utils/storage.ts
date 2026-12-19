import { LanguageId, LearnerProgress, LevelNumber } from '../types/curriculum';

const STORAGE_KEY = 'mayaatlas_progress_v1';
const LEGACY_STORAGE_KEY = 'mayapath_progress_v1';

const VALID_LANGUAGES: LanguageId[] = [
  'yucatec',
  'mopan',
  'qeqchi',
  'kiche',
  'kaqchikel',
  'mam',
  'chol',
];

export const DEFAULT_PROGRESS: LearnerProgress = {
  selectedLanguage: 'yucatec',
  selectedLevel: 1,
  xp: 0,
  streak: 0,
  lastStudyDate: null,
  completedLessons: [],
  starredWords: [],
  mathSolvedCount: 0,
  translationsCount: 0,
  earnedBadges: [],
};

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayIsoDate(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidLanguage(value: unknown): value is LanguageId {
  return typeof value === 'string' && VALID_LANGUAGES.includes(value as LanguageId);
}

function isValidLevel(value: unknown): value is LevelNumber {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 10;
}

export function loadProgress(): LearnerProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);

    if (!raw) {
      return DEFAULT_PROGRESS;
    }

    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    const today = getTodayIsoDate();
    const yesterday = getYesterdayIsoDate();
    const lastDate = typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : null;
    const rawStreak = typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : 0;
    const currentStreak = lastDate === today || lastDate === yesterday ? rawStreak : 0;

    return {
      selectedLanguage: isValidLanguage(parsed.selectedLanguage)
        ? parsed.selectedLanguage
        : 'yucatec',
      selectedLevel: isValidLevel(parsed.selectedLevel) ? parsed.selectedLevel : 1,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      streak: currentStreak,
      lastStudyDate: lastDate,
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.filter((item): item is string => typeof item === 'string')
        : [],
      starredWords: Array.isArray(parsed.starredWords)
        ? parsed.starredWords.filter((item): item is string => typeof item === 'string')
        : [],
      mathSolvedCount:
        typeof parsed.mathSolvedCount === 'number' && parsed.mathSolvedCount >= 0
          ? parsed.mathSolvedCount
          : 0,
      translationsCount:
        typeof parsed.translationsCount === 'number' && parsed.translationsCount >= 0
          ? parsed.translationsCount
          : 0,
      earnedBadges: Array.isArray(parsed.earnedBadges)
        ? parsed.earnedBadges.filter((item): item is string => typeof item === 'string')
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: LearnerProgress): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function applyLessonCompletion(
  progress: LearnerProgress,
  lessonId: string,
  xpEarned: number
): LearnerProgress {
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();

  let nextStreak = progress.streak;
  if (progress.lastStudyDate === today) {
    nextStreak = Math.max(1, progress.streak);
  } else if (progress.lastStudyDate === yesterday) {
    nextStreak = progress.streak + 1;
  } else {
    nextStreak = 1;
  }

  const completedLessons = progress.completedLessons.includes(lessonId)
    ? progress.completedLessons
    : [...progress.completedLessons, lessonId];

  return {
    ...progress,
    xp: progress.xp + xpEarned,
    streak: nextStreak,
    lastStudyDate: today,
    completedLessons,
  };
}
