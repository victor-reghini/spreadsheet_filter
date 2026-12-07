import { createIcon } from '../icons/IconRegistry.js';

/**
 * View rendering worksheet navigation tabs with keyboard arrow support.
 */
export class SheetTabsView {
  /**
   * @param {object} params
   * @param {HTMLElement} params.wrapper
   * @param {HTMLElement} params.labelIcon
   * @param {HTMLElement} params.tabList
   * @param {(sheetIndex: number) => void} params.onSelectSheet
   */
  constructor({ wrapper, labelIcon, tabList, onSelectSheet }) {
    this.wrapper = wrapper;
    this.tabList = tabList;
    this.onSelectSheet = onSelectSheet;

    labelIcon.replaceChildren(createIcon('layers', { size: 16 }));
    this.tabList.addEventListener('keydown', event => this.#handleKeyDown(event));
  }

  /**
   * @param {import('../../domain/entities/Workbook.js').Workbook | null} workbook
   */
  render(workbook) {
    if (!workbook) {
      this.wrapper.classList.add('is-hidden');
      this.tabList.replaceChildren();
      return;
    }

    this.wrapper.classList.remove('is-hidden');
    const fragment = document.createDocumentFragment();

    workbook.sheets.forEach((sheet, index) => {
      const isSelected = index === workbook.activeSheetIndex;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sheet-tab';
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(isSelected));
      button.setAttribute('tabindex', isSelected ? '0' : '-1');
      button.dataset.sheetIndex = String(index);

      const titleSpan = document.createElement('span');
      titleSpan.textContent = sheet.name;

      const countSpan = document.createElement('span');
      countSpan.className = 'sheet-tab__count';
      countSpan.textContent = sheet.rowCount.toLocaleString('pt-BR');

      button.append(titleSpan, countSpan);
      button.addEventListener('click', () => this.onSelectSheet(index));
      fragment.appendChild(button);
    });

    this.tabList.replaceChildren(fragment);
  }

  /**
   * @param {KeyboardEvent} event
   */
  #handleKeyDown(event) {
    const tabs = Array.from(this.tabList.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) {
      return;
    }

    const currentIndex = tabs.indexOf(/** @type {Element} */ (document.activeElement));
    if (currentIndex === -1) {
      return;
    }

    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const targetTab = /** @type {HTMLButtonElement} */ (tabs[nextIndex]);
    targetTab.focus();
    const sheetIndex = Number(targetTab.dataset.sheetIndex);
    if (Number.isInteger(sheetIndex)) {
      this.onSelectSheet(sheetIndex);
    }
  }
}
