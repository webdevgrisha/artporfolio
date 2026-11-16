import type { GalleryWorkBody } from "@/entities/gallery";

import type { WorkFormValues } from "./workFormSchema";
import { toWorkPrice } from "./workPriceInput";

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
  printDiscount,
  printPrice,
  printQuantity,
  saleKind,
}: WorkFormValues): GalleryWorkBody["print"] {
  const price = toWorkPrice({ discountPercent: printDiscount, price: printPrice });

  // A print always has a price once checked (refinePrint).
  return hasPrint && saleKind !== "edition" && price !== null
    ? { quantity: Number(printQuantity.trim()), price }
    : null;
}
