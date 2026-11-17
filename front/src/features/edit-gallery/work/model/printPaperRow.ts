import { z } from "zod";

import type { PrintPaper } from "@/entities/gallery";

import { toPriceText } from "./priceText";

/**
 * A paper of the prints as the form holds it: the gallery material it is, empty until one is
 * chosen, how many prints on it are left, and the price of each and its discount, as typed.
 */
export const printPaperRowSchema = z.object({
  materialId: z.string(),
  /** 0 once sold out. */
  quantity: z.string(),
  /** In whole dollars. */
  price: z.string(),
  /** Empty for none. */
  discount: z.string(),
});

export type PrintPaperRow = z.infer<typeof printPaperRowSchema>;

/** A paper not chosen yet: the prints always show one at least. */
export const emptyPrintPaperRow: PrintPaperRow = {
  materialId: "",
  quantity: "",
  price: "",
  discount: "",
};

/** The rows of the saved papers; one empty row for prints on none. */
export function toPrintPaperRows(papers: readonly PrintPaper[]): PrintPaperRow[] {
  if (papers.length === 0) {
    return [emptyPrintPaperRow];
  }

  return papers.map(({ materialId, price, quantity }) => {
    const { amount, discount } = toPriceText(price);

    return { materialId, quantity: String(quantity), price: amount, discount };
  });
}
