/**
 * Output port defining how raw spreadsheet files are parsed into a Workbook entity.
 */
export class WorkbookParserPort {
  /**
   * @param {File} _file
   * @returns {Promise<import('../../domain/entities/Workbook.js').Workbook>}
   */
  async parse(_file) {
    throw new Error('WorkbookParserPort.parse() must be implemented by an adapter.');
  }
}
