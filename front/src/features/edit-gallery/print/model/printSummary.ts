import type { PrintSize, WorkPrint } from "@/entities/gallery";

/** Every size of the print, of all its papers. */
function sizesOf({ papers }: WorkPrint): PrintSize[] {
  return papers.flatMap(({ sizes }) => sizes);
}

/** The lowest price of a print after its discount, of any size on any paper; undefined for none. */
export function lowestPrintPrice(print: WorkPrint): number | undefined {
  const amounts = sizesOf(print).map(({ price }) => price.finalAmount);

  return amounts.length === 0 ? undefined : Math.min(...amounts);
}

/**
 * How many prints are left of the size with the fewest, on any paper: 0 when a size is sold out,
 * even if others are not; undefined for none.
 */
export function fewestPrintsLeft(print: WorkPrint): number | undefined {
  const quantities = sizesOf(print).map(({ quantity }) => quantity);

  return quantities.length === 0 ? undefined : Math.min(...quantities);
}
