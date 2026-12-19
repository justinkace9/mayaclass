import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DefaultSpeed, LearnerProgress, VocabItem, VoiceName } from '../types/curriculum';

export interface CloudUserPrefs {
  voiceName: VoiceName;
  defaultSpeed: DefaultSpeed;
}

const PREFS_STORAGE_KEY = 'mayaatlas_voice_prefs_v1';

export const VOICE_OPTIONS: Array<{
  id: VoiceName;
  label: string;
  gender: 'Female' | 'Male';
  description: string;
}> = [
  { id: 'Kore', label: 'Kore', gender: 'Female', description: 'Warm, welcoming tutor voice' },
  { id: 'Zephyr', label: 'Zephyr', gender: 'Female', description: 'Bright, crisp pronunciation' },
  { id: 'Puck', label: 'Puck', gender: 'Male', description: 'Friendly, upbeat study coach' },
  { id: 'Charon', label: 'Charon', gender: 'Male', description: 'Calm, steady storyteller' },
  { id: 'Fenrir', label: 'Fenrir', gender: 'Male', description: 'Deep, grounded narrator' },
];

export function loadVoicePrefs(): CloudUserPrefs {
  if (typeof window === 'undefined') {
    return { voiceName: 'Kore', defaultSpeed: 'normal' };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { voiceName: 'Kore', defaultSpeed: 'normal' };
    const parsed = JSON.parse(raw) as Partial<CloudUserPrefs>;
    const validVoice = VOICE_OPTIONS.some((v) => v.id === parsed.voiceName)
      ? (parsed.voiceName as VoiceName)
      : 'Kore';
    const validSpeed: DefaultSpeed = parsed.defaultSpeed === 'slow' ? 'slow' : 'normal';
    return { voiceName: validVoice, defaultSpeed: validSpeed };
  } catch {
    return { voiceName: 'Kore', defaultSpeed: 'normal' };
  }
}

export function saveVoicePrefs(prefs: CloudUserPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'item';
}

