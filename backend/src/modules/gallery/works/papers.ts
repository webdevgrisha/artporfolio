import type { StoredPrint } from "#modules/gallery/works/schema";

/**
 * The prints with only the papers whose material is still saved (`materials`): a paper deleted
 * since is not offered, nor counted for the sale.
 */
export function knownPapers(print: StoredPrint, materials: ReadonlySet<string>): StoredPrint {
  return { ...print, papers: print.papers.filter(({ materialId }) => materials.has(materialId)) };
}
