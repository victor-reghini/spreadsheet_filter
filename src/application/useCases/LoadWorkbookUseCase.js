import { DomainError } from '../../domain/errors/DomainError.js';
import { SupportedFormat } from '../../domain/valueObjects/SupportedFormat.js';

/**
 * Use case responsible for validating and loading a spreadsheet file into state.
 */
export class LoadWorkbookUseCase {
  /**
   * @param {object} deps
   * @param {import('../ports/WorkbookParserPort.js').WorkbookParserPort} deps.workbookParser
   * @param {import('../state/AppStateStore.js').AppStateStore} deps.stateStore
   */
  constructor({ workbookParser, stateStore }) {
    this.workbookParser = workbookParser;
    this.stateStore = stateStore;
  }

  /**
   * @param {File | null | undefined} file
   * @returns {Promise<void>}
   */
  async execute(file) {
    if (!file) {
      return;
    }

    const previousWorkbook = this.stateStore.getState().workbook;

    try {
      SupportedFormat.assertSupported(file.name);
    } catch (error) {
      this.stateStore.setState({
        status: previousWorkbook ? 'ready' : 'error',
        errorMessage: error instanceof Error ? error.message : 'Formato de arquivo inválido.',
      });
      return;
    }

    this.stateStore.setState({
      status: 'loading',
      errorMessage: null,
    });

    try {
      const workbook = await this.workbookParser.parse(file);
      this.stateStore.setState({
        status: 'ready',
        workbook,
        errorMessage: null,
      });
    } catch (error) {
      const message =
        error instanceof DomainError
          ? error.message
          : 'Não foi possível ler a planilha. Verifique se o arquivo não está corrompido ou protegido por senha.';
      this.stateStore.setState({
        status: previousWorkbook ? 'ready' : 'error',
        workbook: previousWorkbook,
        errorMessage: message,
      });
    }
  }
}
