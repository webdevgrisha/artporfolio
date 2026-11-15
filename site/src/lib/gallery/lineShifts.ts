/**
 * How far to move down each line of each card of a row, so the same line of every card starts at
 * the same height: the titles together, then the materials, the sizes, the years, the prices and the marks.
 *
 * `tops` gives, for each card, where each of its lines starts below the top of the card, in the
 * same order for all, or null for a line the card lacks (a work with no material known). Moving a
 * line moves every line after it, so each line is moved only by what the lines before it have not
 * already moved it. A card without a line keeps its place for it: its next line comes level with
 * the others.
 */
export function lineShifts(tops: readonly (readonly (number | null)[])[]): number[][] {
  const cards = tops.map((lines) => ({ lines, moved: 0, shifts: lines.map(() => 0) }));
  const lineCount = Math.max(0, ...tops.map((lines) => lines.length));

  for (let line = 0; line < lineCount; line += 1) {
    // Where the line of each card that has it stands now, after the lines before it moved.
    const placed = cards.flatMap((card) => {
      const top = card.lines[line];

      return top == null ? [] : [{ card, top: top + card.moved }];
    });
    const level = Math.max(...placed.map(({ top }) => top));

    for (const { card, top } of placed) {
      card.shifts[line] = level - top;
      card.moved += level - top;
    }
  }

  return cards.map(({ shifts }) => shifts);
}
