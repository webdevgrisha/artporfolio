import type { z } from "zod";

import { maxEditionCopies, minEditionCopies } from "@/entities/gallery";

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
export function countError(text: string, min: number, max: number): string | null {
  if (text === "") {
    return "Введите количество";
  }

  // A number below zero is too small, not no number.
  if (/^-\s*\d/.test(text)) {
    return `Не меньше ${min.toLocaleString("ru")}`;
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

/** The path of a field in a form, such as `["papers", 0, "sizes", 1, "price"]`. */
export type FieldPath = (string | number)[];

/** Adds the errors of a price and its discount as typed, under their fields. */
function addPriceIssues(
  context: z.RefinementCtx,
  [price, pricePath]: [string, FieldPath],
  [discount, discountPath]: [string, FieldPath],
): void {
  const priceMessage = priceError(price);
  const discountMessage = discountError(discount, price);

  if (priceMessage !== null) {
    context.addIssue({ code: "custom", message: priceMessage, path: pricePath });
  }

  if (discountMessage !== null) {
    context.addIssue({ code: "custom", message: discountMessage, path: discountPath });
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
      [originalPrice, ["originalPrice"]],
      [originalDiscount, ["originalDiscount"]],
    );
  }
}

/**
 * Adds the errors of a price that must be typed, as of a copy or a print, which goes into the cart,
 * and of its discount.
 */
export function addRequiredPriceIssues(
  context: z.RefinementCtx,
  price: [string, FieldPath],
  discount: [string, FieldPath],
): void {
  if (price[0].trim() === "") {
    context.addIssue({ code: "custom", message: "Введите цену", path: price[1] });
  }

  addPriceIssues(context, price, discount);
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

  addRequiredPriceIssues(
    context,
    [editionPrice, ["editionPrice"]],
    [editionDiscount, ["editionDiscount"]],
  );
}
