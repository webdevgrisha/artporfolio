import type { StoredWork, WorkSaleStatus, WorkSummary } from "#modules/gallery/works/schema";

/**
 * Whether a visitor can buy anything of the work, as the gallery filters it: something is for sale
 * while the original is, or a copy of the edition or a print on any paper is left; else the original tells,
 * reserved or sold; an edition or prints sold out without an original for sale are sold too; and
 * nothing offered is not for sale.
 */
export function saleStatusOf({
  edition,
  original,
  print,
}: Pick<StoredWork, "edition" | "original" | "print">): WorkSaleStatus {
  if (
    original?.status === "available" ||
    (edition !== null && edition.quantity > 0) ||
    (print?.papers.some(({ quantity }) => quantity > 0) ?? false)
  ) {
    return "available";
  }

  if (original !== null) {
    return original.status;
  }

  return edition === null && print === null ? "notForSale" : "sold";
}

/**
 * The lowest price of the work after its discount, in dollars, of the original, a copy of the
 * edition and a print on any paper, or null when it has none. The work must be as the reader sees it
 * (shownTo): a price hidden from a visitor, such as of a sold original, must not show through.
 */
export function lowestPrice({
  edition,
  original,
  print,
}: Pick<WorkSummary, "edition" | "original" | "print">): number | null {
  const amounts = [
    original?.price?.finalAmount,
    edition?.price?.finalAmount,
    ...(print?.papers.map(({ price }) => price?.finalAmount) ?? []),
  ].filter((amount) => amount !== undefined);

  return amounts.length === 0 ? null : Math.min(...amounts);
}
