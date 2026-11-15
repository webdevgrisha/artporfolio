import { lineShifts } from "@/lib/gallery/lineShifts";

/** The lines of a card, in their order, as WorkCard marks them with `data-card-line`. */
const lineNames = ["title", "medium", "size", "year", "price", "marks"] as const;

/**
 * Brings the same line of the cards of each row of `grid` to the same height (lineShifts): a title
 * of two lines moves the materials, sizes, years, prices and marks of its whole row down with its
 * own, and the prices stand level. Each card is measured from its own top, so a card risen under the
 * pointer is measured as the others. A card alone in its row, as on a phone, keeps its lines.
 */
export function alignCardLines(grid: HTMLElement): void {
  const cards = [...grid.children]
    .filter((item) => item instanceof HTMLLIElement)
    .map((item) => ({
      item,
      frame: item.firstElementChild ?? item,
      lines: lineNames.map((name) => item.querySelector<HTMLElement>(`[data-card-line="${name}"]`)),
    }));

  // Measured as the card draws itself, then moved all at once.
  for (const { lines } of cards) {
    for (const line of lines) line?.style.removeProperty("margin-block-start");
  }

  // The cards of a row start at the same height.
  const rows = new Map<number, typeof cards>();

  for (const card of cards) {
    const top = Math.round(card.item.offsetTop);

    rows.set(top, [...(rows.get(top) ?? []), card]);
  }

  const moves = [...rows.values()]
    .filter((row) => row.length > 1)
    .flatMap((row) => {
      const shifts = lineShifts(
        row.map(({ frame, lines }) => {
          const frameTop = frame.getBoundingClientRect().top;

          return lines.map((line) => (line ? line.getBoundingClientRect().top - frameTop : null));
        }),
      );

      return row.flatMap(({ lines }, card) =>
        lines.flatMap((line, index) => {
          const shift = shifts[card]?.[index] ?? 0;

          return line && shift > 0
            ? [{ line, margin: Number.parseFloat(getComputedStyle(line).marginBlockStart) + shift }]
            : [];
        }),
      );
    });

  for (const { line, margin } of moves) line.style.marginBlockStart = `${margin}px`;
}
