import type { StoredPrint } from "#modules/gallery/works/schema";

/**
 * The prints with only the papers still saved (`papers`, their ids): a paper deleted since is not
 * offered, nor counted for the sale.
 */
export function knownPapers(print: StoredPrint, papers: ReadonlySet<string>): StoredPrint {
  return { ...print, papers: print.papers.filter(({ paperId }) => papers.has(paperId)) };
}
