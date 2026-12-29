import { describe, expect, it } from "vitest";

import { justifiedRows, type RowSpace } from "@/lib/gallery/justifiedRows";

const space: RowSpace = { frame: 50, gap: 20, minCardWidth: 0, target: 400, width: 1200 };

/** The width the cards of a row take at its height, with the gaps between them. */
function rowWidth(ratios: readonly number[], height: number): number {
  return (
    ratios.reduce((sum, ratio) => sum + ratio * height + space.frame, 0) +
    (ratios.length - 1) * space.gap
  );
}

describe("justifiedRows", () => {
  it("fills every row but the last to the width of the list", () => {
    const ratios = [1.5, 0.75, 1, 0.8, 1.33, 0.75, 2, 1, 0.7, 0.75];
    const rows = justifiedRows(ratios, space);

    for (const { end, height, start } of rows.slice(0, -1)) {
      expect(rowWidth(ratios.slice(start, end), height)).toBeCloseTo(space.width);
    }
  });

  it("keeps the order of the works and lays out each of them once", () => {
    const ratios = [1, 0.75, 1.5, 0.8, 3, 0.75, 1];
    const rows = justifiedRows(ratios, space);

    let next = 0;

    for (const { end, start } of rows) {
      expect(start).toBe(next);
      expect(end).toBeGreaterThan(start);
      next = end;
    }
    expect(next).toBe(ratios.length);
  });

  it("does not leave a tall work alone before a wide one that will not fit beside it", () => {
    // Taken first as they fit, the portrait would stand alone, as high as the screen.
    const ratios = [1.5, 1, 0.75, 3, 1, 1];
    const rows = justifiedRows(ratios, space);
    const alone = rows.find(({ end, start }) => end - start === 1 && ratios[start] === 0.75);

    expect(alone).toBeUndefined();
    for (const { height } of rows) expect(height).toBeLessThan(space.target * 1.5);
  });

  it("does not stretch a last row its works do not fill", () => {
    const rows = justifiedRows([1, 0.75], space);

    expect(rows).toEqual([{ end: 2, height: space.target, start: 0 }]);
  });

  it("lowers a last row its works would overflow at the target height", () => {
    const ratios = [1, 1, 0.75];
    const [row, ...others] = justifiedRows(ratios, space);

    expect(others).toEqual([]);
    expect(row).toMatchObject({ end: 3, start: 0 });
    expect(row?.height).toBeLessThan(space.target);
    expect(rowWidth(ratios, row?.height ?? 0)).toBeCloseTo(space.width);
  });

  it("keeps every card of a full row as wide as the least width when it can", () => {
    // Five a row would be nearest the target, each card 224 wide; four a row keep them 285.
    const narrow = { ...space, minCardWidth: 280, target: 300 };
    const ratios = Array.from({ length: 10 }, () => 0.6);
    const rows = justifiedRows(ratios, narrow);

    for (const { end, height, start } of rows.slice(0, -1)) {
      for (const ratio of ratios.slice(start, end)) {
        expect(ratio * height + space.frame).toBeGreaterThanOrEqual(280);
      }
    }
    expect(justifiedRows(ratios, { ...narrow, minCardWidth: 0 })[0]?.end).toBe(5);
  });

  it("still lays out works that cannot all be as wide as the least width", () => {
    const rows = justifiedRows([0.2, 0.2], { ...space, minCardWidth: 2000 });

    expect(rows.at(-1)?.end).toBe(2);
  });

  it("weighs a card a little narrower than the least width against rows far from the target", () => {
    // Rather than one low row of all three, far too narrow, or the first alone in a row twice as
    // high as the target: a row of two a little narrow, and the last alone at the target.
    const rows = justifiedRows([0.75, 0.75, 0.75], { ...space, minCardWidth: 400, width: 760 });

    expect(rows.map(({ end, start }) => end - start)).toEqual([2, 1]);
  });

  it("has no rows for no works", () => {
    expect(justifiedRows([], space)).toEqual([]);
  });
});
