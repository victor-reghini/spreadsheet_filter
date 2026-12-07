import { AppStateStore } from './application/state/AppStateStore.js';
import { ExportSheetUseCase } from './application/useCases/ExportSheetUseCase.js';
import { LoadWorkbookUseCase } from './application/useCases/LoadWorkbookUseCase.js';
import { ManageColumnsUseCase } from './application/useCases/ManageColumnsUseCase.js';
import { SwitchSheetUseCase } from './application/useCases/SwitchSheetUseCase.js';
import { ToggleThemeUseCase } from './application/useCases/ToggleThemeUseCase.js';
import { VirtualScrollCalculator } from './domain/services/VirtualScrollCalculator.js';
import { SortableListAdapter } from './infrastructure/dragDrop/SortableListAdapter.js';
import { SheetJsWorkbookExporter } from './infrastructure/exporters/SheetJsWorkbookExporter.js';
import { SheetJsWorkbookParser } from './infrastructure/parsers/SheetJsWorkbookParser.js';
import { LocalStorageThemeAdapter } from './infrastructure/storage/LocalStorageThemeAdapter.js';
import { AppController } from './presentation/AppController.js';
import { ColumnManagerView } from './presentation/components/ColumnManagerView.js';
import { FileUploadView } from './presentation/components/FileUploadView.js';
import { HeaderView } from './presentation/components/HeaderView.js';
import { SheetTabsView } from './presentation/components/SheetTabsView.js';
import { StatusBannerView } from './presentation/components/StatusBannerView.js';
import { VirtualTableView } from './presentation/components/VirtualTableView.js';

function bootstrap() {
  const xlsxLib = globalThis.XLSX;
  const sortableLib = globalThis.Sortable;

  const stateStore = new AppStateStore();
  const virtualCalculator = new VirtualScrollCalculator({ rowHeight: 42, overscan: 8 });

  const workbookParser = new SheetJsWorkbookParser(xlsxLib);
  const workbookExporter = new SheetJsWorkbookExporter(xlsxLib);
  const themeStorage = new LocalStorageThemeAdapter();
  const sortableAdapter = new SortableListAdapter(sortableLib);

  const loadWorkbookUseCase = new LoadWorkbookUseCase({ workbookParser, stateStore });
  const switchSheetUseCase = new SwitchSheetUseCase({ stateStore });
  const manageColumnsUseCase = new ManageColumnsUseCase({ stateStore });
  const exportSheetUseCase = new ExportSheetUseCase({ workbookExporter, stateStore });
  const toggleThemeUseCase = new ToggleThemeUseCase({ themeStorage, stateStore });

  const headerView = new HeaderView({
    brandIconContainer: requireElement('brandIcon'),
    themeToggleButton: /** @type {HTMLButtonElement} */ (requireElement('themeToggleBtn')),
    onToggleTheme: () => toggleThemeUseCase.toggle(),
  });

  const statusBannerView = new StatusBannerView({
    container: requireElement('statusBanner'),
    iconContainer: requireElement('statusBannerIcon'),
    messageElement: requireElement('statusBannerMessage'),
    dismissButton: /** @type {HTMLButtonElement} */ (requireElement('statusBannerDismiss')),
    onDismiss: () => stateStore.setState({ errorMessage: null }),
  });

  const fileUploadView = new FileUploadView({
    fileInput: /** @type {HTMLInputElement} */ (requireElement('fileInput')),
    dropzone: requireElement('uploadDropzone'),
    dropzoneIcon: requireElement('uploadZoneIcon'),
    browseButton: /** @type {HTMLButtonElement} */ (requireElement('uploadBrowseBtn')),
    loadingBox: requireElement('uploadLoading'),
    loadingIcon: requireElement('uploadLoadingIcon'),
    fileBar: requireElement('fileBar'),
    fileBarIcon: requireElement('fileBarIcon'),
    fileNameElement: requireElement('fileBarName'),
    fileStatsElement: requireElement('fileBarStats'),
    changeFileButton: /** @type {HTMLButtonElement} */ (requireElement('changeFileBtn')),
    onFileSelected: file => loadWorkbookUseCase.execute(file),
  });

  const sheetTabsView = new SheetTabsView({
    wrapper: requireElement('sheetTabsWrapper'),
    labelIcon: requireElement('sheetTabsLabelIcon'),
    tabList: requireElement('sheetTabsList'),
    onSelectSheet: index => switchSheetUseCase.execute(index),
  });

  const columnManagerView = new ColumnManagerView({
    workspaceSection: requireElement('workspaceSection'),
    headerIcon: requireElement('columnManagerIcon'),
    countElement: requireElement('columnManagerCount'),
    addSelect: /** @type {HTMLSelectElement} */ (requireElement('columnAddSelect')),
    selectAllButton: /** @type {HTMLButtonElement} */ (requireElement('selectAllColumnsBtn')),
    clearButton: /** @type {HTMLButtonElement} */ (requireElement('clearColumnsBtn')),
    columnList: /** @type {HTMLUListElement} */ (requireElement('columnList')),
    emptyNote: requireElement('columnEmptyNote'),
    sortableAdapter,
    handlers: {
      onAddColumn: col => manageColumnsUseCase.addColumn(col),
      onRemoveColumn: col => manageColumnsUseCase.removeColumn(col),
      onReorderColumns: ordered => manageColumnsUseCase.reorderColumns(ordered),
      onMoveColumn: (col, dir) => manageColumnsUseCase.moveColumn(col, dir),
      onSelectAll: () => manageColumnsUseCase.selectAllColumns(),
      onClearAll: () => manageColumnsUseCase.clearColumns(),
    },
  });

  const virtualTableView = new VirtualTableView({
    headerIcon: requireElement('previewIcon'),
    titleElement: requireElement('previewTitle'),
    metaElement: requireElement('previewMeta'),
    exportActiveButton: /** @type {HTMLButtonElement} */ (requireElement('exportActiveBtn')),
    exportAllButton: /** @type {HTMLButtonElement} */ (requireElement('exportAllBtn')),
    emptyStateElement: requireElement('previewEmptyState'),
    emptyStateIcon: requireElement('previewEmptyIcon'),
    emptyStateTitle: requireElement('previewEmptyTitle'),
    emptyStateDesc: requireElement('previewEmptyDesc'),
    emptyStateActionButton: /** @type {HTMLButtonElement} */ (requireElement('previewEmptyActionBtn')),
    viewportElement: requireElement('virtualViewport'),
    tableElement: /** @type {HTMLTableElement} */ (requireElement('previewTable')),
    footerElement: requireElement('previewFooter'),
    windowInfoElement: requireElement('previewWindowInfo'),
    domInfoElement: requireElement('previewDomInfo'),
    calculator: virtualCalculator,
    handlers: {
      onExportActive: () => exportSheetUseCase.exportActiveSheet(),
      onExportAll: () => exportSheetUseCase.exportAllSheets(),
      onSelectAllColumns: () => manageColumnsUseCase.selectAllColumns(),
    },
  });

  const controller = new AppController({
    stateStore,
    headerView,
    statusBannerView,
    fileUploadView,
    sheetTabsView,
    columnManagerView,
    virtualTableView,
  });

  toggleThemeUseCase.initialize();
  controller.start();
}

/**
 * @param {string} id
 * @returns {HTMLElement}
 */
function requireElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Elemento obrigatório #${id} não encontrado no DOM.`);
  }
  return element;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
