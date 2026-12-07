/**
 * Output port abstracting theme persistence and system preference detection.
 */
export class ThemeStoragePort {
  /**
   * @returns {'light' | 'dark' | null}
   */
  getSavedTheme() {
    throw new Error('ThemeStoragePort.getSavedTheme() must be implemented by an adapter.');
  }

  /**
   * @param {'light' | 'dark'} _theme
   */
  saveTheme(_theme) {
    throw new Error('ThemeStoragePort.saveTheme() must be implemented by an adapter.');
  }

  /**
   * @returns {'light' | 'dark'}
   */
  getSystemTheme() {
    throw new Error('ThemeStoragePort.getSystemTheme() must be implemented by an adapter.');
  }
}
