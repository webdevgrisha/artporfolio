import { z } from "zod";

/**
 * A work in the cart: its id, its slug to read it again by its page, and how many of it. Only what
 * the visitor chose: its price, its title and whether it is still for sale are read again each time
 * the cart is shown, so they are never stale.
 */
export const cartLineSchema = z.object({
  workId: z.string(),
  slug: z.string(),
  quantity: z.number().int().positive(),
});

export type CartLine = z.infer<typeof cartLineSchema>;

/** Whether the work `workId` is in the cart. */
export function hasWork(lines: readonly CartLine[], workId: string): boolean {
  return lines.some((line) => line.workId === workId);
}

/** The cart with one of the work added, or the same cart when the work is already in it. */
export function withWork(lines: readonly CartLine[], workId: string, slug: string): CartLine[] {
  if (hasWork(lines, workId)) return [...lines];

  return [...lines, { workId, slug, quantity: 1 }];
}
