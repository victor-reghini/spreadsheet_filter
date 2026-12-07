import { EmptyWorkbookError, InvalidSheetError } from '../errors/DomainError.js';

/**
 * Aggregate root representing a loaded spreadsheet workbook with one or more sheets.
 */
export class Workbook {
  /**
   * @param {object} params
   * @param {string} params.fileName
   * @param {string} params.format
   * @param {number} [params.fileSize=0]
   * @param {import('./Sheet.js').Sheet[]} params.sheets
   * @param {number} [params.activeSheetIndex=0]
   */
  constructor({ fileName, format, fileSize = 0, sheets, activeSheetIndex = 0 }) {
    if (!Array.isArray(sheets) || sheets.length === 0) {
      throw new EmptyWorkbookError(fileName || 'planilha');
    }

    if (
      !Number.isInteger(activeSheetIndex) ||
      activeSheetIndex < 0 ||
      activeSheetIndex >= sheets.length
    ) {
      throw new InvalidSheetError(`Índice de aba inválido: ${activeSheetIndex}.`);
    }

    this.fileName = fileName;
    this.format = format;
    this.fileSize = fileSize;
    this.sheets = Object.freeze([...sheets]);
    this.activeSheetIndex = activeSheetIndex;
    Object.freeze(this);
  }

  /** @returns {import('./Sheet.js').Sheet} */
  get activeSheet() {
    return this.sheets[this.activeSheetIndex];
  }

  /** @returns {number} */
  get sheetCount() {
    return this.sheets.length;
  }

  /** @returns {boolean} */
  get hasMultipleSheets() {
    return this.sheets.length > 1;
  }

  /** @returns {number} */
  get totalRows() {
    return this.sheets.reduce((sum, sheet) => sum + sheet.rowCount, 0);
  }

  /**
   * Returns a new Workbook focused on the specified sheet index.
   * @param {number} index
   * @returns {Workbook}
   */
  withActiveSheetIndex(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.sheets.length) {
      throw new InvalidSheetError(`Índice de aba inválido: ${index}.`);
    }
    if (index === this.activeSheetIndex) {
      return this;
    }
    return new Workbook({
      fileName: this.fileName,
      format: this.format,
      fileSize: this.fileSize,
      sheets: [...this.sheets],
      activeSheetIndex: index,
    });
  }

  /**
   * Returns a new Workbook with the active sheet replaced by an updated Sheet instance.
   * @param {import('./Sheet.js').Sheet} updatedSheet
   * @returns {Workbook}
   */
  withUpdatedActiveSheet(updatedSheet) {
    const nextSheets = [...this.sheets];
    nextSheets[this.activeSheetIndex] = updatedSheet;
    return new Workbook({
      fileName: this.fileName,
      format: this.format,
      fileSize: this.fileSize,
      sheets: nextSheets,
      activeSheetIndex: this.activeSheetIndex,
    });
  }

  /**
   * Returns sheets that have at least one selected column ready for export.
   * @returns {import('./Sheet.js').Sheet[]}
   */
  getExportableSheets() {
    return this.sheets.filter(sheet => sheet.selectedColumns.length > 0);
  }
}
