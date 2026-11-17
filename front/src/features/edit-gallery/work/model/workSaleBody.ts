import type { GalleryWorkBody } from "@/entities/gallery";

import type { WorkFormValues } from "./workFormSchema";
import { toWorkPrice } from "./workPriceInput";
import { parseSide } from "./workSide";

/** The original the form holds, once it has been checked; null when the work is not sold as one. */
export function toOriginalBody({
  originalDiscount,
  originalPrice,
  originalStatus,
  saleKind,
}: WorkFormValues): GalleryWorkBody["original"] {
  return saleKind === "original"
    ? {
        status: originalStatus,
        price: toWorkPrice({ discountPercent: originalDiscount, price: originalPrice }),
      }
    : null;
}

/** The edition the form holds, once it has been checked; null when the work is not one. */
export function toEditionBody({
  editionCopies,
  editionDiscount,
  editionPrice,
  editionQuantity,
  saleKind,
}: WorkFormValues): GalleryWorkBody["edition"] {
  const price = toWorkPrice({ discountPercent: editionDiscount, price: editionPrice });

  // A copy always has a price once checked (refineEdition).
  return saleKind === "edition" && price !== null
    ? { copies: Number(editionCopies.trim()), quantity: Number(editionQuantity.trim()), price }
    : null;
}

/**
 * The prints the form holds, once they have been checked; null for a work without prints, and for
 * an edition, which has none.
 */
export function toPrintBody({
  hasPrint,
  printHeight,
  printPapers,
  printWidth,
  saleKind,
}: WorkFormValues): GalleryWorkBody["print"] {
  if (!hasPrint || saleKind === "edition") {
    return null;
  }

  return {
    size: { height: parseSide(printHeight), width: parseSide(printWidth) },
    papers: printPapers.flatMap(({ discount, materialId, price, quantity }) => {
      const priced = toWorkPrice({ discountPercent: discount, price });

      // A paper always has a price once checked (refinePrint).
      return priced === null
        ? []
        : [{ materialId, quantity: Number(quantity.trim()), price: priced }];
    }),
  };
}
