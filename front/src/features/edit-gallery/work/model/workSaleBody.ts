import type { GalleryWorkBody } from "@/entities/gallery";

import type { WorkFormValues } from "./workFormSchema";
import { toOriginalStatus } from "./workOriginalStatus";
import { toWorkPrice } from "./workPriceInput";

/** The original the form holds, once it has been checked; null when it is not for sale. */
export function toOriginalBody({
  originalDiscount,
  originalPrice,
  originalStatus,
}: WorkFormValues): GalleryWorkBody["original"] {
  const status = toOriginalStatus(originalStatus);

  return status === null
    ? null
    : { status, price: toWorkPrice({ discountPercent: originalDiscount, price: originalPrice }) };
}

/** The prints the form holds, once they have been checked; null for a work without prints. */
export function toPrintBody({
  hasPrint,
  printDiscount,
  printPrice,
  printQuantity,
}: WorkFormValues): GalleryWorkBody["print"] {
  const price = toWorkPrice({ discountPercent: printDiscount, price: printPrice });

  // A print always has a price once checked (refinePrint).
  return hasPrint && price !== null ? { quantity: Number(printQuantity.trim()), price } : null;
}
