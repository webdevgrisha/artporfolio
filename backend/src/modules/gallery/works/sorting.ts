import type { WorkSummary } from "#modules/gallery/works/schema";

/**
 * The orders the list of works can be asked for, by the field and, with a minus, descending (as in
 * JSON:API). Without one the list keeps its own order, the latest first.
 */
export const workSorts = ["price", "-price"] as const;

export type WorkSort = (typeof workSorts)[number];

/**
 * The works in `sort`, by the price the reader pays (`finalAmount`, in dollars). Works of one price
 * keep the order they come in, and works without a price come last in either direction. The works
 * must be as the reader sees them (shownTo): a price hidden from a visitor, such as of a sold work,
 * must not show through the place the work takes.
 */
export function sortWorks(
  works: readonly WorkSummary[],
  sort: WorkSort | undefined,
): WorkSummary[] {
  if (sort === undefined) {
    return [...works];
  }

  const direction = sort === "price" ? 1 : -1;

  return works.toSorted((first, second) => {
    const a = first.price?.finalAmount ?? null;
    const b = second.price?.finalAmount ?? null;

    if (a === null || b === null) {
      return Number(a === null) - Number(b === null);
    }

    return (a - b) * direction;
  });
}
