import type { WorkPrice, WorkSummary } from "@/lib/api/gallery";

/**
 * The price of the original while it can go into the cart, or null: an original sold on request
 * has no price to pay, so it is asked about instead, and one reserved or sold cannot be bought.
 */
export function originalPrice({ original }: Pick<WorkSummary, "original">): WorkPrice | null {
  return original?.status === "available" ? original.price : null;
}
