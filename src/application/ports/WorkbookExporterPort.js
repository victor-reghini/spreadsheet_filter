/**
 * Output port defining how filtered sheets are exported to a spreadsheet file.
 */
export class WorkbookExporterPort {
  /**
   * @param {import('../../domain/entities/Sheet.js').Sheet[]} _sheets
   * @param {string} _outputFileName
   */
  exportSheets(_sheets, _outputFileName) {
    throw new Error('WorkbookExporterPort.exportSheets() must be implemented by an adapter.');
  }
}
