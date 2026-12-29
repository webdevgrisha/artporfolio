import { z } from "zod";

import { type CartLine, cartLineSchema } from "@/lib/cart/cartLines";

/** Where the browser keeps the cart. */
export const cartStorageKey = "cart";

/** The event on the document after the cart changed in this tab. */
export const cartChangeEvent = "cartchange";

/**
 * The cart as the browser keeps it. Its version names its shape, so a cart kept in an older one is
 * read as empty, never misread: version 2 names what of a work each line holds.
 */
const storedCartSchema = z.object({
  version: z.literal(2),
  lines: z.array(cartLineSchema),
});

/** The works in the cart; none when nothing is kept, it is kept in another shape or it is blocked. */
export function storedCart(): CartLine[] {
  try {
    const text = localStorage.getItem(cartStorageKey);
    if (text === null) return [];

    const cart = storedCartSchema.safeParse(JSON.parse(text));
    return cart.success ? cart.data.lines : [];
  } catch {
    return [];
  }
}

/**
 * Keeps `lines` as the cart and tells the page so. When the browser keeps nothing, the cart lasts
 * as long as the page.
 */
export function storeCart(lines: readonly CartLine[]): void {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify({ version: 2, lines }));
  } catch {
    // Blocked or full: the page still shows what the visitor chose.
  }
  document.dispatchEvent(new CustomEvent(cartChangeEvent));
}
