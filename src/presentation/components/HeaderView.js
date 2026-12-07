import { createIcon } from '../icons/IconRegistry.js';

/**
 * View responsible for the top bar brand icon and light/dark theme toggle button.
 */
export class HeaderView {
  /**
   * @param {object} params
   * @param {HTMLElement} params.brandIconContainer
   * @param {HTMLButtonElement} params.themeToggleButton
   * @param {() => void} params.onToggleTheme
   */
  constructor({ brandIconContainer, themeToggleButton, onToggleTheme }) {
    this.themeToggleButton = themeToggleButton;
    this.currentTheme = null;

    brandIconContainer.replaceChildren(createIcon('spreadsheet', { size: 22 }));
    this.themeToggleButton.addEventListener('click', onToggleTheme);
  }

  /**
   * @param {'light' | 'dark'} theme
   */
  render(theme) {
    if (this.currentTheme === theme && document.documentElement.dataset.theme === theme) {
      return;
    }
    this.currentTheme = theme;
    document.documentElement.dataset.theme = theme;

    const isDark = theme === 'dark';
    const icon = createIcon(isDark ? 'sun' : 'moon', { size: 17 });
    const label = document.createElement('span');
    label.textContent = isDark ? 'Modo claro' : 'Modo escuro';

    this.themeToggleButton.replaceChildren(icon, label);
    this.themeToggleButton.setAttribute('aria-pressed', String(isDark));
    this.themeToggleButton.setAttribute(
      'aria-label',
      isDark ? 'Ativar modo claro' : 'Ativar modo escuro',
    );
  }
}