export async function mergeAndLoadUserCloudProfile(
  uid: string,
  localProgress: LearnerProgress,
  localPrefs: CloudUserPrefs
): Promise<{
  progress: LearnerProgress;
  prefs: CloudUserPrefs;
  savedTranslations: VocabItem[];
}> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let mergedProgress = localProgress;
  let mergedPrefs = localPrefs;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        selectedLanguage: localProgress.selectedLanguage,
        selectedLevel: localProgress.selectedLevel,
        xp: Math.max(0, Math.floor(localProgress.xp)),
        streak: Math.max(0, Math.floor(localProgress.streak)),
        lastStudyDate: localProgress.lastStudyDate ?? '',
        completedLessons: localProgress.completedLessons.slice(0, 200),
        starredWords: localProgress.starredWords.slice(0, 500),
        mathSolvedCount: Math.max(0, Math.floor(localProgress.mathSolvedCount ?? 0)),
        translationsCount: Math.max(0, Math.floor(localProgress.translationsCount ?? 0)),
        earnedBadges: (localProgress.earnedBadges ?? []).slice(0, 50),
        voiceName: localPrefs.voiceName,
        defaultSpeed: localPrefs.defaultSpeed,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      const cloudCompleted = Array.isArray(data.completedLessons)
        ? (data.completedLessons as string[])
        : [];
      const cloudStarred = Array.isArray(data.starredWords)
        ? (data.starredWords as string[])
        : [];
      const cloudBadges = Array.isArray(data.earnedBadges)
        ? (data.earnedBadges as string[])
        : [];

      const completedLessons = Array.from(
        new Set([...cloudCompleted, ...localProgress.completedLessons])
      ).slice(0, 200);
      const starredWords = Array.from(
        new Set([...cloudStarred, ...localProgress.starredWords])
      ).slice(0, 500);
      const earnedBadges = Array.from(
        new Set([...cloudBadges, ...(localProgress.earnedBadges ?? [])])
      ).slice(0, 50);

      const xp = Math.max(Number(data.xp ?? 0), localProgress.xp);
      const streak = Math.max(Number(data.streak ?? 0), localProgress.streak);
      const mathSolvedCount = Math.max(
        Number(data.mathSolvedCount ?? 0),
        localProgress.mathSolvedCount ?? 0
      );
      const translationsCount = Math.max(
        Number(data.translationsCount ?? 0),
        localProgress.translationsCount ?? 0
      );
      const lastStudyDate =
        (data.lastStudyDate as string) || localProgress.lastStudyDate || null;

      mergedProgress = {
        selectedLanguage: (data.selectedLanguage as LearnerProgress['selectedLanguage']) ?? localProgress.selectedLanguage,
        selectedLevel: (data.selectedLevel as LearnerProgress['selectedLevel']) ?? localProgress.selectedLevel,
        xp,
        streak,
        lastStudyDate,
        completedLessons,
        starredWords,
        mathSolvedCount,
        translationsCount,
        earnedBadges,
      };

      const voiceName = VOICE_OPTIONS.some((v) => v.id === data.voiceName)
        ? (data.voiceName as VoiceName)
        : localPrefs.voiceName;
      const defaultSpeed: DefaultSpeed =
        data.defaultSpeed === 'slow' ? 'slow' : localPrefs.defaultSpeed;

      mergedPrefs = { voiceName, defaultSpeed };

      if (
        xp > Number(data.xp ?? 0) ||
        streak > Number(data.streak ?? 0) ||
        mathSolvedCount > Number(data.mathSolvedCount ?? 0) ||
        translationsCount > Number(data.translationsCount ?? 0) ||
        completedLessons.length > cloudCompleted.length ||
        starredWords.length > cloudStarred.length ||
        earnedBadges.length > cloudBadges.length
      ) {
        await updateDoc(userRef, {
          selectedLanguage: mergedProgress.selectedLanguage,
          selectedLevel: mergedProgress.selectedLevel,
          xp: mergedProgress.xp,
          streak: mergedProgress.streak,
          lastStudyDate: mergedProgress.lastStudyDate ?? '',
          completedLessons: mergedProgress.completedLessons,
          starredWords: mergedProgress.starredWords,
          mathSolvedCount: mergedProgress.mathSolvedCount ?? 0,
          translationsCount: mergedProgress.translationsCount ?? 0,
          earnedBadges: mergedProgress.earnedBadges ?? [],
          voiceName: mergedPrefs.voiceName,
          defaultSpeed: mergedPrefs.defaultSpeed,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Load saved translations subcollection
  let savedTranslations: VocabItem[] = [];
  const savedPath = `users/${uid}/savedTranslations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'savedTranslations'),
      where('uid', '==', uid),
      limit(100)
    );
    const qs = await getDocs(q);
    savedTranslations = qs.docs.map((d) => {
      const item = d.data();
      return {
        id: d.id,
        languageId: item.languageId,
        level: 1,
        unitId: `${item.languageId}-saved`,
        lessonId: 'cloud-saved',
        mayan: item.mayan,
        english: item.english,
        pronunciation: item.pronunciation,
        stressHint: item.stressHint,
        literalBreakdown: [{ part: item.mayan, gloss: item.english }],
        exampleMayan: item.mayan,
        exampleEnglish: item.english,
        category: item.category ?? 'Saved Translation',
      } as VocabItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, savedPath);
  }

  return { progress: mergedProgress, prefs: mergedPrefs, savedTranslations };
}

export async function pushUserCloudState(
  uid: string,
  progress: LearnerProgress,
  prefs: CloudUserPrefs
): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      selectedLanguage: progress.selectedLanguage,
      selectedLevel: progress.selectedLevel,
      xp: Math.max(0, Math.floor(progress.xp)),
      streak: Math.max(0, Math.floor(progress.streak)),
      lastStudyDate: progress.lastStudyDate ?? '',
      completedLessons: progress.completedLessons.slice(0, 200),
      starredWords: progress.starredWords.slice(0, 500),
      mathSolvedCount: Math.max(0, Math.floor(progress.mathSolvedCount ?? 0)),
      translationsCount: Math.max(0, Math.floor(progress.translationsCount ?? 0)),
      earnedBadges: (progress.earnedBadges ?? []).slice(0, 50),
      voiceName: prefs.voiceName,
      defaultSpeed: prefs.defaultSpeed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function pushSavedTranslationToCloud(
  uid: string,
  item: VocabItem
): Promise<void> {
  const safeId = sanitizeDocId(item.id);
  const path = `users/${uid}/savedTranslations/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedTranslations', safeId), {
      uid,
      languageId: item.languageId,
      mayan: item.mayan.slice(0, 240),
      english: item.english.slice(0, 240),
      pronunciation: item.pronunciation.slice(0, 240),
      stressHint: item.stressHint.slice(0, 400),
      category: (item.category || 'Saved Translation').slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
