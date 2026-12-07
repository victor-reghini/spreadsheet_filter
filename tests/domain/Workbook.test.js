import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Sheet } from '../../src/domain/entities/Sheet.js';
import { Workbook } from '../../src/domain/entities/Workbook.js';
import { EmptyWorkbookError, InvalidSheetError } from '../../src/domain/errors/DomainError.js';

describe('Workbook', () => {
  const sheetA = new Sheet({
    name: 'Vendas',
    columns: ['ID', 'Valor'],
    rows: [{ ID: 1, Valor: 100 }],
  });
  const sheetB = new Sheet({
    name: 'Metas',
    columns: ['Mes', 'Meta'],
    rows: [{ Mes: 'Jan', Meta: 500 }],
    selectedColumns: [],
  });

  it('throws EmptyWorkbookError when constructed with no sheets', () => {
    assert.throws(
      () => new Workbook({ fileName: 'vazio.xlsx', format: '.xlsx', sheets: [] }),
      EmptyWorkbookError,
    );
  });

  it('switches active sheet immutably and validates bounds', () => {
    const wb = new Workbook({
      fileName: 'relatorio.xlsx',
      format: '.xlsx',
      sheets: [sheetA, sheetB],
    });

    assert.equal(wb.hasMultipleSheets, true);
    assert.equal(wb.activeSheet.name, 'Vendas');

    const switched = wb.withActiveSheetIndex(1);
    assert.equal(switched.activeSheet.name, 'Metas');
    assert.equal(wb.activeSheet.name, 'Vendas');

    assert.throws(() => wb.withActiveSheetIndex(5), InvalidSheetError);
    assert.throws(() => wb.withActiveSheetIndex(-1), InvalidSheetError);
  });

  it('returns only sheets with selected columns from getExportableSheets', () => {
    const wb = new Workbook({
      fileName: 'relatorio.xlsx',
      format: '.xlsx',
      sheets: [sheetA, sheetB],
    });

    const exportable = wb.getExportableSheets();
    assert.equal(exportable.length, 1);
    assert.equal(exportable[0].name, 'Vendas');
  });
});
