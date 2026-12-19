import { LearnerProgress } from '../types/curriculum';

export interface BadgeDef {
  id: string;
  title: string;
  mayanSubtitle: string;
  description: string;
  requirementLabel: string;
  current: (p: LearnerProgress) => number;
  target: number;
}

export interface RankTier {
  level: number;
  title: string;
  mayanName: string;
  minXp: number;
}

export const RANK_TIERS: RankTier[] = [
  { level: 1, title: 'Listener', mayanName: 'U’uyaj', minXp: 0 },
  { level: 2, title: 'Path Walker', mayanName: 'Xíimbal', minXp: 60 },
  { level: 3, title: 'Word Keeper', mayanName: 'T’aan', minXp: 150 },
  { level: 4, title: 'Counter of Days', mayanName: 'Aj K’iin', minXp: 300 },
  { level: 5, title: 'Storyteller', mayanName: 'Tsikbal', minXp: 500 },
  { level: 6, title: 'MayaAtlas Scholar', mayanName: 'Na’at', minXp: 800 },
];

export const BADGES: BadgeDef[] = [
  {
    id: 'first-lesson',
    title: 'First Greeting',
    mayanSubtitle: 'Bix a beel',
    description: 'Complete your very first MayaAtlas lesson.',
    requirementLabel: '1 lesson completed',
    current: (p) => p.completedLessons.length,
    target: 1,
  },
  {
    id: 'five-lessons',
    title: 'Dedicated Scholar',
    mayanSubtitle: 'J-kaambal',
    description: 'Complete 5 lessons across any Mayan language.',
    requirementLabel: '5 lessons completed',
    current: (p) => p.completedLessons.length,
    target: 5,
  },
  {
    id: 'math-starter',
    title: 'Shell & Dot Initiate',
    mayanSubtitle: 'Xook',
    description: 'Solve 3 interactive Mayan vigesimal math problems.',
    requirementLabel: '3 math challenges',
    current: (p) => p.mathSolvedCount ?? 0,
    target: 3,
  },
  {
    id: 'math-master',
    title: 'Scribe of Bars',
    mayanSubtitle: 'Aj Xook',
    description: 'Solve 10 Mayan dot-and-bar math problems.',
    requirementLabel: '10 math challenges',
    current: (p) => p.mathSolvedCount ?? 0,
    target: 10,
  },
  {
    id: 'word-collector',
    title: 'Lexicon Keeper',
    mayanSubtitle: 'T’aanilo’ob',
    description: 'Bookmark or save 5 Mayan words or phrases.',
    requirementLabel: '5 saved items',
    current: (p) => p.starredWords.length,
    target: 5,
  },
  {
    id: 'translator-pro',
    title: 'Bridge Builder',
    mayanSubtitle: 'Súut t’aan',
    description: 'Generate 3 translations in the Live Translator.',
    requirementLabel: '3 translations',
    current: (p) => p.translationsCount ?? 0,
    target: 3,
  },
  {
    id: 'streak-3',
    title: 'Three-Day Sun',
    mayanSubtitle: 'Óox k’iin',
    description: 'Keep your study streak burning for 3 consecutive days.',
    requirementLabel: '3-day streak',
    current: (p) => p.streak,
    target: 3,
  },
  {
    id: 'xp-250',
    title: 'Jade Medallion',
    mayanSubtitle: 'Yáax tun',
    description: 'Earn 250 total XP across lessons, math, and practice.',
    requirementLabel: '250 XP earned',
    current: (p) => p.xp,
    target: 250,
  },
];

export function getLearnerRank(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPercent: number;
} {
  let current = RANK_TIERS[0];
  let next: RankTier | null = null;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }
  const span = next.minXp - current.minXp;
  const pct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPercent: pct };
}

export function computeUnlockedBadgeIds(progress: LearnerProgress): string[] {
  return BADGES.filter((b) => b.current(progress) >= b.target).map((b) => b.id);
}
