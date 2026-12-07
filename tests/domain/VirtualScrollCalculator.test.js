import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { VirtualScrollCalculator } from '../../src/domain/services/VirtualScrollCalculator.js';

describe('VirtualScrollCalculator', () => {
  it('returns zeroed window when totalItems is 0', () => {
    const calc = new VirtualScrollCalculator({ rowHeight: 42, overscan: 8 });
    const win = calc.calculate({ totalItems: 0, viewportHeight: 420, scrollTop: 100 });

    assert.equal(win.startIndex, 0);
    assert.equal(win.endIndex, 0);
    assert.equal(win.renderedCount, 0);
    assert.equal(win.topSpacerHeight, 0);
    assert.equal(win.bottomSpacerHeight, 0);
    assert.equal(win.totalHeight, 0);
  });

  it('calculates initial window at scrollTop 0 with overscan', () => {
    const calc = new VirtualScrollCalculator({ rowHeight: 42, overscan: 5 });
    const win = calc.calculate({ totalItems: 1000, viewportHeight: 420, scrollTop: 0 });

    assert.equal(win.visibleStartIndex, 0);
    assert.equal(win.visibleEndIndex, 10);
    assert.equal(win.startIndex, 0);
    assert.equal(win.endIndex, 15);
    assert.equal(win.renderedCount, 15);
    assert.equal(win.topSpacerHeight, 0);
    assert.equal(win.bottomSpacerHeight, (1000 - 15) * 42);
  });

  it('maintains exact totalHeight invariant in middle of list', () => {
    const calc = new VirtualScrollCalculator({ rowHeight: 42, overscan: 8 });
    const win = calc.calculate({
      totalItems: 2500,
      viewportHeight: 420,
      scrollTop: 500 * 42,
    });

    assert.equal(win.visibleStartIndex, 500);
    assert.equal(win.visibleEndIndex, 510);
    assert.equal(win.startIndex, 492);
    assert.equal(win.endIndex, 518);
    assert.equal(win.renderedCount, 26);

    const reconstructedHeight =
      win.topSpacerHeight + win.renderedCount * 42 + win.bottomSpacerHeight;
    assert.equal(reconstructedHeight, win.totalHeight);
    assert.equal(win.totalHeight, 2500 * 42);
  });

  it('clamps endIndex and bottomSpacerHeight at bottom of list', () => {
    const calc = new VirtualScrollCalculator({ rowHeight: 42, overscan: 8 });
    const win = calc.calculate({
      totalItems: 100,
      viewportHeight: 420,
      scrollTop: 99999,
    });

    assert.equal(win.visibleStartIndex, 99);
    assert.equal(win.visibleEndIndex, 100);
    assert.equal(win.endIndex, 100);
    assert.equal(win.bottomSpacerHeight, 0);
  });

  it('equalsRange compares range and totalItems accurately', () => {
    const calc = new VirtualScrollCalculator({ rowHeight: 42, overscan: 4 });
    const a = calc.calculate({ totalItems: 500, viewportHeight: 420, scrollTop: 0 });
    const b = calc.calculate({ totalItems: 500, viewportHeight: 420, scrollTop: 10 });
    const c = calc.calculate({ totalItems: 500, viewportHeight: 420, scrollTop: 420 });

    assert.equal(a.equalsRange(b), true);
    assert.equal(a.equalsRange(c), false);
    assert.equal(a.equalsRange(null), false);
  });
});
