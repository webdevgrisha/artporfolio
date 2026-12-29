import type { z } from "zod";

import { maxPrintQuantity } from "@/entities/gallery";

import {
  addRequiredPriceIssues,
  countError,
  type FieldPath,
} from "../../work/model/workFormRefinements";
import { parseSide, sideSchema } from "../../work/model/workSide";
import type { PrintPaperRow, PrintSizeRow } from "./printRows";

/** Adds the error of a side as typed under its field; true when the side is valid. */
function addSideIssue(context: z.RefinementCtx, side: string, path: FieldPath): boolean {
  const result = sideSchema.safeParse(side);

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Введите размер";

    context.addIssue({ code: "custom", message, path });
  }

  return result.success;
}

/**
 * Adds the errors of a size of a paper (`papers[paperIndex].sizes[sizeIndex]`): its sides, once on
 * the paper, how many are left, and the price, which a print always has, as it goes into the cart.
 */
function addSizeIssues(
  context: z.RefinementCtx,
  sizes: readonly PrintSizeRow[],
  paperIndex: number,
  sizeIndex: number,
): void {
  const { discount, height, price, quantity, width } = sizes[sizeIndex] as PrintSizeRow;
  const path = (field: keyof PrintSizeRow): FieldPath => [
    "papers",
    paperIndex,
    "sizes",
    sizeIndex,
    field,
  ];
  // Both sides are checked, so each shows its own error.
  const hasWidth = addSideIssue(context, width, path("width"));
  const hasHeight = addSideIssue(context, height, path("height"));
  const isSame = (other: PrintSizeRow) =>
    sideSchema.safeParse(other.width).success &&
    sideSchema.safeParse(other.height).success &&
    parseSide(other.width) === parseSide(width) &&
    parseSide(other.height) === parseSide(height);

  if (hasWidth && hasHeight && sizes.findIndex(isSame) < sizeIndex) {
    context.addIssue({ code: "custom", message: "Этот размер уже есть", path: path("width") });
  }

  const quantityMessage = countError(quantity.trim(), 0, maxPrintQuantity);

  if (quantityMessage !== null) {
    context.addIssue({ code: "custom", message: quantityMessage, path: path("quantity") });
  }

  addRequiredPriceIssues(context, [price, path("price")], [discount, path("discount")]);
}

/**
 * Checks each paper of the print: it must be chosen, once, and each of its sizes as addSizeIssues
 * says.
 */
export function refinePrintPapers(
  { papers }: { papers: readonly PrintPaperRow[] },
  context: z.RefinementCtx,
): void {
  papers.forEach(({ paperId, sizes }, paperIndex) => {
    if (paperId === "") {
      context.addIssue({
        code: "custom",
        message: "Выберите бумагу",
        path: ["papers", paperIndex, "paperId"],
      });
    } else if (papers.findIndex((paper) => paper.paperId === paperId) < paperIndex) {
      context.addIssue({
        code: "custom",
        message: "Эта бумага уже есть",
        path: ["papers", paperIndex, "paperId"],
      });
    }

    for (const sizeIndex of sizes.keys()) {
      addSizeIssues(context, sizes, paperIndex, sizeIndex);
    }
  });
}
