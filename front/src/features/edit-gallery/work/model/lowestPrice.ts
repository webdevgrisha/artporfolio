import type { GalleryWorkSummary } from "@/entities/gallery";

/**
 * The lowest price of the work after its discount, of the original, a copy of the edition and a
 * print of any size on any paper, as the site sorts by price; undefined without one.
 */
export function lowestPrice({ edition, original, print }: GalleryWorkSummary): number | undefined {
  const amounts = [
    original?.price?.finalAmount,
    edition?.price.finalAmount,
    ...(print?.papers.flatMap(({ sizes }) => sizes.map(({ price }) => price.finalAmount)) ?? []),
  ].filter((amount) => amount !== undefined);

  return amounts.length === 0 ? undefined : Math.min(...amounts);
}
