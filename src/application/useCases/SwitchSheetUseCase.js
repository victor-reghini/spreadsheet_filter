import { DomainError } from '../../domain/errors/DomainError.js';

/**
 * Use case for switching the active worksheet tab in a multi-sheet workbook.
 */
export class SwitchSheetUseCase {
  /**
   * @param {object} deps
   * @param {import('../state/AppStateStore.js').AppStateStore} deps.stateStore
   */
  constructor({ stateStore }) {
    this.stateStore = stateStore;
  }

  /**
   * @param {number} sheetIndex
   */
  execute(sheetIndex) {
    const { workbook } = this.stateStore.getState();
    if (!workbook) {
      return;
    }

    try {
      const nextWorkbook = workbook.withActiveSheetIndex(sheetIndex);
      this.stateStore.setState({
        workbook: nextWorkbook,
        errorMessage: null,
      });
    } catch (error) {
      if (error instanceof DomainError) {
        this.stateStore.setState({ errorMessage: error.message });
      }
    }
  }
}
