import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Sheet } from '../../src/domain/entities/Sheet.js';
import { InvalidSheetError } from '../../src/domain/errors/DomainError.js';

describe('Sheet', () => {
  const sampleRows = [
    { Nome: 'Ana', Idade: 30, Cidade: 'Curitiba' },
    { Nome: 'Bruno', Idade: 25, Cidade: 'Recife' },
  ];

  it('selects all columns by default and computes available columns', () => {
    const sheet = new Sheet({
      name: 'Clientes',
      columns: ['Nome', 'Idade', 'Cidade'],
      rows: sampleRows,
    });

    assert.deepEqual(sheet.selectedColumns, ['Nome', 'Idade', 'Cidade']);
    assert.deepEqual(sheet.getAvailableColumns(), []);
    assert.equal(sheet.rowCount, 2);
  });

  it('supports immutable add, remove, move, clear, and selectAll operations', () => {
    const initial = new Sheet({
      name: 'Clientes',
      columns: ['Nome', 'Idade', 'Cidade'],
      rows: sampleRows,
      selectedColumns: ['Nome'],
    });

    assert.deepEqual(initial.getAvailableColumns(), ['Idade', 'Cidade']);

    const added = initial.withAddedColumn('Cidade');
    assert.deepEqual(added.selectedColumns, ['Nome', 'Cidade']);
    assert.deepEqual(initial.selectedColumns, ['Nome']);

    const moved = added.withMovedColumn('Cidade', -1);
    assert.deepEqual(moved.selectedColumns, ['Cidade', 'Nome']);

    const removed = moved.withRemovedColumn('Cidade');
    assert.deepEqual(removed.selectedColumns, ['Nome']);

    const cleared = removed.withClearedColumns();
    assert.deepEqual(cleared.selectedColumns, []);

    const all = cleared.withAllColumnsSelected();
    assert.deepEqual(all.selectedColumns, ['Nome', 'Idade', 'Cidade']);
  });

  it('projects rows strictly in selectedColumns order', () => {
    const sheet = new Sheet({
      name: 'Clientes',
      columns: ['Nome', 'Idade', 'Cidade'],
      rows: sampleRows,
      selectedColumns: ['Cidade', 'Nome'],
    });

    const projected = sheet.projectRows();
    assert.deepEqual(projected, [
      { Cidade: 'Curitiba', Nome: 'Ana' },
      { Cidade: 'Recife', Nome: 'Bruno' },
    ]);
    assert.deepEqual(Object.keys(projected[0]), ['Cidade', 'Nome']);
  });

  it('rejects adding or reordering unknown columns', () => {
    const sheet = new Sheet({
      name: 'Clientes',
      columns: ['Nome', 'Idade'],
      rows: sampleRows,
    });

    assert.throws(() => sheet.withAddedColumn('Inexistente'), InvalidSheetError);
    assert.throws(() => sheet.withReorderedColumns(['Nome', 'Inexistente']), InvalidSheetError);
  });
});
