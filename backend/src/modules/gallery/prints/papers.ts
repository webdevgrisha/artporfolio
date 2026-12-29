import type { StoredPrint } from "#modules/gallery/prints/schema";

/**
 * The print with only the papers still saved (`papers`, their ids), or null when none is left: a
 * paper deleted since is not offered, nor counted for the sale.
 */
export function knownPapers(print: StoredPrint, papers: ReadonlySet<string>): StoredPrint | null {
  const known = print.papers.filter(({ paperId }) => papers.has(paperId));

  return known.length === 0 ? null : { ...print, papers: known };
}
