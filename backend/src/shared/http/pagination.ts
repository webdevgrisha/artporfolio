/** A page of a list as a query asks for it, numbered from 1. */
export interface PageQuery {
  page: number;
  perPage: number;
}

/** The number of the last page of `total` items: 1 for an empty list, which has one empty page. */
export function lastPage(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

/** The items of page `page`; none for a page past the last. */
export function pageItems<Item>(items: readonly Item[], { page, perPage }: PageQuery): Item[] {
  const start = (page - 1) * perPage;

  return items.slice(start, start + perPage);
}
