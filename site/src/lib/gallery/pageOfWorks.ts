/** How many works one page of the gallery shows: four rows of three, three of four, six of two. */
export const worksPerPage = 12;

/** One page of a list. */
export interface ListPage<Item> {
  items: Item[];
  /** From 1. */
  page: number;
  /** At least 1: an empty list has one empty page. */
  pageCount: number;
}

/** Page `page` of `items`, or null for a page past the last, which has no address. */
export function pageOf<Item>(items: readonly Item[], page: number): ListPage<Item> | null {
  const pageCount = Math.max(1, Math.ceil(items.length / worksPerPage));

  if (page > pageCount) {
    return null;
  }

  const start = (page - 1) * worksPerPage;

  return { items: items.slice(start, start + worksPerPage), page, pageCount };
}
