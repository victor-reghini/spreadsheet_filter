import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AppStateStore } from '../../src/application/state/AppStateStore.js';
import { ExportSheetUseCase } from '../../src/application/useCases/ExportSheetUseCase.js';
import { Sheet } from '../../src/domain/entities/Sheet.js';
import { Workbook } from '../../src/domain/entities/Workbook.js';

describe('ExportSheetUseCase', () => {
  it('exports active sheet with sanitized filename', () => {
    const sheet1 = new Sheet({
      name: 'Vendas 2026',
      columns: ['ID', 'Total'],
      rows: [{ ID: 1, Total: 50 }],
    });
    const workbook = new Workbook({
      fileName: 'relatorio final.csv',
      format: '.csv',
      sheets: [sheet1],
    });
    const store = new AppStateStore({ status: 'ready', workbook });

    const calls = [];
    const exporter = {
      exportSheets(sheets, fileName) {
        calls.push({ sheets, fileName });
      },
    };

    const useCase = new ExportSheetUseCase({ workbookExporter: exporter, stateStore: store });
    useCase.exportActiveSheet();

    assert.equal(calls.length, 1);
    assert.equal(calls[0].sheets.length, 1);
    assert.equal(calls[0].fileName, 'relatorio_final_Vendas_2026.xlsx');
    assert.equal(store.getState().errorMessage, null);
  });

  it('sets validation error when active sheet has no selected columns', () => {
    const sheet1 = new Sheet({
      name: 'Vendas',
      columns: ['ID'],
      rows: [{ ID: 1 }],
      selectedColumns: [],
    });
    const workbook = new Workbook({
      fileName: 'relatorio.xlsx',
      format: '.xlsx',
      sheets: [sheet1],
    });
    const store = new AppStateStore({ status: 'ready', workbook });

    let exported = false;
    const exporter = {
      exportSheets() {
        exported = true;
      },
    };

    const useCase = new ExportSheetUseCase({ workbookExporter: exporter, stateStore: store });
    useCase.exportActiveSheet();

    assert.equal(exported, false);
    assert.ok(store.getState().errorMessage);
  });

  it('exports all exportable sheets when exportAllSheets is called', () => {
    const sheet1 = new Sheet({ name: 'Aba1', columns: ['A'], rows: [{ A: 1 }] });
    const sheet2 = new Sheet({ name: 'Aba2', columns: ['B'], rows: [{ B: 2 }], selectedColumns: [] });
    const sheet3 = new Sheet({ name: 'Aba3', columns: ['C'], rows: [{ C: 3 }] });

    const workbook = new Workbook({
      fileName: 'multi.xls',
      format: '.xls',
      sheets: [sheet1, sheet2, sheet3],
    });
    const store = new AppStateStore({ status: 'ready', workbook });

    const calls = [];
    const exporter = {
      exportSheets(sheets, fileName) {
        calls.push({ sheets, fileName });
      },
    };

    const useCase = new ExportSheetUseCase({ workbookExporter: exporter, stateStore: store });
    useCase.exportAllSheets();

    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].sheets.map(s => s.name), ['Aba1', 'Aba3']);
    assert.equal(calls[0].fileName, 'multi_filtrado.xlsx');
  });
});
