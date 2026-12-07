import { DomainError } from '../../domain/errors/DomainError.js';

/**
 * Use case encapsulating column selection and ordering mutations on the active sheet.
 */
export class ManageColumnsUseCase {
  /**
   * @param {object} deps
   * @param {import('../state/AppStateStore.js').AppStateStore} deps.stateStore
   */
  constructor({ stateStore }) {
    this.stateStore = stateStore;
  }

  /** @param {string} columnName */
  addColumn(columnName) {
    this.#updateActiveSheet(sheet => sheet.withAddedColumn(columnName));
  }

  /** @param {string} columnName */
  removeColumn(columnName) {
    this.#updateActiveSheet(sheet => sheet.withRemovedColumn(columnName));
  }

  /** @param {string[]} orderedColumns */
  reorderColumns(orderedColumns) {
    this.#updateActiveSheet(sheet => sheet.withReorderedColumns(orderedColumns));
  }

  /**
   * @param {string} columnName
   * @param {-1 | 1} direction
   */
  moveColumn(columnName, direction) {
    this.#updateActiveSheet(sheet => sheet.withMovedColumn(columnName, direction));
  }

  selectAllColumns() {
    this.#updateActiveSheet(sheet => sheet.withAllColumnsSelected());
  }

  clearColumns() {
    this.#updateActiveSheet(sheet => sheet.withClearedColumns());
  }

  /**
   * @param {(sheet: import('../../domain/entities/Sheet.js').Sheet) => import('../../domain/entities/Sheet.js').Sheet} transform
   */
  #updateActiveSheet(transform) {
    const { workbook } = this.stateStore.getState();
    if (!workbook) {
      return;
    }

    try {
      const updatedSheet = transform(workbook.activeSheet);
      if (updatedSheet === workbook.activeSheet) {
        return;
      }
      this.stateStore.setState({
        workbook: workbook.withUpdatedActiveSheet(updatedSheet),
        errorMessage: null,
      });
    } catch (error) {
      if (error instanceof DomainError) {
        this.stateStore.setState({ errorMessage: error.message });
      }
    }
  }
}
