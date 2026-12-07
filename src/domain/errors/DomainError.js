/**
 * Base class for all domain-level validation and invariant errors.
 */
export class DomainError extends Error {
  /**
   * @param {string} message
   * @param {string} [code]
   */
  constructor(message, code = 'DOMAIN_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
  }
}

/**
 * Raised when a file extension is not supported by the application.
 */
export class UnsupportedFileFormatError extends DomainError {
  /**
   * @param {string} filename
   * @param {readonly string[]} supportedExtensions
   */
  constructor(filename, supportedExtensions) {
    const allowed = supportedExtensions.join(', ');
    super(
      `Formato não suportado para "${filename}". Utilize apenas arquivos ${allowed}.`,
      'UNSUPPORTED_FILE_FORMAT',
    );
    this.filename = filename;
    this.supportedExtensions = supportedExtensions;
  }
}

/**
 * Raised when a workbook contains no readable sheets.
 */
export class EmptyWorkbookError extends DomainError {
  /**
   * @param {string} filename
   */
  constructor(filename) {
    super(
      `O arquivo "${filename}" não possui abas válidas para visualização.`,
      'EMPTY_WORKBOOK',
    );
    this.filename = filename;
  }
}

/**
 * Raised when a sheet operation targets an invalid sheet index or column.
 */
export class InvalidSheetError extends DomainError {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message, 'INVALID_SHEET');
  }
}

/**
 * Raised when an export request cannot be fulfilled.
 */
export class ExportValidationError extends DomainError {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message, 'EXPORT_VALIDATION_ERROR');
  }
}
