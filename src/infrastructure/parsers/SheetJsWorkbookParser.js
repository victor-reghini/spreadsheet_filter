import { WorkbookParserPort } from '../../application/ports/WorkbookParserPort.js';
import { Sheet } from '../../domain/entities/Sheet.js';
import { Workbook } from '../../domain/entities/Workbook.js';
import { EmptyWorkbookError } from '../../domain/errors/DomainError.js';
import { SupportedFormat } from '../../domain/valueObjects/SupportedFormat.js';

/**
 * SheetJS adapter implementing WorkbookParserPort for .xlsx, .xls, and .csv files.
 */
export class SheetJsWorkbookParser extends WorkbookParserPort {
  /**
   * @param {typeof import('xlsx')} xlsxLib
   */
  constructor(xlsxLib) {
    super();
    if (!xlsxLib || typeof xlsxLib.read !== 'function') {
      throw new Error('Biblioteca SheetJS (XLSX) não está disponível.');
    }
    this.xlsx = xlsxLib;
  }

  /**
   * @param {File} file
   * @returns {Promise<Workbook>}
   */
  async parse(file) {
    const format = SupportedFormat.assertSupported(file.name);
    const isCsv = SupportedFormat.isCsv(file.name);

    const rawWorkbook = isCsv
      ? this.xlsx.read(await file.text(), { type: 'string', raw: false })
      : this.xlsx.read(new Uint8Array(await file.arrayBuffer()), { type: 'array' });

    const sheetNames = Array.isArray(rawWorkbook?.SheetNames) ? rawWorkbook.SheetNames : [];
    if (sheetNames.length === 0) {
      throw new EmptyWorkbookError(file.name);
    }

    const sheets = [];
    for (let index = 0; index < sheetNames.length; index += 1) {
      const rawName = sheetNames[index];
      const worksheet = rawWorkbook.Sheets?.[rawName];
      if (!worksheet) {
        continue;
      }

      const displayName = isCsv
        ? this.#deriveCsvSheetName(file.name)
        : rawName || `Aba ${index + 1}`;

      const rows = this.xlsx.utils.sheet_to_json(worksheet, { defval: '' });
      const columns = this.#extractColumns(worksheet, rows);

      if (columns.length === 0 && rows.length === 0) {
        continue;
      }

      sheets.push(
        new Sheet({
          name: displayName,
          columns,
          rows,
        }),
      );
    }

    if (sheets.length === 0) {
      throw new EmptyWorkbookError(file.name);
    }

    return new Workbook({
      fileName: file.name,
      format,
      fileSize: file.size ?? 0,
      sheets,
    });
  }

  /**
   * Collects ordered unique column names across all parsed rows, falling back to row 1 headers.
   * @param {object} worksheet
   * @param {Record<string, unknown>[]} rows
   * @returns {string[]}
   */
  #extractColumns(worksheet, rows) {
    const columnSet = new Set();
    for (const row of rows) {
      if (row && typeof row === 'object') {
        for (const key of Object.keys(row)) {
          columnSet.add(key);
        }
      }
    }

    if (columnSet.size > 0) {
      return [...columnSet];
    }

    const headerMatrix = this.xlsx.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: '',
    });
    const firstRow = Array.isArray(headerMatrix[0]) ? headerMatrix[0] : [];
    return firstRow
      .map(cell => String(cell ?? '').trim())
      .filter(Boolean);
  }

  /**
   * @param {string} filename
   * @returns {string}
   */
  #deriveCsvSheetName(filename) {
    const stripped = filename.replace(/\.[^.]+$/, '').trim();
    return (stripped || 'CSV').slice(0, 31);
  }
}
