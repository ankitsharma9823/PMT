import type { ThemeMode } from '@/types';

const THEME_KEY = 'taskboard-theme';
const MODES: ThemeMode[] = ['light', 'dark', 'system'];

/** Reads the preferred theme without letting storage failures break rendering. */
export function readTheme(): ThemeMode {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return MODES.find((mode) => mode === value) ?? 'system';
  } catch {
    return 'system';
  }
}

/** Persists the preferred theme, ignoring unavailable or blocked storage. */
export function writeTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    return;
  }
}

/** Resolves system preference to an explicit theme. */
export function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Applies the resolved theme to the document root. */
export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolveTheme(theme);
}
