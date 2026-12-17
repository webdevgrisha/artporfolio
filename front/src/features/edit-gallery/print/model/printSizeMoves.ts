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
 * The papers of a print with a copy of a size on no paper yet, under an id of its own: its sides,
 * price and discount, to sell it on another paper or at another price; how many are left is typed
 * anew, as each paper has its own stock. It joins the sizes with no paper yet, if any.
 */
export function withSizeDuplicated(
  papers: readonly PrintPaperRow[],
  paperIndex: number,
  sizeIndex: number,
): { papers: PrintPaperRow[]; sizeId: string | null } {
  const size = papers[paperIndex]?.sizes[sizeIndex];

  if (size === undefined) return { papers: [...papers], sizeId: null };

  const copy = { ...size, id: crypto.randomUUID(), quantity: "" };

  return { papers: withSizeOnPaper(papers, "", copy), sizeId: copy.id };
}
