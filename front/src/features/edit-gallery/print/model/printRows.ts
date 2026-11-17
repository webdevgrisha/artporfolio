import { z } from "zod";

/**
 * A size of a print on a paper as the form holds it: its sides in centimetres, how many prints of
 * it are left, and the price of each and its discount, as typed.
 */
export const printSizeRowSchema = z.object({
  /** Picked by the form for a new size, so a size keeps it while it changes. */
  id: z.string(),
  width: z.string(),
  height: z.string(),
  /** 0 once sold out. */
  quantity: z.string(),
  /** In whole dollars. */
  price: z.string(),
  /** Empty for none. */
  discount: z.string(),
});

export type PrintSizeRow = z.infer<typeof printSizeRowSchema>;

/** A paper of a print as the form holds it: the gallery paper, empty until chosen, and its sizes. */
export const printPaperRowSchema = z.object({
  paperId: z.string(),
  /** In the order the site offers them; one at least. */
  sizes: z.array(printSizeRowSchema),
});

export type PrintPaperRow = z.infer<typeof printPaperRowSchema>;

/** A size not typed yet, under an id of its own. */
export function emptyPrintSizeRow(): PrintSizeRow {
  return { id: crypto.randomUUID(), width: "", height: "", quantity: "", price: "", discount: "" };
}

/** A paper not chosen yet, with one size to type: a paper always has one at least. */
export function emptyPrintPaperRow(): PrintPaperRow {
  return { paperId: "", sizes: [emptyPrintSizeRow()] };
}
