import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AppStateStore } from '../../src/application/state/AppStateStore.js';
import { ManageColumnsUseCase } from '../../src/application/useCases/ManageColumnsUseCase.js';
import { Sheet } from '../../src/domain/entities/Sheet.js';
import { Workbook } from '../../src/domain/entities/Workbook.js';

describe('ManageColumnsUseCase', () => {
  it('updates columns on active sheet while keeping other sheets intact', () => {
    const sheet1 = new Sheet({
      name: 'Principal',
      columns: ['A', 'B', 'C'],
      rows: [{ A: 1, B: 2, C: 3 }],
    });
    const sheet2 = new Sheet({
      name: 'Secundaria',
      columns: ['X', 'Y'],
      rows: [{ X: 10, Y: 20 }],
    });
    const workbook = new Workbook({
      fileName: 'multi.xlsx',
      format: '.xlsx',
      sheets: [sheet1, sheet2],
    });

    const store = new AppStateStore({ status: 'ready', workbook });
    const useCase = new ManageColumnsUseCase({ stateStore: store });

    useCase.removeColumn('B');
    assert.deepEqual(store.getState().workbook.activeSheet.selectedColumns, ['A', 'C']);
    assert.deepEqual(store.getState().workbook.sheets[1].selectedColumns, ['X', 'Y']);

    useCase.moveColumn('C', -1);
    assert.deepEqual(store.getState().workbook.activeSheet.selectedColumns, ['C', 'A']);

    useCase.clearColumns();
    assert.deepEqual(store.getState().workbook.activeSheet.selectedColumns, []);

    useCase.selectAllColumns();
    assert.deepEqual(store.getState().workbook.activeSheet.selectedColumns, ['A', 'B', 'C']);
  });
});
