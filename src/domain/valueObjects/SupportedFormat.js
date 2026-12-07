import { UnsupportedFileFormatError } from '../errors/DomainError.js';

/**
 * Value object encapsulating supported spreadsheet file formats.
 */
export class SupportedFormat {
  static SUPPORTED_EXTENSIONS = Object.freeze(['.xlsx', '.xls', '.csv']);
  static ACCEPT_ATTRIBUTE = '.xlsx,.xls,.csv';

  /**
   * Extracts the lowercase extension including leading dot, or empty string.
   * @param {string} filename
   * @returns {string}
   */
  static extractExtension(filename) {
    if (typeof filename !== 'string') {
      return '';
    }
    const trimmed = filename.trim();
    const lastDot = trimmed.lastIndexOf('.');
    if (lastDot <= 0 || lastDot === trimmed.length - 1) {
      return '';
    }
    return trimmed.slice(lastDot).toLowerCase();
  }

  /**
   * Checks whether the given filename has a supported extension.
   * @param {string} filename
   * @returns {boolean}
   */
  static isSupported(filename) {
    const ext = SupportedFormat.extractExtension(filename);
    return SupportedFormat.SUPPORTED_EXTENSIONS.includes(ext);
  }

  /**
   * Validates the filename and returns its normalized extension.
   * @param {string} filename
   * @returns {string}
   */
  static assertSupported(filename) {
    const ext = SupportedFormat.extractExtension(filename);
    if (!SupportedFormat.SUPPORTED_EXTENSIONS.includes(ext)) {
      throw new UnsupportedFileFormatError(
        filename || '(sem nome)',
        SupportedFormat.SUPPORTED_EXTENSIONS,
      );
    }
    return ext;
  }

  /**
   * Checks whether the filename represents a CSV file.
   * @param {string} filename
   * @returns {boolean}
   */
  static isCsv(filename) {
    return SupportedFormat.extractExtension(filename) === '.csv';
  }
}
