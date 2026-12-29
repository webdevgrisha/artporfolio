import { z } from "zod";

import { workOffers } from "@/lib/api/gallery";

/**
 * A line of the cart: what of which work, by its id and its slug to read it again by its page, and
 * how many. Only what the visitor chose: its price, its title and whether it is still for sale are
 * read again each time the cart is shown, so they are never stale.
 */
export const cartLineSchema = z.object({
  workId: z.string(),
  offer: z.enum(workOffers),
  slug: z.string(),
  quantity: z.number().int().positive(),
});

export type CartLine = z.infer<typeof cartLineSchema>;

/** What of which work a line holds. */
export type CartItem = Pick<CartLine, "offer" | "workId">;

function isLineOf({ offer, workId }: CartItem): (line: CartLine) => boolean {
  return (line) => line.workId === workId && line.offer === offer;
}

/** Whether the cart holds `item`. */
export function hasItem(lines: readonly CartLine[], item: CartItem): boolean {
  return lines.some(isLineOf(item));
}

/** The cart with one of `item` added, or the same cart when it holds it already. */
export function withItem(
  lines: readonly CartLine[],
  item: CartItem & Pick<CartLine, "slug">,
): CartLine[] {
  if (hasItem(lines, item)) return [...lines];

  return [...lines, { ...item, quantity: 1 }];
}
