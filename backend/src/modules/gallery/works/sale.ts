import type { StoredWork, WorkSaleStatus, WorkSummary } from "#modules/gallery/works/schema";

/**
 * Whether a visitor can buy anything of the work, as the gallery filters it: something is for sale
 * while the original is, or a print is left; else the original tells, reserved or sold; prints sold
 * out without an original for sale are sold too; and nothing offered is not for sale.
 */
export function saleStatusOf({
  original,
  print,
}: Pick<StoredWork, "original" | "print">): WorkSaleStatus {
  if (original?.status === "available" || (print !== null && print.quantity > 0)) {
    return "available";
  }

  if (original !== null) {
    return original.status;
  }

  return print === null ? "notForSale" : "sold";
}

/**
 * The lowest price of the work after its discount, in dollars, of the original and the prints, or
 * null when it has none. The work must be as the reader sees it (shownTo): a price hidden from a
 * visitor, such as of a sold original, must not show through.
 */
export function lowestPrice({
  original,
  print,
}: Pick<WorkSummary, "original" | "print">): number | null {
  const amounts = [original?.price?.finalAmount, print?.price?.finalAmount].filter(
    (amount) => amount !== undefined,
  );

  return amounts.length === 0 ? null : Math.min(...amounts);
}
