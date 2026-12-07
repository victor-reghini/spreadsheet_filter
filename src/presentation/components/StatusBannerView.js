import { createIcon } from '../icons/IconRegistry.js';

/**
 * View rendering dismissible validation and runtime error alerts.
 */
export class StatusBannerView {
  /**
   * @param {object} params
   * @param {HTMLElement} params.container
   * @param {HTMLElement} params.iconContainer
   * @param {HTMLElement} params.messageElement
   * @param {HTMLButtonElement} params.dismissButton
   * @param {() => void} params.onDismiss
   */
  constructor({ container, iconContainer, messageElement, dismissButton, onDismiss }) {
    this.container = container;
    this.messageElement = messageElement;

    iconContainer.replaceChildren(createIcon('alertCircle', { size: 18 }));
    dismissButton.replaceChildren(createIcon('close', { size: 16 }));
    dismissButton.addEventListener('click', onDismiss);
  }

  /**
   * @param {string | null} errorMessage
   */
  render(errorMessage) {
    if (!errorMessage) {
      this.container.classList.add('is-hidden');
      this.messageElement.textContent = '';
      return;
    }
    this.messageElement.textContent = errorMessage;
    this.container.classList.remove('is-hidden');
  }
}
