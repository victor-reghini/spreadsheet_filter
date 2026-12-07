/**
 * Adapter wrapping SortableJS for drag-and-drop column reordering.
 */
export class SortableListAdapter {
  /**
   * @param {typeof import('sortablejs').default | null | undefined} sortableLib
   */
  constructor(sortableLib) {
    this.sortableLib = sortableLib || null;
    this.instance = null;
  }

  /**
   * Attaches drag-and-drop sorting to a UL/OL list element.
   * @param {HTMLElement} listElement
   * @param {(orderedColumns: string[]) => void} onReorder
   */
  attach(listElement, onReorder) {
    this.destroy();
    if (!this.sortableLib || typeof this.sortableLib.create !== 'function') {
      return;
    }

    this.instance = this.sortableLib.create(listElement, {
      animation: 150,
      handle: '.column-chip__handle',
      ghostClass: 'column-chip--ghost',
      chosenClass: 'column-chip--chosen',
      onEnd: () => {
        const ordered = Array.from(listElement.children)
          .map(item => item.dataset.column)
          .filter(Boolean);
        onReorder(ordered);
      },
    });
  }

  destroy() {
    if (this.instance && typeof this.instance.destroy === 'function') {
      this.instance.destroy();
    }
    this.instance = null;
  }
}
