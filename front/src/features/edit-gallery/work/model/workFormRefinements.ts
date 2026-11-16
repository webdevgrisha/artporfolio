import type { z } from "zod";

import {
  maxPrintQuantity,
  maxWorkSetSize,
  minWorkSetSize,
  type WorkFormat,
} from "@/entities/gallery";

import type { OriginalFormStatus } from "./workOriginalStatus";
import { discountError, priceError } from "./workPriceInput";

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

/** What is wrong with the count of works of a set as typed, or null when it is a valid count. */
function partCountError(text: string): string | null {
  if (text === "") {
    return "Введите количество";
  }

  if (!/^\d+$/.test(text)) {
    return "Введите целое число";
  }

  const count = Number(text);

  return count < minWorkSetSize || count > maxWorkSetSize
    ? `От ${String(minWorkSetSize)} до ${String(maxWorkSetSize)}`
    : null;
}

/**
 * Checks the count of works of a set, which only a set has: while another format is chosen, the
 * field is hidden and its text is kept but not checked.
 */
export function refinePartCount(
  { format, partCount }: { format: WorkFormat; partCount: string },
  context: z.RefinementCtx,
): void {
  const message = format === "set" ? partCountError(partCount.trim()) : null;

  if (message !== null) {
    context.addIssue({ code: "custom", message, path: ["partCount"] });
  }
}

type PriceField = "originalPrice" | "printPrice";
type DiscountField = "originalDiscount" | "printDiscount";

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
 * sold on request. An original not for sale hides them, keeping their text unchecked.
 */
export function refineOriginalPrice(
  {
    originalDiscount,
    originalPrice,
    originalStatus,
  }: { originalDiscount: string; originalPrice: string; originalStatus: OriginalFormStatus },
  context: z.RefinementCtx,
): void {
  if (originalStatus !== "notForSale") {
    addPriceIssues(
      context,
      [originalPrice, "originalPrice"],
      [originalDiscount, "originalDiscount"],
    );
  }
}

/** What is wrong with how many prints are left as typed, or null when it is a valid count. */
function printQuantityError(text: string): string | null {
  if (text === "") {
    return "Введите количество";
  }

  if (!/^\d+$/.test(text)) {
    return "Введите целое число";
  }

  return Number(text) > maxPrintQuantity
    ? `Не больше ${maxPrintQuantity.toLocaleString("ru")}`
    : null;
}

/**
 * Checks the prints: how many are left, and their price, which a print always has, as it goes into
 * the cart. Without prints the fields are hidden, keeping their text unchecked.
 */
export function refinePrint(
  {
    hasPrint,
    printDiscount,
    printPrice,
    printQuantity,
  }: { hasPrint: boolean; printDiscount: string; printPrice: string; printQuantity: string },
  context: z.RefinementCtx,
): void {
  if (!hasPrint) {
    return;
  }

  const quantityMessage = printQuantityError(printQuantity.trim());

  if (quantityMessage !== null) {
    context.addIssue({ code: "custom", message: quantityMessage, path: ["printQuantity"] });
  }

  if (printPrice.trim() === "") {
    context.addIssue({ code: "custom", message: "Введите цену", path: ["printPrice"] });
  }

  addPriceIssues(context, [printPrice, "printPrice"], [printDiscount, "printDiscount"]);
}
