import type { PrintSize, WorkPrint } from "@/entities/gallery";

import { formatPrice } from "../../work/model/formatPrice";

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
 * What a print costs after the discount, from its cheapest size to its dearest: «40–80 $», or one
 * price when they are all the same; a dash for none.
 */
export function formatPrintPrices(print: WorkPrint): string {
  const sizes = sizesOf(print);
  const [first] = sizes;

  if (first === undefined) {
    return "—";
  }

  const amounts = sizes.map(({ price }) => price.finalAmount);
  const lowest = Math.min(...amounts);
  const highest = Math.max(...amounts);
  const { currency } = first.price;

  // The currency once, after the range, as the admin reads a range of prices.
  return lowest === highest
    ? formatPrice(lowest, currency)
    : `${lowest.toLocaleString("ru")}–${formatPrice(highest, currency)}`;
}

/** How many prints are left of every size on every paper. */
export function printsLeft(print: WorkPrint): number {
  return sizesOf(print).reduce((sum, { quantity }) => sum + quantity, 0);
}
