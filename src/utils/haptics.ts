export type HapticPattern = 'tap' | 'toggle' | 'success' | 'error' | 'celebrate';

const HAPTICS_KEY = 'mayaatlas_haptics_enabled_v1';

export function loadHapticsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(HAPTICS_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveHapticsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HAPTICS_KEY, String(enabled));
  } catch {
    // ignore
  }
}

export function triggerHaptic(pattern: HapticPattern = 'tap'): void {
  if (typeof window === 'undefined') return;
  if (!loadHapticsEnabled()) return;
  const nav = navigator as Navigator & { vibrate?: (p: number | number[]) => boolean };
  if (typeof nav.vibrate !== 'function') return;

  try {
    switch (pattern) {
      case 'tap':
        nav.vibrate(10);
        break;
      case 'toggle':
        nav.vibrate(16);
        break;
      case 'success':
        nav.vibrate([14, 45, 22]);
        break;
      case 'error':
        nav.vibrate([28, 35, 28]);
        break;
      case 'celebrate':
        nav.vibrate([16, 40, 20, 40, 36]);
        break;
    }
  } catch {
    // ignore unsupported device errors
  }
}
