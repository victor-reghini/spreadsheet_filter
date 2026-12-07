import { WorkbookExporterPort } from '../../application/ports/WorkbookExporterPort.js';

const INVALID_SHEET_CHARS = /[:\\/?*[\]]/g;
const MAX_EXCEL_SHEET_NAME = 31;

/**
 * SheetJS adapter implementing WorkbookExporterPort to export selected columns to XLSX.
 */
export class SheetJsWorkbookExporter extends WorkbookExporterPort {
  /**
   * @param {typeof import('xlsx')} xlsxLib
   */
  constructor(xlsxLib) {
    super();
    if (!xlsxLib || typeof xlsxLib.writeFile !== 'function') {
      throw new Error('Biblioteca SheetJS (XLSX) não está disponível para exportação.');
    }
    this.xlsx = xlsxLib;
  }

  /**
   * @param {import('../../domain/entities/Sheet.js').Sheet[]} sheets
   * @param {string} outputFileName
   */
  exportSheets(sheets, outputFileName) {
    const workbook = this.xlsx.utils.book_new();
    const usedNames = new Set();

    for (const sheet of sheets) {
      const projectedRows = sheet.projectRows();
      const worksheet = this.xlsx.utils.json_to_sheet(projectedRows, {
        header: [...sheet.selectedColumns],
      });
      const safeName = this.#uniqueSheetName(sheet.name, usedNames);
      usedNames.add(safeName);
      this.xlsx.utils.book_append_sheet(workbook, worksheet, safeName);
    }

    this.xlsx.writeFile(workbook, outputFileName);
  }

  /**
   * Sanitizes and deduplicates sheet names to satisfy Excel's 31-char limit.
   * @param {string} rawName
   * @param {Set<string>} usedNames
   * @returns {string}
   */
  #uniqueSheetName(rawName, usedNames) {
    const sanitized = (rawName || 'Aba')
      .replace(INVALID_SHEET_CHARS, '_')
      .trim()
      .slice(0, MAX_EXCEL_SHEET_NAME) || 'Aba';

    if (!usedNames.has(sanitized)) {
      return sanitized;
    }

    let counter = 2;
    while (counter < 1000) {
      const suffix = `_${counter}`;
      const candidate = `${sanitized.slice(0, MAX_EXCEL_SHEET_NAME - suffix.length)}${suffix}`;
      if (!usedNames.has(candidate)) {
        return candidate;
      }
      counter += 1;
    }
    return `Aba_${Date.now()}`.slice(0, MAX_EXCEL_SHEET_NAME);
  }
}
