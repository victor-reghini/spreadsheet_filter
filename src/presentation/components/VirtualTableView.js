import { createIcon } from '../icons/IconRegistry.js';

const DEFAULT_VIEWPORT_HEIGHT = 460;
const INDEX_COLUMN_WIDTH = 64;
const MIN_COL_WIDTH = 130;
const MAX_COL_WIDTH = 320;

/**
 * Virtualized data table view that mounts only the visible rows plus an overscan buffer
 * and removes off-screen rows from the DOM on scroll.
 */
export class VirtualTableView {
  /**
   * @param {object} params
   * @param {HTMLElement} params.headerIcon
   * @param {HTMLElement} params.titleElement
   * @param {HTMLElement} params.metaElement
   * @param {HTMLButtonElement} params.exportActiveButton
   * @param {HTMLButtonElement} params.exportAllButton
   * @param {HTMLElement} params.emptyStateElement
   * @param {HTMLElement} params.emptyStateIcon
   * @param {HTMLElement} params.emptyStateTitle
   * @param {HTMLElement} params.emptyStateDesc
   * @param {HTMLButtonElement} params.emptyStateActionButton
   * @param {HTMLElement} params.viewportElement
   * @param {HTMLTableElement} params.tableElement
   * @param {HTMLElement} params.footerElement
   * @param {HTMLElement} params.windowInfoElement
   * @param {HTMLElement} params.domInfoElement
   * @param {import('../../domain/services/VirtualScrollCalculator.js').VirtualScrollCalculator} params.calculator
   * @param {object} params.handlers
   * @param {() => void} params.handlers.onExportActive
   * @param {() => void} params.handlers.onExportAll
   * @param {() => void} params.handlers.onSelectAllColumns
   */
  constructor({
    headerIcon,
    titleElement,
    metaElement,
    exportActiveButton,
    exportAllButton,
    emptyStateElement,
    emptyStateIcon,
    emptyStateTitle,
    emptyStateDesc,
    emptyStateActionButton,
    viewportElement,
    tableElement,
    footerElement,
    windowInfoElement,
    domInfoElement,
    calculator,
    handlers,
  }) {
    this.titleElement = titleElement;
    this.metaElement = metaElement;
    this.exportActiveButton = exportActiveButton;
    this.exportAllButton = exportAllButton;
    this.emptyStateElement = emptyStateElement;
    this.emptyStateIcon = emptyStateIcon;
    this.emptyStateTitle = emptyStateTitle;
    this.emptyStateDesc = emptyStateDesc;
    this.emptyStateActionButton = emptyStateActionButton;
    this.viewportElement = viewportElement;
    this.tableElement = tableElement;
    this.footerElement = footerElement;
    this.windowInfoElement = windowInfoElement;
    this.domInfoElement = domInfoElement;
    this.calculator = calculator;

    this.rows = [];
    this.columns = [];
    this.lastWindow = null;
    this.tbodyElement = null;
    this.rafId = null;

    headerIcon.replaceChildren(createIcon('table', { size: 18 }));
    this.exportActiveButton.prepend(createIcon('download', { size: 16 }));
    this.exportAllButton.prepend(createIcon('layers', { size: 16 }));

    this.exportActiveButton.addEventListener('click', handlers.onExportActive);
    this.exportAllButton.addEventListener('click', handlers.onExportAll);
    this.emptyStateActionButton.addEventListener('click', handlers.onSelectAllColumns);

    this.viewportElement.addEventListener(
      'scroll',
      () => this.#scheduleRender(),
      { passive: true },
    );

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.rows.length > 0 && this.columns.length > 0) {
          this.#renderWindow(true);
        }
      });
      this.resizeObserver.observe(this.viewportElement);
    }
  }

  /**
   * Updates header metadata, export controls, and virtualized table data for the active sheet.
   * Should only be called when the workbook, active sheet, or selected columns change.
   * @param {import('../../domain/entities/Workbook.js').Workbook | null} workbook
   * @param {{ resetScroll?: boolean }} [options]
   */
  setData(workbook, { resetScroll = true } = {}) {
    if (!workbook) {
      this.rows = [];
      this.columns = [];
      this.lastWindow = null;
      this.tableElement.replaceChildren();
      this.viewportElement.classList.add('is-hidden');
      this.footerElement.classList.add('is-hidden');
      this.emptyStateElement.classList.add('is-hidden');
      this.exportActiveButton.disabled = true;
      this.exportAllButton.classList.add('is-hidden');
      return;
    }

    const sheet = workbook.activeSheet;
    this.titleElement.textContent = `Preview: ${sheet.name}`;
    this.metaElement.textContent = `${sheet.rowCount.toLocaleString('pt-BR')} linhas · ${sheet.selectedColumns.length} colunas`;

    this.exportActiveButton.disabled = sheet.selectedColumns.length === 0;
    this.exportAllButton.classList.toggle('is-hidden', !workbook.hasMultipleSheets);
    this.exportAllButton.disabled = workbook.getExportableSheets().length === 0;

    if (sheet.selectedColumns.length === 0) {
      this.#showEmptyState({
        icon: 'columns',
        title: 'Nenhuma coluna selecionada',
        description: 'Selecione ao menos uma coluna no painel ao lado para visualizar e exportar os dados desta aba.',
        showAction: sheet.columnCount > 0,
      });
      return;
    }

    if (sheet.rowCount === 0) {
      this.#showEmptyState({
        icon: 'table',
        title: 'Esta aba não possui linhas de dados',
        description: 'Os cabeçalhos foram identificados, mas não há registros preenchidos abaixo da primeira linha.',
        showAction: false,
      });
      return;
    }

    this.rows = sheet.rows;
    this.columns = sheet.selectedColumns;
    this.lastWindow = null;

    // Unhide viewport before measuring clientHeight so virtualization calculates real viewport size.
    this.emptyStateElement.classList.add('is-hidden');
    this.viewportElement.classList.remove('is-hidden');
    this.footerElement.classList.remove('is-hidden');

    if (resetScroll) {
      this.viewportElement.scrollTop = 0;
      this.viewportElement.scrollLeft = 0;
    }

    this.#buildTableShell();
    this.#renderWindow(true);
  }

  /**
   * @param {object} params
   * @param {'columns' | 'table'} params.icon
   * @param {string} params.title
   * @param {string} params.description
   * @param {boolean} params.showAction
   */
  #showEmptyState({ icon, title, description, showAction }) {
    this.rows = [];
    this.columns = [];
    this.lastWindow = null;
    this.tableElement.replaceChildren();
    this.viewportElement.classList.add('is-hidden');
    this.footerElement.classList.add('is-hidden');

    this.emptyStateIcon.replaceChildren(createIcon(icon, { size: 22 }));
    this.emptyStateTitle.textContent = title;
    this.emptyStateDesc.textContent = description;
    this.emptyStateActionButton.classList.toggle('is-hidden', !showAction);
    this.emptyStateElement.classList.remove('is-hidden');
  }

  #buildTableShell() {
    const colgroup = document.createElement('colgroup');
    const indexCol = document.createElement('col');
    indexCol.style.width = `${INDEX_COLUMN_WIDTH}px`;
    colgroup.appendChild(indexCol);

    const columnWidths = this.#estimateColumnWidths();
    for (const width of columnWidths) {
      const col = document.createElement('col');
      col.style.width = `${width}px`;
      colgroup.appendChild(col);
    }

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const indexTh = document.createElement('th');
    indexTh.scope = 'col';
    indexTh.className = 'data-table__index-col';
    indexTh.textContent = '#';
    headRow.appendChild(indexTh);

    for (const colName of this.columns) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = colName;
      th.title = colName;
      headRow.appendChild(th);
    }

    thead.appendChild(headRow);

    const tbody = document.createElement('tbody');
    this.tbodyElement = tbody;

    const totalWidth = INDEX_COLUMN_WIDTH + columnWidths.reduce((sum, w) => sum + w, 0);
    this.tableElement.style.minWidth = `${totalWidth}px`;
    this.tableElement.replaceChildren(colgroup, thead, tbody);
  }

  /**
   * Samples header and first 50 rows to compute deterministic column widths.
   * @returns {number[]}
   */
  #estimateColumnWidths() {
    const sampleLimit = Math.min(50, this.rows.length);
    return this.columns.map(colName => {
      let maxLen = colName.length;
      for (let i = 0; i < sampleLimit; i += 1) {
        const value = this.rows[i]?.[colName];
        if (value !== null && value !== undefined) {
          const strLen = String(value).length;
          if (strLen > maxLen) {
            maxLen = strLen;
          }
        }
      }
      const estimated = maxLen * 8.5 + 32;
      return Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, Math.round(estimated)));
    });
  }

  #scheduleRender() {
    if (this.rafId !== null) {
      return;
    }
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.#renderWindow(false);
    });
  }

  /**
   * Computes current virtual window and replaces tbody rows when the slice changes.
   * @param {boolean} force
   */
  #renderWindow(force) {
    if (!this.tbodyElement || this.rows.length === 0 || this.columns.length === 0) {
      return;
    }

    const viewportHeight = this.viewportElement.clientHeight || DEFAULT_VIEWPORT_HEIGHT;
    const scrollTop = this.viewportElement.scrollTop;

    const win = this.calculator.calculate({
      totalItems: this.rows.length,
      viewportHeight,
      scrollTop,
    });

    this.#updateFooter(win);

    if (!force && win.equalsRange(this.lastWindow)) {
      return;
    }
    this.lastWindow = win;

    const fragment = document.createDocumentFragment();
    const colSpan = this.columns.length + 1;

    if (win.topSpacerHeight > 0) {
      fragment.appendChild(this.#createSpacerRow(win.topSpacerHeight, colSpan));
    }

    for (let i = win.startIndex; i < win.endIndex; i += 1) {
      const rowData = this.rows[i];
      const tr = document.createElement('tr');
      tr.className = 'data-table__row';
      tr.setAttribute('aria-rowindex', String(i + 2));

      const indexTd = document.createElement('td');
      indexTd.className = 'data-table__index-col';
      indexTd.textContent = String(i + 1);
      tr.appendChild(indexTd);

      for (const colName of this.columns) {
        const td = document.createElement('td');
        const rawValue = rowData?.[colName];
        const text = rawValue === null || rawValue === undefined ? '' : String(rawValue);
        td.textContent = text;
        if (text) {
          td.title = text;
        }
        tr.appendChild(td);
      }

      fragment.appendChild(tr);
    }

    if (win.bottomSpacerHeight > 0) {
      fragment.appendChild(this.#createSpacerRow(win.bottomSpacerHeight, colSpan));
    }

    this.tbodyElement.replaceChildren(fragment);
  }

  /**
   * @param {number} height
   * @param {number} colSpan
   * @returns {HTMLTableRowElement}
   */
  #createSpacerRow(height, colSpan) {
    const tr = document.createElement('tr');
    tr.className = 'virtual-spacer-row';
    tr.setAttribute('aria-hidden', 'true');
    const td = document.createElement('td');
    td.colSpan = colSpan;
    td.style.height = `${height}px`;
    tr.appendChild(td);
    return tr;
  }

  /**
   * @param {import('../../domain/valueObjects/VirtualWindow.js').VirtualWindow} win
   */
  #updateFooter(win) {
    const startDisplay = (win.visibleStartIndex + 1).toLocaleString('pt-BR');
    const endDisplay = win.visibleEndIndex.toLocaleString('pt-BR');
    const totalDisplay = win.totalItems.toLocaleString('pt-BR');
    this.windowInfoElement.textContent = `Exibindo linhas ${startDisplay}-${endDisplay} de ${totalDisplay}`;
    this.domInfoElement.textContent = `${win.renderedCount} linhas no DOM (scroll virtual ativo)`;
  }
}
