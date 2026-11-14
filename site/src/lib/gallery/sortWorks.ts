import type { WorkSummary } from "@/lib/api/gallery";
import type { SortOrder } from "@/lib/gallery/galleryQuery";

/** The price a visitor pays, in dollars, or null for a work without a price. */
function finalPrice({ price }: WorkSummary): number | null {
  return price?.finalAmount ?? null;
}

/**
 * The works in `order`. The API gives them the latest first, which the other orders keep for
 * works of one price; works without a price come last in either direction.
 */
export function sortWorks(works: readonly WorkSummary[], order: SortOrder): WorkSummary[] {
  if (order === "newest") {
    return [...works];
  }

  const direction = order === "price-asc" ? 1 : -1;

  return works.toSorted((first, second) => {
    const a = finalPrice(first);
    const b = finalPrice(second);

    if (a === null || b === null) {
      return Number(a === null) - Number(b === null);
    }

    return (a - b) * direction;
  });
}
