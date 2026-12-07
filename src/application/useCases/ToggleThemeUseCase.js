/**
 * Use case managing light/dark theme initialization and user toggling.
 */
export class ToggleThemeUseCase {
  /**
   * @param {object} deps
   * @param {import('../ports/ThemeStoragePort.js').ThemeStoragePort} deps.themeStorage
   * @param {import('../state/AppStateStore.js').AppStateStore} deps.stateStore
   */
  constructor({ themeStorage, stateStore }) {
    this.themeStorage = themeStorage;
    this.stateStore = stateStore;
  }

  /**
   * Resolves initial theme from persisted preference or OS color scheme.
   */
  initialize() {
    const saved = this.themeStorage.getSavedTheme();
    const resolved = saved === 'dark' || saved === 'light'
      ? saved
      : this.themeStorage.getSystemTheme();

    this.stateStore.setState({ theme: resolved });
  }

  /**
   * Toggles between light and dark themes and persists the choice.
   */
  toggle() {
    const current = this.stateStore.getState().theme;
    const next = current === 'dark' ? 'light' : 'dark';
    this.themeStorage.saveTheme(next);
    this.stateStore.setState({ theme: next });
  }
}
