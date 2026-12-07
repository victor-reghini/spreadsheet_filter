import { createIcon } from '../icons/IconRegistry.js';

/**
 * View managing column addition, removal, bulk selection, and drag-and-drop/keyboard ordering.
 */
export class ColumnManagerView {
  /**
   * @param {object} params
   * @param {HTMLElement} params.workspaceSection
   * @param {HTMLElement} params.headerIcon
   * @param {HTMLElement} params.countElement
   * @param {HTMLSelectElement} params.addSelect
   * @param {HTMLButtonElement} params.selectAllButton
   * @param {HTMLButtonElement} params.clearButton
   * @param {HTMLUListElement} params.columnList
   * @param {HTMLElement} params.emptyNote
   * @param {import('../../infrastructure/dragDrop/SortableListAdapter.js').SortableListAdapter} params.sortableAdapter
   * @param {object} params.handlers
   * @param {(columnName: string) => void} params.handlers.onAddColumn
   * @param {(columnName: string) => void} params.handlers.onRemoveColumn
   * @param {(orderedColumns: string[]) => void} params.handlers.onReorderColumns
   * @param {(columnName: string, direction: -1 | 1) => void} params.handlers.onMoveColumn
   * @param {() => void} params.handlers.onSelectAll
   * @param {() => void} params.handlers.onClearAll
   */
  constructor({
    workspaceSection,
    headerIcon,
    countElement,
    addSelect,
    selectAllButton,
    clearButton,
    columnList,
    emptyNote,
    sortableAdapter,
    handlers,
  }) {
    this.workspaceSection = workspaceSection;
    this.countElement = countElement;
    this.addSelect = addSelect;
    this.selectAllButton = selectAllButton;
    this.clearButton = clearButton;
    this.columnList = columnList;
    this.emptyNote = emptyNote;
    this.handlers = handlers;

    headerIcon.replaceChildren(createIcon('columns', { size: 18 }));
    this.selectAllButton.prepend(createIcon('checkAll', { size: 15 }));
    this.clearButton.prepend(createIcon('trash', { size: 15 }));

    this.addSelect.addEventListener('change', () => {
      const value = this.addSelect.value;
      if (value) {
        this.handlers.onAddColumn(value);
      }
      this.addSelect.selectedIndex = 0;
    });

    this.selectAllButton.addEventListener('click', () => this.handlers.onSelectAll());
    this.clearButton.addEventListener('click', () => this.handlers.onClearAll());

    sortableAdapter.attach(this.columnList, ordered => {
      this.handlers.onReorderColumns(ordered);
    });
  }

  /**
   * @param {import('../../domain/entities/Sheet.js').Sheet | null} sheet
   */
  render(sheet) {
    if (!sheet) {
      this.workspaceSection.classList.add('is-hidden');
      this.columnList.replaceChildren();
      return;
    }

    this.workspaceSection.classList.remove('is-hidden');

    const selectedCount = sheet.selectedColumns.length;
    const totalCount = sheet.columnCount;
    this.countElement.textContent = `${selectedCount} de ${totalCount} ativas`;

    this.selectAllButton.disabled = selectedCount === totalCount || totalCount === 0;
    this.clearButton.disabled = selectedCount === 0;

    this.#renderSelectOptions(sheet);
    this.#renderSelectedList(sheet);
  }

  /**
   * @param {import('../../domain/entities/Sheet.js').Sheet} sheet
   */
  #renderSelectOptions(sheet) {
    const available = sheet.getAvailableColumns();
    const fragment = document.createDocumentFragment();

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent =
      available.length > 0
        ? `Adicionar coluna (${available.length} disponíveis)`
        : 'Todas as colunas selecionadas';
    fragment.appendChild(placeholder);

    for (const col of available) {
      const option = document.createElement('option');
      option.value = col;
      option.textContent = col;
      fragment.appendChild(option);
    }

    this.addSelect.replaceChildren(fragment);
    this.addSelect.disabled = available.length === 0;
  }

  /**
   * @param {import('../../domain/entities/Sheet.js').Sheet} sheet
   */
  #renderSelectedList(sheet) {
    const selected = sheet.selectedColumns;
    this.emptyNote.classList.toggle('is-hidden', selected.length > 0);
    this.columnList.classList.toggle('is-hidden', selected.length === 0);

    if (selected.length === 0) {
      this.columnList.replaceChildren();
      return;
    }

    const fragment = document.createDocumentFragment();

    selected.forEach((col, index) => {
      const li = document.createElement('li');
      li.className = 'column-chip';
      li.dataset.column = col;

      const main = document.createElement('div');
      main.className = 'column-chip__main';

      const handle = document.createElement('span');
      handle.className = 'column-chip__handle';
      handle.title = 'Arraste para reordenar';
      handle.appendChild(createIcon('gripVertical', { size: 15 }));

      const label = document.createElement('span');
      label.className = 'column-chip__label';
      label.textContent = col;
      label.title = col;

      main.append(handle, label);

      const actions = document.createElement('div');
      actions.className = 'column-chip__actions';

      const moveUpBtn = document.createElement('button');
      moveUpBtn.type = 'button';
      moveUpBtn.className = 'icon-btn';
      moveUpBtn.disabled = index === 0;
      moveUpBtn.setAttribute('aria-label', `Mover coluna ${col} para cima`);
      moveUpBtn.title = 'Mover para cima';
      moveUpBtn.appendChild(createIcon('chevronUp', { size: 14 }));
      moveUpBtn.addEventListener('click', () => this.handlers.onMoveColumn(col, -1));

      const moveDownBtn = document.createElement('button');
      moveDownBtn.type = 'button';
      moveDownBtn.className = 'icon-btn';
      moveDownBtn.disabled = index === selected.length - 1;
      moveDownBtn.setAttribute('aria-label', `Mover coluna ${col} para baixo`);
      moveDownBtn.title = 'Mover para baixo';
      moveDownBtn.appendChild(createIcon('chevronDown', { size: 14 }));
      moveDownBtn.addEventListener('click', () => this.handlers.onMoveColumn(col, 1));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'icon-btn icon-btn--danger';
      removeBtn.setAttribute('aria-label', `Remover coluna ${col}`);
      removeBtn.title = 'Remover coluna';
      removeBtn.appendChild(createIcon('close', { size: 14 }));
      removeBtn.addEventListener('click', () => this.handlers.onRemoveColumn(col));

      actions.append(moveUpBtn, moveDownBtn, removeBtn);
      li.append(main, actions);
      fragment.appendChild(li);
    });

    this.columnList.replaceChildren(fragment);
  }
}
