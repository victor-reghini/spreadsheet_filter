/**
 * Immutable value object describing the current virtualized slice of rows.
 */
export class VirtualWindow {
  /**
   * @param {object} params
   * @param {number} params.startIndex
   * @param {number} params.endIndex
   * @param {number} params.visibleStartIndex
   * @param {number} params.visibleEndIndex
   * @param {number} params.topSpacerHeight
   * @param {number} params.bottomSpacerHeight
   * @param {number} params.totalHeight
   * @param {number} params.totalItems
   */
  constructor({
    startIndex,
    endIndex,
    visibleStartIndex,
    visibleEndIndex,
    topSpacerHeight,
    bottomSpacerHeight,
    totalHeight,
    totalItems,
  }) {
    this.startIndex = startIndex;
    this.endIndex = endIndex;
    this.visibleStartIndex = visibleStartIndex;
    this.visibleEndIndex = visibleEndIndex;
    this.topSpacerHeight = topSpacerHeight;
    this.bottomSpacerHeight = bottomSpacerHeight;
    this.totalHeight = totalHeight;
    this.totalItems = totalItems;
    this.renderedCount = Math.max(0, endIndex - startIndex);
    Object.freeze(this);
  }

  /**
   * Compares rendered DOM range and total item count to skip redundant renders.
   * @param {VirtualWindow | null | undefined} other
   * @returns {boolean}
   */
  equalsRange(other) {
    if (!other) {
      return false;
    }
    return (
      this.startIndex === other.startIndex &&
      this.endIndex === other.endIndex &&
      this.totalItems === other.totalItems
    );
  }
}
