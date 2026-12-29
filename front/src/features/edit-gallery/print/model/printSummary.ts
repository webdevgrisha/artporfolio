import type { PrintSize, WorkPrice, WorkPrint } from "@/entities/gallery";

/** Every size of the print, of all its papers. */
function sizesOf({ papers }: WorkPrint): PrintSize[] {
  return papers.flatMap(({ sizes }) => sizes);
}

/**
 * The lowest price of a print after its discount, of any size on any paper, with its currency;
 * undefined for none.
 */
export function lowestPrintPrice(print: WorkPrint): WorkPrice | undefined {
  return sizesOf(print)
    .map(({ price }) => price)
    .reduce<WorkPrice | undefined>(
      (lowest, price) =>
        lowest === undefined || price.finalAmount < lowest.finalAmount ? price : lowest,
      undefined,
    );
}

/**
 * How many prints are left of the size with the fewest, on any paper: 0 when a size is sold out,
 * even if others are not; undefined for none.
 */
export function fewestPrintsLeft(print: WorkPrint): number | undefined {
  const quantities = sizesOf(print).map(({ quantity }) => quantity);

  return quantities.length === 0 ? undefined : Math.min(...quantities);
}

/** How many prints are left in all, of every size on every paper. */
export function printsLeft(print: WorkPrint): number {
  return sizesOf(print).reduce((sum, { quantity }) => sum + quantity, 0);
}
