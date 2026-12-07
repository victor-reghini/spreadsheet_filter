import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SupportedFormat } from '../../src/domain/valueObjects/SupportedFormat.js';
import { UnsupportedFileFormatError } from '../../src/domain/errors/DomainError.js';

describe('SupportedFormat', () => {
  it('accepts xlsx, xls, and csv regardless of case', () => {
    assert.equal(SupportedFormat.isSupported('dados.xlsx'), true);
    assert.equal(SupportedFormat.isSupported('RELATORIO.XLS'), true);
    assert.equal(SupportedFormat.isSupported('clientes.Csv'), true);
  });

  it('rejects unsupported extensions and files without extension', () => {
    assert.equal(SupportedFormat.isSupported('documento.pdf'), false);
    assert.equal(SupportedFormat.isSupported('dados.json'), false);
    assert.equal(SupportedFormat.isSupported('sem_extensao'), false);
    assert.equal(SupportedFormat.isSupported('.gitignore'), false);
  });

  it('assertSupported returns normalized extension or throws UnsupportedFileFormatError', () => {
    assert.equal(SupportedFormat.assertSupported('planilha.XLSX'), '.xlsx');
    assert.equal(SupportedFormat.assertSupported('planilha.xls'), '.xls');
    assert.equal(SupportedFormat.assertSupported('planilha.csv'), '.csv');

    assert.throws(
      () => SupportedFormat.assertSupported('arquivo.txt'),
      UnsupportedFileFormatError,
    );
  });

  it('detects csv files correctly', () => {
    assert.equal(SupportedFormat.isCsv('export.CSV'), true);
    assert.equal(SupportedFormat.isCsv('export.xlsx'), false);
  });
});
