/** The space a row of the gallery has and what each of its cards adds to its photo. */
export interface RowSpace {
  /** The width of the list. */
  width: number;
  /** The height the photos of a row should have, as near as the works allow. */
  target: number;
  /** The width a card adds to its photo: its padding and its frame. */
  frame: number;
  /** The gap between two cards of a row. */
  gap: number;
  /** The least width of a card, below which its title would break in its words. */
  minCardWidth: number;
}

/** A row of works: the first of them, the one after the last, and the height of their photos. */
export interface Row {
  start: number;
  end: number;
  height: number;
}

/**
 * How much worse a card narrower than the least width is than a row as far from the target height,
 * both measured by their ratio: a card a fifth too narrow is about as bad as a row twice as high.
 */
const narrowWeight = 10;

/** The best way found to lay out the works from one of them to the end. */
interface Layout {
  /** How far its rows are from the target height, all together. */
  cost: number;
  /** The end of its first row. */
  end: number;
}

/**
 * The rows of works of these shapes (width over height), in their order, each row but the last as
 * wide as the list, as Google Photos lays them out.
 *
 * Not the first works that fit, row after row: a wide work coming next could then leave one alone
 * in its row, too high or with a hole beside it. Of all the ways to break the list into rows, the
 * one whose rows are nearest the target height, as a text is broken into lines (Knuth and Plass).
 * A row twice as high as the target is as far from it as one half as high. A card narrower than
 * the least width, whose title would break in its words, weighs on its row as well: a little
 * narrower is better than a row far too high, far narrower is not. The last row is not
 * stretched: it keeps the target height when its works do not fill it.
 */
export function justifiedRows(ratios: readonly number[], space: RowSpace): Row[] {
  const count = ratios.length;
  /** The row of the works from `start` to `end`, at the height that fills it, but the last. */
  const rowOf = (start: number, end: number): Row => {
    const ratioSum = ratios.slice(start, end).reduce((sum, ratio) => sum + ratio, 0);
    const cards = end - start;
    const fill = (space.width - cards * space.frame - (cards - 1) * space.gap) / ratioSum;

    return { end, height: end === count ? Math.min(fill, space.target) : fill, start };
  };

  // From the last work back to the first: the best layout from each work on is its best first row
  // and the best layout of what follows it, already known.
  const best: Layout[] = [];

  best[count] = { cost: 0, end: count };

  for (let start = count - 1; start >= 0; start -= 1) {
    let layout: Layout = { cost: Infinity, end: start + 1 };

    for (let end = start + 1; end <= count; end += 1) {
      const { height } = rowOf(start, end);

      // More works in the row leave their photos still less room.
      if (height <= 0) break;

      const narrowest = Math.min(...ratios.slice(start, end)) * height + space.frame;
      const tooNarrow =
        narrowest < space.minCardWidth
          ? narrowWeight * Math.log(space.minCardWidth / narrowest) ** 2
          : 0;
      const cost = Math.log(height / space.target) ** 2 + tooNarrow + (best[end]?.cost ?? Infinity);

      if (cost < layout.cost) layout = { cost, end };
    }

    best[start] = layout;
  }

  const rows: Row[] = [];

  for (let start = 0; start < count; ) {
    const end = best[start]?.end ?? count;

    rows.push(rowOf(start, end));
    start = end;
  }

  return rows;
}
