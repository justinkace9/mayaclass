import { LanguageId, LanguageProfile, LevelNumber, Unit, VocabItem } from '../types/curriculum';
import { getAdvancedUnitsForLanguage } from './advancedLevels';
import {
  COGNATE_GROUPS,
  LANGUAGE_ORDER,
  LEVELS,
  MAYAN_SPECIAL_CHARACTERS,
} from './cognates';
import {
  CHOL_PROFILE,
  KAQCHIKEL_PROFILE,
  KICHE_PROFILE,
  MAM_PROFILE,
  MOPAN_PROFILE,
  QEQCHI_PROFILE,
} from './otherLanguages';
import { YUCATEC_PROFILE } from './yucatec';

export { COGNATE_GROUPS, LANGUAGE_ORDER, LEVELS, MAYAN_SPECIAL_CHARACTERS };

function withAdvancedLevels(profile: LanguageProfile): LanguageProfile {
  return {
    ...profile,
    units: [...profile.units, ...getAdvancedUnitsForLanguage(profile.id)],
  };
}

export const LANGUAGES: Record<LanguageId, LanguageProfile> = {
  yucatec: withAdvancedLevels(YUCATEC_PROFILE),
  mopan: withAdvancedLevels(MOPAN_PROFILE),
  qeqchi: withAdvancedLevels(QEQCHI_PROFILE),
  kiche: withAdvancedLevels(KICHE_PROFILE),
  kaqchikel: withAdvancedLevels(KAQCHIKEL_PROFILE),
  mam: withAdvancedLevels(MAM_PROFILE),
  chol: withAdvancedLevels(CHOL_PROFILE),
};

export function getAllVocabForLanguage(languageId: LanguageId): VocabItem[] {
  const profile = LANGUAGES[languageId];
  return profile.units.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.items));
}

export function getUnitsForLevel(languageId: LanguageId, level: LevelNumber): Unit[] {
  return LANGUAGES[languageId].units.filter((unit) => unit.level === level);
}

export function getTotalLessonsForLanguage(languageId: LanguageId): number {
  return LANGUAGES[languageId].units.reduce((sum, unit) => sum + unit.lessons.length, 0);
}
