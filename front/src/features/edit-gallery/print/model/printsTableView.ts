import type { GalleryPaper, GalleryPrint, GalleryWorkSummary } from "@/entities/gallery";
import { containsText } from "@/shared/lib/containsText";

import { type PrintLine, printLines } from "./printLines";

/** A row of the table of prints: the print with the work it is of, which names it. */
export interface PrintRow {
  /** The id of the work, which names its print. */
  id: string;
  /** The title of the work. */
  title: string;
  work: GalleryWorkSummary;
  print: GalleryPrint;
  /** Every size of the print on its papers, a line of the table each. */
  lines: PrintLine[];
}

/**
 * The prints in the order of their works, as the site shows the works: the latest first. A print
 * comes with its work and its sizes, its papers named from `papers`; one whose work is not in
 * `works`, deleted meanwhile, is left out.
 */
export function toPrintRows(
  prints: readonly GalleryPrint[],
  works: readonly GalleryWorkSummary[],
  papers: readonly GalleryPaper[],
): PrintRow[] {
  const byWork = new Map(prints.map((print) => [print.workId, print]));

  return works.flatMap((work) => {
    const print = byWork.get(work.id);

    return print
      ? [{ id: work.id, lines: printLines(print, papers), print, title: work.title, work }]
      : [];
  });
}

/** The columns the table sorts by, as named in the address. */
export const printsSortableColumns = ["position", "title", "price", "left"] as const;

/** Whether the title of the work contains the query, in any case. */
export function matchesPrintQuery({ title }: PrintRow, query: string): boolean {
  return containsText(title, query);
}

/** The works a new print can be of: those without one, in the order the site shows them. */
export function worksWithoutPrint(
  works: readonly GalleryWorkSummary[],
  prints: readonly GalleryPrint[],
): GalleryWorkSummary[] {
  const printed = new Set(prints.map(({ workId }) => workId));

  return works.filter(({ id }) => !printed.has(id));
}
