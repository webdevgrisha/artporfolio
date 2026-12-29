import { z } from "zod";

import { currencies } from "#modules/currencies/schema";
import { maxPrintQuantity } from "#modules/gallery/prints/schema";
import type { Photo } from "#shared/images/photo";

/** The most lines one cart may have: far more than one buyer takes, few enough to read at once. */
export const maxCartLines = 50;

/** The currencies a cart can be priced in: US dollars, which prices are set in, and the others. */
export const cartCurrencies = ["USD", ...currencies] as const;

const lineQuantitySchema = z.number().int().min(1).max(maxPrintQuantity);

/**
 * A line of the cart as the site keeps it: what of which work, and how many: the original, or
 * prints of a size on a paper, by the id of the paper in the gallery papers and the id of the size
 * in the print of the work.
 */
const cartLineSchema = z.discriminatedUnion("offer", [
  z.strictObject({
    workId: z.uuid(),
    offer: z.literal("original"),
    quantity: lineQuantitySchema,
  }),
  z.strictObject({
    workId: z.uuid(),
    offer: z.literal("print"),
    paperId: z.uuid(),
    sizeId: z.uuid(),
    quantity: lineQuantitySchema,
  }),
]);

/** What a line is of, which one cart names once. */
function lineKey(line: z.infer<typeof cartLineSchema>): string {
  return line.offer === "print"
    ? `${line.workId}/print/${line.paperId}/${line.sizeId}`
    : `${line.workId}/${line.offer}`;
}

/**
 * The cart the site asks to price: its lines, each naming what of a work once, and the currency of
 * the visitor. Only what the visitor chose: what each costs and how many are left the server reads.
 */
export const quoteBodySchema = z.strictObject({
  currency: z.enum(cartCurrencies),
  lines: z
    .array(cartLineSchema)
    .max(maxCartLines)
    .refine(
      (lines) => new Set(lines.map(lineKey)).size === lines.length,
      "Each offer of a work must appear once, and prints of each size on each paper once",
    ),
});

export type QuoteBody = z.infer<typeof quoteBodySchema>;
export type CartLine = QuoteBody["lines"][number];

/**
 * What became of a line: it can be bought as asked; fewer are left than asked, so it holds those;
 * or nothing of it can be bought now, as a sold original, prints of the size sold out, a paper or a
 * size no longer offered or a work taken off the site.
 */
export type QuoteLineStatus = "ok" | "reduced" | "unavailable";

/** A price of one in the currency of the quote, in its whole units. */
export interface UnitPrice {
  amount: number;
  /** After the discount; the same as `amount` without one. */
  finalAmount: number;
  discountPercent: number | null;
}

/** A line of the cart as priced now. */
export type QuoteLine = CartLine & QuoteLineState;

/** What a line holds when priced now. */
interface QuoteLineState {
  status: QuoteLineStatus;
  /** The most that can be bought now: 1 for an original, the prints of the size left; 0 for none. */
  available: number;
  /** What the work is, to show the line; null for a work the site no longer shows. */
  work: { slug: string; title: string; photo: Photo } | null;
  /** Null when nothing of it can be bought. */
  unitPrice: UnitPrice | null;
  /** The final price of one times the quantity the line holds now; 0 when unavailable. */
  total: number;
}

/**
 * The cart as priced now, in the currency asked for: each line in the order sent, with what the
 * server changed in it, and what it all costs. Never stored: a later order freezes its own prices.
 */
export interface Quote {
  currency: (typeof cartCurrencies)[number];
  lines: QuoteLine[];
  /** The sum of the totals of the lines. */
  total: number;
}
