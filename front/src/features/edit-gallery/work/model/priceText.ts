import type { WorkPrice } from "@/entities/gallery";

/** Whole numbers split into thousands, as the price is shown: «2 100». */
const amountFormat = new Intl.NumberFormat("ru", { maximumFractionDigits: 0 });

/** An amount as a price field shows it, split into thousands: «2 100». */
export function toAmountText(amount: number): string {
  return amountFormat.format(amount);
}

/**
 * A price as the form holds it: the amount split into thousands, as the field shows it once left,
 * and the discount; empty for none.
 */
export function toPriceText(price: WorkPrice | null): { amount: string; discount: string } {
  return {
    amount: price === null ? "" : toAmountText(price.amount),
    discount: price?.discountPercent == null ? "" : String(price.discountPercent),
  };
}
