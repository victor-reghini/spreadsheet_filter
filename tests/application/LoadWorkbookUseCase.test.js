import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AppStateStore } from '../../src/application/state/AppStateStore.js';
import { LoadWorkbookUseCase } from '../../src/application/useCases/LoadWorkbookUseCase.js';
import { Sheet } from '../../src/domain/entities/Sheet.js';
import { Workbook } from '../../src/domain/entities/Workbook.js';

describe('LoadWorkbookUseCase', () => {
  it('transitions loading -> ready and stores parsed workbook', async () => {
    const store = new AppStateStore();
    const statuses = [];
    store.subscribe(s => statuses.push(s.status));

    const expectedWorkbook = new Workbook({
      fileName: 'dados.xlsx',
      format: '.xlsx',
      sheets: [new Sheet({ name: 'Aba1', columns: ['A'], rows: [{ A: 1 }] })],
    });

    const parser = {
      async parse() {
        return expectedWorkbook;
      },
    };

    const useCase = new LoadWorkbookUseCase({ workbookParser: parser, stateStore: store });
    await useCase.execute({ name: 'dados.xlsx', size: 1024 });

    assert.deepEqual(statuses, ['loading', 'ready']);
    assert.equal(store.getState().workbook, expectedWorkbook);
    assert.equal(store.getState().errorMessage, null);
  });

  it('sets error state for unsupported file format without calling parser', async () => {
    const store = new AppStateStore();
    let parserCalled = false;
    const parser = {
      async parse() {
        parserCalled = true;
        return null;
      },
    };

    const useCase = new LoadWorkbookUseCase({ workbookParser: parser, stateStore: store });
    await useCase.execute({ name: 'invalido.pdf', size: 100 });

    assert.equal(parserCalled, false);
    assert.equal(store.getState().status, 'error');
    assert.match(store.getState().errorMessage, /Formato não suportado/);
  });

  it('preserves previously loaded workbook if a subsequent file fails to parse', async () => {
    const existingWorkbook = new Workbook({
      fileName: 'anterior.xlsx',
      format: '.xlsx',
      sheets: [new Sheet({ name: 'Aba1', columns: ['A'], rows: [{ A: 1 }] })],
    });
    const store = new AppStateStore({ status: 'ready', workbook: existingWorkbook });

    const parser = {
      async parse() {
        throw new Error('corrupted');
      },
    };

    const useCase = new LoadWorkbookUseCase({ workbookParser: parser, stateStore: store });
    await useCase.execute({ name: 'corrompido.xls', size: 200 });

    assert.equal(store.getState().status, 'ready');
    assert.equal(store.getState().workbook, existingWorkbook);
    assert.ok(store.getState().errorMessage);
  });
});
