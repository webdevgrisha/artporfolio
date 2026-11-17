import type { Reader } from "#modules/auth/schema";
import type { StoredWork, WorkSummary } from "#modules/gallery/works/schema";

/** Whether `reader` sees the work: a hidden work is the admin's alone. */
export function isVisibleTo(work: StoredWork, reader: Reader): boolean {
  return work.published || reader === "admin";
}

/**
 * The work as `reader` sees it: a hidden print is the admin's alone, as a hidden work, and a price
 * is public only while what it is for can be bought. A
 * visitor gets a reserved or sold original, and an edition or a size of the print sold out,
 * without their price, which is then the artist's own, as the price agreed with a buyer; the admin keeps it, to remember it.
 * Back on sale, it shows again.
 */
export function shownTo<T extends WorkSummary>(work: T, reader: Reader): T {
  if (reader === "admin") {
    return work;
  }

  const { edition, original, print } = work;

  return {
    ...work,
    original: original && {
      ...original,
      price: original.status === "available" ? original.price : null,
    },
    edition: edition && { ...edition, price: edition.quantity > 0 ? edition.price : null },
    print:
      print?.published === true
        ? {
            ...print,
            papers: print.papers.map((paper) => ({
              ...paper,
              sizes: paper.sizes.map((size) => ({
                ...size,
                price: size.quantity > 0 ? size.price : null,
              })),
            })),
          }
        : null,
  };
}
