import type { WorkOffer, WorkPrice, WorkSummary } from "@/lib/api/gallery";

/** What of a work can go into the cart now, at its price. */
export interface BuyableOffer {
  offer: WorkOffer;
  price: WorkPrice;
  /** The most that can be bought: 1 for an original, the prints left. */
  available: number;
}

/**
 * What of the work can go into the cart now, the original first: the original for sale with a
 * price, and the prints while some are left. An original sold on request has no price to pay, so
 * it is asked about instead.
 */
export function buyableOffers({
  original,
  print,
}: Pick<WorkSummary, "original" | "print">): BuyableOffer[] {
  const offers: BuyableOffer[] = [];

  if (original?.status === "available" && original.price !== null) {
    offers.push({ available: 1, offer: "original", price: original.price });
  }

  if (print !== null && print.quantity > 0 && print.price !== null) {
    offers.push({ available: print.quantity, offer: "print", price: print.price });
  }

  return offers;
}
