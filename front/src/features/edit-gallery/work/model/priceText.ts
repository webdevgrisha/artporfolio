import type { WorkPrice } from "@/entities/gallery";

/** A price as the form holds it: the amount and the discount as typed, empty for none. */
export function toPriceText(price: WorkPrice | null): { amount: string; discount: string } {
  return {
    amount: price === null ? "" : String(price.amount),
    discount: price?.discountPercent == null ? "" : String(price.discountPercent),
  };
}
