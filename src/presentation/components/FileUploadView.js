import { SupportedFormat } from '../../domain/valueObjects/SupportedFormat.js';
import { createIcon } from '../icons/IconRegistry.js';

/**
 * View handling file selection, drag-and-drop upload, loading indicator, and loaded file summary.
 */
export class FileUploadView {
  /**
   * @param {object} params
   * @param {HTMLInputElement} params.fileInput
   * @param {HTMLElement} params.dropzone
   * @param {HTMLElement} params.dropzoneIcon
   * @param {HTMLButtonElement} params.browseButton
   * @param {HTMLElement} params.loadingBox
   * @param {HTMLElement} params.loadingIcon
   * @param {HTMLElement} params.fileBar
   * @param {HTMLElement} params.fileBarIcon
   * @param {HTMLElement} params.fileNameElement
   * @param {HTMLElement} params.fileStatsElement
   * @param {HTMLButtonElement} params.changeFileButton
   * @param {(file: File) => void} params.onFileSelected
   */
  constructor({
    fileInput,
    dropzone,
    dropzoneIcon,
    browseButton,
    loadingBox,
    loadingIcon,
    fileBar,
    fileBarIcon,
    fileNameElement,
    fileStatsElement,
    changeFileButton,
    onFileSelected,
  }) {
    this.fileInput = fileInput;
    this.dropzone = dropzone;
    this.loadingBox = loadingBox;
    this.fileBar = fileBar;
    this.fileNameElement = fileNameElement;
    this.fileStatsElement = fileStatsElement;
    this.onFileSelected = onFileSelected;

    this.fileInput.setAttribute('accept', SupportedFormat.ACCEPT_ATTRIBUTE);

    dropzoneIcon.replaceChildren(createIcon('upload', { size: 24 }));
    loadingIcon.replaceChildren(createIcon('loader', { size: 20, className: 'icon--spin' }));
    fileBarIcon.replaceChildren(createIcon('fileSpreadsheet', { size: 20 }));

    browseButton.prepend(createIcon('plus', { size: 16 }));
    changeFileButton.prepend(createIcon('upload', { size: 16 }));

    browseButton.addEventListener('click', () => this.fileInput.click());
    changeFileButton.addEventListener('click', () => this.fileInput.click());

    this.fileInput.addEventListener('change', event => {
      const target = /** @type {HTMLInputElement} */ (event.target);
      const file = target.files?.[0];
      target.value = '';
      if (file) {
        this.onFileSelected(file);
      }
    });

    this.#bindDragAndDrop();
  }

  /**
   * @param {object} state
   * @param {'idle' | 'loading' | 'ready' | 'error'} state.status
   * @param {import('../../domain/entities/Workbook.js').Workbook | null} state.workbook
   */
  render({ status, workbook }) {
    const isLoading = status === 'loading';
    this.loadingBox.classList.toggle('is-hidden', !isLoading);

    if (isLoading) {
      this.dropzone.classList.add('is-hidden');
      this.fileBar.classList.add('is-hidden');
      return;
    }

    if (workbook) {
      this.dropzone.classList.add('is-hidden');
      this.fileBar.classList.remove('is-hidden');
      this.fileNameElement.textContent = workbook.fileName;
      this.fileNameElement.title = workbook.fileName;

      const sheetLabel = workbook.sheetCount === 1 ? '1 aba' : `${workbook.sheetCount} abas`;
      const rowLabel = `${workbook.totalRows.toLocaleString('pt-BR')} linhas`;
      const sizeLabel = this.#formatBytes(workbook.fileSize);
      this.fileStatsElement.textContent = `${workbook.format.toUpperCase()} · ${sheetLabel} · ${rowLabel} · ${sizeLabel}`;
      return;
    }

    this.dropzone.classList.remove('is-hidden');
    this.fileBar.classList.add('is-hidden');
  }

  #bindDragAndDrop() {
    let dragDepth = 0;

    this.dropzone.addEventListener('dragenter', event => {
      event.preventDefault();
      dragDepth += 1;
      this.dropzone.classList.add('upload-zone--dragover');
    });

    this.dropzone.addEventListener('dragover', event => {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy';
      }
    });

    this.dropzone.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        this.dropzone.classList.remove('upload-zone--dragover');
      }
    });

    this.dropzone.addEventListener('drop', event => {
      event.preventDefault();
      dragDepth = 0;
      this.dropzone.classList.remove('upload-zone--dragover');
      const file = event.dataTransfer?.files?.[0];
      if (file) {
        this.onFileSelected(file);
      }
    });
  }

  /**
   * @param {number} bytes
   * @returns {string}
   */
  #formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) {
      return '0 B';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }
    return `${(kb / 1024).toFixed(2)} MB`;
  }
}
