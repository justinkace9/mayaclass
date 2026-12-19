import { onAuthStateChanged, User } from 'firebase/auth';
import { Award } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AudioPlaybackBar } from './components/AudioPlaybackBar';
import { AwardsModal } from './components/AwardsModal';
import { LearnDashboard } from './components/LearnDashboard';
import { LessonPlayer } from './components/LessonPlayer';
import { LiveTranslator } from './components/LiveTranslator';
import { MathLab } from './components/MathLab';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SentenceLab } from './components/SentenceLab';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SoundsGuide } from './components/SoundsGuide';
import { TopNav } from './components/TopNav';
import { VocabularyBank } from './components/VocabularyBank';
import { BADGES, computeUnlockedBadgeIds } from './data/awards';
import { LANGUAGES } from './data/curriculum';
import { auth, signInWithGooglePopup, signOutUser } from './firebase';
import { AppView, LanguageId, Lesson, LevelNumber, ThemeMode, VocabItem } from './types/curriculum';
import {
  CloudUserPrefs,
  loadVoicePrefs,
  mergeAndLoadUserCloudProfile,
  pushSavedTranslationToCloud,
  pushUserCloudState,
  saveVoicePrefs,
} from './utils/cloudSync';
import { triggerHaptic } from './utils/haptics';
import { applyLessonCompletion, loadProgress, saveProgress } from './utils/storage';
import { applyThemeMode, loadThemeMode, saveThemeMode } from './utils/theme';
import { loadSavedTranslations, saveSavedTranslations } from './utils/translator';

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [prefs, setPrefs] = useState<CloudUserPrefs>(() => loadVoicePrefs());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [isDarkResolved, setIsDarkResolved] = useState(() => applyThemeMode(loadThemeMode()));
  const [savedTranslations, setSavedTranslations] = useState<VocabItem[]>(() =>
    loadSavedTranslations()
  );
  const [activeView, setActiveView] = useState<AppView>('learn');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [awardsOpen, setAwardsOpen] = useState(false);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const skipNextCloudPushRef = useRef(true);
  const progressRef = useRef(progress);
  const prefsRef = useRef(prefs);
  progressRef.current = progress;
  prefsRef.current = prefs;

  const currentLanguage = LANGUAGES[progress.selectedLanguage];

  // Apply theme & listen to system theme changes when mode is 'system'
  useEffect(() => {
    saveThemeMode(themeMode);
    setIsDarkResolved(applyThemeMode(themeMode));

    if (themeMode !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setIsDarkResolved(applyThemeMode('system'));
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themeMode]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveVoicePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    saveSavedTranslations(savedTranslations);
  }, [savedTranslations]);

  // Detect newly unlocked badges & celebrate
  useEffect(() => {
    const unlocked = computeUnlockedBadgeIds(progress);
    const prevEarned = progress.earnedBadges ?? [];
    const newlyEarned = unlocked.filter((id) => !prevEarned.includes(id));
    if (newlyEarned.length > 0) {
      const badge = BADGES.find((b) => b.id === newlyEarned[0]);
      setProgress((prev) => ({
        ...prev,
        earnedBadges: Array.from(new Set([...(prev.earnedBadges ?? []), ...newlyEarned])),
      }));
      if (badge) {
        triggerHaptic('celebrate');
        setBadgeToast(`Badge unlocked: ${badge.title}`);
        const timer = window.setTimeout(() => setBadgeToast(null), 4000);
        return () => window.clearTimeout(timer);
      }
    }
  }, [progress]);

  // Listen for Firebase Auth state changes and merge local guest progress on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setSyncStatus('idle');
        return;
      }

      setSyncStatus('syncing');
      try {
        const merged = await mergeAndLoadUserCloudProfile(
          nextUser.uid,
          progressRef.current,
          prefsRef.current
        );
        skipNextCloudPushRef.current = true;
        setProgress(merged.progress);
        setPrefs(merged.prefs);
        if (merged.savedTranslations.length > 0) {
          setSavedTranslations((prev) => {
            const seen = new Set(
              prev.map((s) => `${s.languageId}:${s.mayan.toLowerCase()}`)
            );
            const additions = merged.savedTranslations.filter(
              (s) => !seen.has(`${s.languageId}:${s.mayan.toLowerCase()}`)
            );
            return additions.length > 0 ? [...additions, ...prev] : prev;
          });
        }
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    });

    return () => unsubscribe();
  }, []);

  // Debounced sync of progress + voice prefs to Firestore when signed in
  useEffect(() => {
    if (!user || !authReady) return;
    if (skipNextCloudPushRef.current) {
      skipNextCloudPushRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(() => {
      void pushUserCloudState(user.uid, progress, prefs)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [user, authReady, progress, prefs]);

  function handleCycleTheme() {
    setThemeMode((prev) => (prev === 'system' ? 'dark' : prev === 'dark' ? 'light' : 'system'));
  }

  function handleSelectLanguage(languageId: LanguageId) {
    setProgress((prev) => ({
      ...prev,
      selectedLanguage: languageId,
    }));
    setActiveLesson(null);
  }

  function handleSelectLevel(level: LevelNumber) {
    setProgress((prev) => ({
      ...prev,
      selectedLevel: level,
    }));
    setActiveLesson(null);
  }

  function handleSelectView(view: AppView) {
    setActiveView(view);
    if (view !== 'learn') {
      setActiveLesson(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleStar(wordId: string) {
    triggerHaptic('toggle');
    setProgress((prev) => {
      const exists = prev.starredWords.includes(wordId);
      const starredWords = exists
        ? prev.starredWords.filter((id) => id !== wordId)
        : [...prev.starredWords, wordId];
      return {
        ...prev,
        starredWords,
      };
    });
  }

  function handleSaveTranslation(item: VocabItem) {
    setSavedTranslations((prev) => {
      const exists = prev.some(
        (s) =>
          s.languageId === item.languageId &&
          s.mayan.toLowerCase() === item.mayan.toLowerCase()
      );
      if (exists) return prev;
      return [item, ...prev];
    });
    setProgress((prev) => ({
      ...prev,
      translationsCount: (prev.translationsCount ?? 0) + 1,
      starredWords: prev.starredWords.includes(item.id)
        ? prev.starredWords
        : [item.id, ...prev.starredWords],
    }));
    if (user) {
      void pushSavedTranslationToCloud(user.uid, item).catch(() => {
        setSyncStatus('error');
      });
    }
  }

  function handleCompleteLesson(lessonId: string, xpEarned: number) {
    triggerHaptic('celebrate');
    setProgress((prev) => applyLessonCompletion(prev, lessonId, xpEarned));
  }

  function handleSolveMathChallenge(xpEarned: number) {
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + xpEarned,
      mathSolvedCount: (prev.mathSolvedCount ?? 0) + 1,
    }));
  }

  async function handleSignIn() {
    await signInWithGooglePopup();
  }

  async function handleSignOut() {
    await signOutUser();
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <TopNav
        activeView={activeView}
        onSelectView={handleSelectView}
        selectedLanguage={progress.selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
        onOpenSettings={() => setSettingsOpen(true)}
        isSignedIn={Boolean(user)}
        themeMode={themeMode}
        onCycleTheme={handleCycleTheme}
        isDarkResolved={isDarkResolved}
      />

      {badgeToast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-xl border border-primary/40 bg-surface px-4 py-2.5 text-sm font-medium text-primary shadow-xl"
        >
          <Award className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>{badgeToast}</span>
        </div>
      )}

      <main className="flex-1 pb-24 md:pb-0">
        {activeView === 'learn' && activeLesson ? (
          <LessonPlayer
            language={currentLanguage}
            lesson={activeLesson}
            starredWords={progress.starredWords}
            onToggleStar={handleToggleStar}
            onCompleteLesson={handleCompleteLesson}
            onBack={() => setActiveLesson(null)}
          />
        ) : activeView === 'learn' ? (
          <LearnDashboard
            language={currentLanguage}
            progress={progress}
            voiceName={prefs.voiceName}
            defaultSpeed={prefs.defaultSpeed}
            onSelectLevel={handleSelectLevel}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onOpenSounds={() => setActiveView('sounds')}
            onOpenAwards={() => setAwardsOpen(true)}
            onSaveDailyWord={handleSaveTranslation}
          />
        ) : activeView === 'math' ? (
          <MathLab
            language={currentLanguage}
            voiceName={prefs.voiceName}
            defaultSpeed={prefs.defaultSpeed}
            onSolveMathChallenge={handleSolveMathChallenge}
          />
        ) : activeView === 'sentences' ? (
          <SentenceLab
            language={currentLanguage}
            voiceName={prefs.voiceName}
            defaultSpeed={prefs.defaultSpeed}
            savedTranslations={savedTranslations}
            onSaveTranslation={handleSaveTranslation}
          />
        ) : activeView === 'translator' ? (
          <LiveTranslator
            language={currentLanguage}
            savedTranslations={savedTranslations}
            onSaveTranslation={handleSaveTranslation}
          />
        ) : activeView === 'sounds' ? (
          <SoundsGuide language={currentLanguage} />
        ) : (
          <VocabularyBank
            language={currentLanguage}
            starredWords={progress.starredWords}
            savedTranslations={savedTranslations}
            onToggleStar={handleToggleStar}
          />
        )}
      </main>

      <AudioPlaybackBar />

      <MobileBottomNav
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenAwards={() => setAwardsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        themeMode={themeMode}
        onCycleTheme={handleCycleTheme}
        isDarkResolved={isDarkResolved}
      />

      <AwardsModal
        open={awardsOpen}
        onClose={() => setAwardsOpen(false)}
        progress={progress}
        isSignedIn={Boolean(user)}
        onSignIn={() => void handleSignIn()}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        language={currentLanguage}
        prefs={prefs}
        onUpdatePrefs={setPrefs}
        themeMode={themeMode}
        onChangeThemeMode={setThemeMode}
        user={user}
        authReady={authReady}
        syncStatus={syncStatus}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <footer className="mt-12 hidden border-t border-border py-6 md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <p>
            MayaAtlas · 7 Mayan Languages · 10 Levels · Vigesimal Math Studio
          </p>
          <p>
            {user
              ? `Synced to Google account · Narrator: ${prefs.voiceName}`
              : `Guest mode (saved locally) · Narrator: ${prefs.voiceName}`}
          </p>
        </div>
      </footer>
    </div>
  );
}
