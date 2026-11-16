import { z } from "zod";

import { workOffers } from "@/lib/api/gallery";
import { photoSchema } from "@/lib/api/image";

/** The most lines one cart may have, as the API takes them. */
export const maxCartLines = 50;

/** A price of one in the currency of the quote, in whole units. */
const unitPriceSchema = z.object({
  amount: z.number(),
  /** After the discount; the same as `amount` without one. */
  finalAmount: z.number(),
  discountPercent: z.number().nullable(),
});

/**
 * What became of a line: it can be bought as asked; fewer are left than asked, so it holds those;
 * or nothing of it can be bought now, as a sold original, prints sold out or a work taken off the
 * site.
 */
export const quoteLineStatuses = ["ok", "reduced", "unavailable"] as const;

/** A line of the cart as priced now. */
const quoteLineSchema = z.object({
  workId: z.string(),
  offer: z.enum(workOffers),
  /** What the line holds now: cut to what is left when it was `reduced`. */
  quantity: z.number().int().nonnegative(),
  status: z.enum(quoteLineStatuses),
  /** The most that can be bought now: 1 for an original, the prints left; 0 for none. */
  available: z.number().int().nonnegative(),
  /** What the work is, to show the line; null for a work the site no longer shows. */
  work: z.object({ slug: z.string(), title: z.string(), photo: photoSchema }).nullable(),
  /** Null when nothing of it can be bought. */
  unitPrice: unitPriceSchema.nullable(),
  /** The final price of one times the quantity; 0 when unavailable. */
  total: z.number(),
});

/** The cart as `POST /api/cart/quote` prices it now, in the currency asked for. */
export const quoteSchema = z.object({
  currency: z.string(),
  lines: z.array(quoteLineSchema),
  /** The sum of the totals of the lines. */
  total: z.number(),
});

export type Quote = z.infer<typeof quoteSchema>;
export type QuoteLine = Quote["lines"][number];
