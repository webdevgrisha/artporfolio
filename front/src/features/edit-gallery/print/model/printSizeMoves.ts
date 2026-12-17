import { parseSide, sideSchema } from "../../work/model/workSide";
import { emptyPrintSizeRow, type PrintPaperRow, type PrintSizeRow } from "./printRows";

/**
 * The papers of a print with a size added to a paper: at the end of its sizes when the print is on
 * it already, otherwise on a paper of its own at the end.
 */
export function withSizeOnPaper(
  papers: readonly PrintPaperRow[],
  paperId: string,
  size: PrintSizeRow,
): PrintPaperRow[] {
  const index = papers.findIndex((paper) => paper.paperId === paperId);

  if (index === -1) return [...papers, { paperId, sizes: [size] }];

  return papers.map((paper, other) =>
    other === index ? { ...paper, sizes: [...paper.sizes, size] } : paper,
  );
}

/** The papers of a print without a size; a paper left with no size goes too. */
export function withoutSize(
  papers: readonly PrintPaperRow[],
  paperIndex: number,
  sizeIndex: number,
): PrintPaperRow[] {
  return papers
    .map((paper, index) =>
      index === paperIndex
        ? { ...paper, sizes: paper.sizes.filter((_, other) => other !== sizeIndex) }
        : paper,
    )
    .filter((paper) => paper.sizes.length > 0);
}

/**
 * The papers of a print with a size moved to another paper. The only size of its paper changes the
 * paper in place, so the line keeps its place; otherwise it joins the sizes of that paper. A paper
 * not chosen yet, such as one with sizes copied, is chosen for all its sizes at once.
 */
export function withSizeMoved(
  papers: readonly PrintPaperRow[],
  paperIndex: number,
  sizeIndex: number,
  paperId: string,
): PrintPaperRow[] {
  const from = papers[paperIndex];
  const size = from?.sizes[sizeIndex];

  if (from === undefined || size === undefined || from.paperId === paperId) return [...papers];

  if (from.paperId === "") {
    const others = papers.filter((_, index) => index !== paperIndex);

    return others.some((paper) => paper.paperId === paperId)
      ? from.sizes.reduce((next, moved) => withSizeOnPaper(next, paperId, moved), others)
      : papers.map((paper, index) => (index === paperIndex ? { ...paper, paperId } : paper));
  }

  const isTaken = papers.some((paper) => paper.paperId === paperId);

  if (from.sizes.length === 1 && !isTaken) {
    return papers.map((paper, index) => (index === paperIndex ? { ...paper, paperId } : paper));
  }

  return withSizeOnPaper(withoutSize(papers, paperIndex, sizeIndex), paperId, size);
}

/** A new size of these sides, nothing else typed yet. */
export function sizeOf(width: string, height: string): PrintSizeRow {
  return { ...emptyPrintSizeRow(), width, height };
}

/**
 * The papers of a print with the sizes of one copied to a new paper, not chosen yet: the sides and
 * the price of each, as a print on another paper is usually made in the same sizes; how many are
 * left is typed anew, as that paper has its own stock.
 */
export function withPaperCopied(
  papers: readonly PrintPaperRow[],
  paperIndex: number,
): PrintPaperRow[] {
  const from = papers[paperIndex];

  if (from === undefined) return [...papers];

  const sizes = from.sizes.map((size) => ({ ...size, id: crypto.randomUUID(), quantity: "" }));

  return [...papers, { paperId: "", sizes }];
}

/** Whether a paper is sold in a size of these sides already, however they are typed. */
export function hasSize(sizes: readonly PrintSizeRow[], width: string, height: string): boolean {
  return sizes.some(
    (size) =>
      sideSchema.safeParse(size.width).success &&
      sideSchema.safeParse(size.height).success &&
      parseSide(size.width) === parseSide(width) &&
      parseSide(size.height) === parseSide(height),
  );
}
