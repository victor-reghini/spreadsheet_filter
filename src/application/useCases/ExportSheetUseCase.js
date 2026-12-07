/**
 * Use case for exporting the active sheet or all configured sheets to XLSX.
 */
export class ExportSheetUseCase {
  /**
   * @param {object} deps
   * @param {import('../ports/WorkbookExporterPort.js').WorkbookExporterPort} deps.workbookExporter
   * @param {import('../state/AppStateStore.js').AppStateStore} deps.stateStore
   */
  constructor({ workbookExporter, stateStore }) {
    this.workbookExporter = workbookExporter;
    this.stateStore = stateStore;
  }

  exportActiveSheet() {
    const { workbook } = this.stateStore.getState();
    if (!workbook) {
      this.stateStore.setState({ errorMessage: 'Carregue uma planilha antes de exportar.' });
      return;
    }

    const activeSheet = workbook.activeSheet;
    if (activeSheet.selectedColumns.length === 0) {
      this.stateStore.setState({
        errorMessage: 'Selecione pelo menos uma coluna na aba atual para exportar.',
      });
      return;
    }

    const outputFileName = this.#buildFileName(workbook.fileName, activeSheet.name);
    try {
      this.workbookExporter.exportSheets([activeSheet], outputFileName);
      this.stateStore.setState({ errorMessage: null });
    } catch {
      this.stateStore.setState({
        errorMessage: 'Não foi possível gerar o arquivo de exportação.',
      });
    }
  }

  exportAllSheets() {
    const { workbook } = this.stateStore.getState();
    if (!workbook) {
      this.stateStore.setState({ errorMessage: 'Carregue uma planilha antes de exportar.' });
      return;
    }

    const exportableSheets = workbook.getExportableSheets();
    if (exportableSheets.length === 0) {
      this.stateStore.setState({
        errorMessage: 'Nenhuma aba possui colunas selecionadas para exportação.',
      });
      return;
    }

    const outputFileName = this.#buildFileName(workbook.fileName, 'filtrado');
    try {
      this.workbookExporter.exportSheets(exportableSheets, outputFileName);
      this.stateStore.setState({ errorMessage: null });
    } catch {
      this.stateStore.setState({
        errorMessage: 'Não foi possível gerar o arquivo com todas as abas.',
      });
    }
  }

  /**
   * @param {string} originalFileName
   * @param {string} suffix
   * @returns {string}
   */
  #buildFileName(originalFileName, suffix) {
    const base = (originalFileName || 'planilha')
      .replace(/\.[^.]+$/, '')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    const cleanSuffix = (suffix || 'filtrado')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    return `${base || 'planilha'}_${cleanSuffix || 'filtrado'}.xlsx`;
  }
}
