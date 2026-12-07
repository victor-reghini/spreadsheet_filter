import { VirtualWindow } from '../valueObjects/VirtualWindow.js';

/**
 * Pure domain service that computes virtualized render windows for fixed-height rows.
 */
export class VirtualScrollCalculator {
  /**
   * @param {object} [options]
   * @param {number} [options.rowHeight=42]
   * @param {number} [options.overscan=8]
   */
  constructor({ rowHeight = 42, overscan = 8 } = {}) {
    if (!Number.isFinite(rowHeight) || rowHeight <= 0) {
      throw new RangeError('rowHeight must be a positive number.');
    }
    if (!Number.isFinite(overscan) || overscan < 0) {
      throw new RangeError('overscan must be a non-negative number.');
    }
    this.rowHeight = rowHeight;
    this.overscan = Math.floor(overscan);
  }

  /**
   * Computes the visible and overscanned render window for the current scroll offset.
   * @param {object} params
   * @param {number} params.totalItems
   * @param {number} params.viewportHeight
   * @param {number} params.scrollTop
   * @returns {VirtualWindow}
   */
  calculate({ totalItems, viewportHeight, scrollTop }) {
    if (!Number.isFinite(totalItems) || totalItems <= 0) {
      return new VirtualWindow({
        startIndex: 0,
        endIndex: 0,
        visibleStartIndex: 0,
        visibleEndIndex: 0,
        topSpacerHeight: 0,
        bottomSpacerHeight: 0,
        totalHeight: 0,
        totalItems: 0,
      });
    }

    const safeTotal = Math.floor(totalItems);
    const safeScrollTop = Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0);
    const safeViewport = Math.max(
      this.rowHeight,
      Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : this.rowHeight,
    );

    const visibleStartIndex = Math.min(
      Math.floor(safeScrollTop / this.rowHeight),
      safeTotal - 1,
    );
    const visibleCount = Math.ceil(safeViewport / this.rowHeight);
    const visibleEndIndex = Math.min(safeTotal, visibleStartIndex + visibleCount);

    const startIndex = Math.max(0, visibleStartIndex - this.overscan);
    const endIndex = Math.min(safeTotal, visibleEndIndex + this.overscan);

    const topSpacerHeight = startIndex * this.rowHeight;
    const bottomSpacerHeight = Math.max(0, (safeTotal - endIndex) * this.rowHeight);
    const totalHeight = safeTotal * this.rowHeight;

    return new VirtualWindow({
      startIndex,
      endIndex,
      visibleStartIndex,
      visibleEndIndex,
      topSpacerHeight,
      bottomSpacerHeight,
      totalHeight,
      totalItems: safeTotal,
    });
  }
}
