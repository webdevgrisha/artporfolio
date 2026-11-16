import type { z } from "zod";

import { maxEditionCopies, maxPrintQuantity, minEditionCopies } from "@/entities/gallery";

import { discountError, priceError } from "./workPriceInput";
import type { WorkSaleKind } from "./workSaleKind";

/** Whether the month has not come yet; read when the form is checked. */
function isFutureMonth(year: number, month: number): boolean {
  const now = new Date();

  return year === now.getFullYear() && month > now.getMonth() + 1;
}

/**
 * Rejects a month to come in this year. A year to come has its own error, and the month is checked
 * only once both fields hold a value.
 */
export function refineMonth(
  { month, year }: { month: string; year: string },
  context: z.RefinementCtx,
): void {
  if (/^\d{4}$/.test(year.trim()) && month && isFutureMonth(Number(year), Number(month))) {
    context.addIssue({ code: "custom", message: "Этот месяц ещё не наступил", path: ["month"] });
  }
}

/** What is wrong with a count as typed, or null when it is a whole number from `min` to `max`. */
function countError(text: string, min: number, max: number): string | null {
  if (text === "") {
    return "Введите количество";
  }

  if (!/^\d+$/.test(text)) {
    return "Введите целое число";
  }

  const count = Number(text);

  if (count < min) {
    return `Не меньше ${min.toLocaleString("ru")}`;
  }

  return count > max ? `Не больше ${max.toLocaleString("ru")}` : null;
}

type PriceField = "originalPrice" | "editionPrice" | "printPrice";
type DiscountField = "originalDiscount" | "editionDiscount" | "printDiscount";

/** Adds the errors of a price and its discount as typed, under their fields. */
function addPriceIssues(
  context: z.RefinementCtx,
  [price, priceField]: [string, PriceField],
  [discount, discountField]: [string, DiscountField],
): void {
  const priceMessage = priceError(price);
  const discountMessage = discountError(discount, price);

  if (priceMessage !== null) {
    context.addIssue({ code: "custom", message: priceMessage, path: [priceField] });
  }

  if (discountMessage !== null) {
    context.addIssue({ code: "custom", message: discountMessage, path: [discountField] });
  }
}

/**
 * Checks the price of the original and its discount, which may both be empty: an original may be
 * sold on request. A work not sold as an original hides them, keeping their text unchecked.
 */
export function refineOriginalPrice(
  {
    originalDiscount,
    originalPrice,
    saleKind,
  }: { originalDiscount: string; originalPrice: string; saleKind: WorkSaleKind },
  context: z.RefinementCtx,
): void {
  if (saleKind === "original") {
    addPriceIssues(
      context,
      [originalPrice, "originalPrice"],
      [originalDiscount, "originalDiscount"],
    );
  }
}

/** Adds the error of a price that must be typed, as of a copy or a print, which goes into the cart. */
function addRequiredPriceIssue(context: z.RefinementCtx, price: string, field: PriceField): void {
  if (price.trim() === "") {
    context.addIssue({ code: "custom", message: "Введите цену", path: [field] });
  }
}

/**
 * Checks the edition: how many copies it has, how many are left, never more, and the price of each,
 * which a copy always has. A work not sold as an edition hides the fields, keeping their text
 * unchecked.
 */
export function refineEdition(
  {
    editionCopies,
    editionDiscount,
    editionPrice,
    editionQuantity,
    saleKind,
  }: {
    editionCopies: string;
    editionDiscount: string;
    editionPrice: string;
    editionQuantity: string;
    saleKind: WorkSaleKind;
  },
  context: z.RefinementCtx,
): void {
  if (saleKind !== "edition") {
    return;
  }

  const copiesMessage = countError(editionCopies.trim(), minEditionCopies, maxEditionCopies);

  if (copiesMessage !== null) {
    context.addIssue({ code: "custom", message: copiesMessage, path: ["editionCopies"] });
  }

  // While the copies are wrong, the copies left are only checked as a count of their own.
  const copies = copiesMessage === null ? Number(editionCopies.trim()) : maxEditionCopies;
  const quantityMessage = countError(editionQuantity.trim(), 0, copies);

  if (quantityMessage !== null) {
    context.addIssue({ code: "custom", message: quantityMessage, path: ["editionQuantity"] });
  }

  addRequiredPriceIssue(context, editionPrice, "editionPrice");
  addPriceIssues(context, [editionPrice, "editionPrice"], [editionDiscount, "editionDiscount"]);
}

/**
 * Checks the prints: how many are left, and their price, which a print always has, as it goes into
 * the cart. Without prints, or for an edition, which has none, the fields are hidden, keeping their
 * text unchecked.
 */
export function refinePrint(
  {
    hasPrint,
    printDiscount,
    printPrice,
    printQuantity,
    saleKind,
  }: {
    hasPrint: boolean;
    printDiscount: string;
    printPrice: string;
    printQuantity: string;
    saleKind: WorkSaleKind;
  },
  context: z.RefinementCtx,
): void {
  if (!hasPrint || saleKind === "edition") {
    return;
  }

  const quantityMessage = countError(printQuantity.trim(), 0, maxPrintQuantity);

  if (quantityMessage !== null) {
    context.addIssue({ code: "custom", message: quantityMessage, path: ["printQuantity"] });
  }

  addRequiredPriceIssue(context, printPrice, "printPrice");
  addPriceIssues(context, [printPrice, "printPrice"], [printDiscount, "printDiscount"]);
}
