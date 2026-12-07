/**
 * Presentation coordinator subscribing to AppStateStore and updating UI views selectively.
 */
export class AppController {
  /**
   * @param {object} deps
   * @param {import('../application/state/AppStateStore.js').AppStateStore} deps.stateStore
   * @param {import('./components/HeaderView.js').HeaderView} deps.headerView
   * @param {import('./components/StatusBannerView.js').StatusBannerView} deps.statusBannerView
   * @param {import('./components/FileUploadView.js').FileUploadView} deps.fileUploadView
   * @param {import('./components/SheetTabsView.js').SheetTabsView} deps.sheetTabsView
   * @param {import('./components/ColumnManagerView.js').ColumnManagerView} deps.columnManagerView
   * @param {import('./components/VirtualTableView.js').VirtualTableView} deps.virtualTableView
   */
  constructor({
    stateStore,
    headerView,
    statusBannerView,
    fileUploadView,
    sheetTabsView,
    columnManagerView,
    virtualTableView,
  }) {
    this.stateStore = stateStore;
    this.headerView = headerView;
    this.statusBannerView = statusBannerView;
    this.fileUploadView = fileUploadView;
    this.sheetTabsView = sheetTabsView;
    this.columnManagerView = columnManagerView;
    this.virtualTableView = virtualTableView;

    this.previousWorkbook = undefined;
    this.previousRowsRef = undefined;
    this.previousSheetIndex = undefined;
  }

  start() {
    this.stateStore.subscribe(state => this.#onStateChange(state));
    this.#onStateChange(this.stateStore.getState());
  }

  /**
   * @param {object} state
   */
  #onStateChange(state) {
    this.headerView.render(state.theme);
    this.statusBannerView.render(state.errorMessage);
    this.fileUploadView.render({ status: state.status, workbook: state.workbook });

    if (state.workbook !== this.previousWorkbook) {
      const workbook = state.workbook;
      const activeSheet = workbook ? workbook.activeSheet : null;
      const isSameRowsAndTab =
        workbook &&
        this.previousWorkbook &&
        activeSheet?.rows === this.previousRowsRef &&
        workbook.activeSheetIndex === this.previousSheetIndex;

      this.sheetTabsView.render(workbook);
      this.columnManagerView.render(activeSheet);
      this.virtualTableView.setData(workbook, { resetScroll: !isSameRowsAndTab });

      this.previousWorkbook = workbook;
      this.previousRowsRef = activeSheet?.rows ?? null;
      this.previousSheetIndex = workbook?.activeSheetIndex ?? null;
    }
  }
}
