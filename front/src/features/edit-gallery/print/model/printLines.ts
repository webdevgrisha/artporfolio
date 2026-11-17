import type { GalleryPaper, PrintSize, WorkPrint } from "@/entities/gallery";

/** A line of a print in the table: one size on one paper, with how many are left and its price. */
export interface PrintLine extends PrintSize {
  /** The title of the paper on the first line of its sizes, null on the others. */
  paperTitle: string | null;
}

/**
 * Every size of the print, paper by paper in the order the site offers them, so the columns of the
 * table read them line by line; a paper is named once, over its first size.
 */
export function printLines(print: WorkPrint, papers: readonly GalleryPaper[]): PrintLine[] {
  const titles = new Map(papers.map(({ id, title }) => [id, title]));

  return print.papers.flatMap(({ paperId, sizes }) =>
    sizes.map((size, index) => ({
      ...size,
      // A paper deleted meanwhile still shows its sizes.
      paperTitle: index === 0 ? (titles.get(paperId) ?? "Бумага") : null,
    })),
  );
}
