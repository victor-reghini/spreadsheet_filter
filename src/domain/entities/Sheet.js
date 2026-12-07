import { InvalidSheetError } from '../errors/DomainError.js';

/**
 * Immutable entity representing a single worksheet and its active column selection.
 */
export class Sheet {
  /**
   * @param {object} params
   * @param {string} params.name
   * @param {string[]} params.columns
   * @param {Record<string, unknown>[]} params.rows
   * @param {string[]} [params.selectedColumns]
   */
  constructor({ name, columns, rows, selectedColumns }) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new InvalidSheetError('A aba da planilha precisa ter um nome válido.');
    }

    const normalizedColumns = Array.isArray(columns) ? [...columns] : [];
    const normalizedRows = Array.isArray(rows) ? rows : [];
    const columnSet = new Set(normalizedColumns);

    const initialSelection = Array.isArray(selectedColumns)
      ? selectedColumns.filter(col => columnSet.has(col))
      : [...normalizedColumns];

    this.name = name;
    this.columns = Object.freeze(normalizedColumns);
    this.rows = Object.freeze(normalizedRows);
    this.selectedColumns = Object.freeze([...new Set(initialSelection)]);
    Object.freeze(this);
  }

  /** @returns {number} */
  get rowCount() {
    return this.rows.length;
  }

  /** @returns {number} */
  get columnCount() {
    return this.columns.length;
  }

  /** @returns {boolean} */
  get isEmpty() {
    return this.rows.length === 0;
  }

  /**
   * Returns columns that are not currently selected, preserving original order.
   * @returns {string[]}
   */
  getAvailableColumns() {
    const selected = new Set(this.selectedColumns);
    return this.columns.filter(col => !selected.has(col));
  }

  /**
   * Returns a new Sheet with the given column appended to selectedColumns.
   * @param {string} columnName
   * @returns {Sheet}
   */
  withAddedColumn(columnName) {
    if (!this.columns.includes(columnName)) {
      throw new InvalidSheetError(`Coluna "${columnName}" não existe na aba "${this.name}".`);
    }
    if (this.selectedColumns.includes(columnName)) {
      return this;
    }
    return this.#cloneWithSelection([...this.selectedColumns, columnName]);
  }

  /**
   * Returns a new Sheet with the given column removed from selectedColumns.
   * @param {string} columnName
   * @returns {Sheet}
   */
  withRemovedColumn(columnName) {
    if (!this.selectedColumns.includes(columnName)) {
      return this;
    }
    return this.#cloneWithSelection(
      this.selectedColumns.filter(col => col !== columnName),
    );
  }

  /**
   * Returns a new Sheet with selectedColumns updated to match orderedColumns.
   * @param {string[]} orderedColumns
   * @returns {Sheet}
   */
  withReorderedColumns(orderedColumns) {
    if (!Array.isArray(orderedColumns)) {
      throw new InvalidSheetError('A ordenação das colunas deve ser uma lista.');
    }
    const validColumns = new Set(this.columns);
    for (const col of orderedColumns) {
      if (!validColumns.has(col)) {
        throw new InvalidSheetError(`Coluna "${col}" não existe na aba "${this.name}".`);
      }
    }
    return this.#cloneWithSelection([...new Set(orderedColumns)]);
  }

  /**
   * Moves a selected column one step up (-1) or down (+1).
   * @param {string} columnName
   * @param {-1 | 1} direction
   * @returns {Sheet}
   */
  withMovedColumn(columnName, direction) {
    const currentIndex = this.selectedColumns.indexOf(columnName);
    if (currentIndex === -1) {
      return this;
    }
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= this.selectedColumns.length) {
      return this;
    }
    const nextOrder = [...this.selectedColumns];
    const [moved] = nextOrder.splice(currentIndex, 1);
    nextOrder.splice(targetIndex, 0, moved);
    return this.#cloneWithSelection(nextOrder);
  }

  /**
   * Returns a new Sheet with all available columns selected in original order.
   * @returns {Sheet}
   */
  withAllColumnsSelected() {
    return this.#cloneWithSelection([...this.columns]);
  }

  /**
   * Returns a new Sheet with no columns selected.
   * @returns {Sheet}
   */
  withClearedColumns() {
    if (this.selectedColumns.length === 0) {
      return this;
    }
    return this.#cloneWithSelection([]);
  }

  /**
   * Projects rows to contain only the selected columns in their active order.
   * @returns {Record<string, unknown>[]}
   */
  projectRows() {
    if (this.selectedColumns.length === 0) {
      return [];
    }
    return this.rows.map(row => {
      const projected = {};
      for (const col of this.selectedColumns) {
        projected[col] = row[col] ?? '';
      }
      return projected;
    });
  }

  /**
   * @param {string[]} nextSelection
   * @returns {Sheet}
   */
  #cloneWithSelection(nextSelection) {
    return new Sheet({
      name: this.name,
      columns: [...this.columns],
      rows: /** @type {Record<string, unknown>[]} */ (this.rows),
      selectedColumns: nextSelection,
    });
  }
}
