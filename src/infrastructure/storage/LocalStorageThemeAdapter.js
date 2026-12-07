import { ThemeStoragePort } from '../../application/ports/ThemeStoragePort.js';

const THEME_STORAGE_KEY = 'spreadsheet-filter-theme';

/**
 * Browser localStorage + matchMedia adapter for persisting theme preferences.
 */
export class LocalStorageThemeAdapter extends ThemeStoragePort {
  /**
   * @returns {'light' | 'dark' | null}
   */
  getSavedTheme() {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * @param {'light' | 'dark'} theme
   */
  saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or privacy-mode restrictions.
    }
  }

  /**
   * @returns {'light' | 'dark'}
   */
  getSystemTheme() {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  }
}
