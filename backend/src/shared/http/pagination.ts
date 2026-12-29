import { z } from "zod";

/** The most items a client may ask for on one page. */
export const maxPerPage = 100;

/** A page of a list as a query asks for it, numbered from 1. */
export interface PageQuery {
  page: number;
  perPage: number;
}

/**
 * The query parameters of a page: `page` from 1 and `perPage` up to `maxPerPage`, `defaultPerPage`
 * without one. A list always comes in pages, so no request reads more than a page at a time.
 */
export function pageQueryShape(defaultPerPage: number) {
  return {
    page: z.coerce.number().int().min(1).default(1),
    perPage: z.coerce.number().int().min(1).max(maxPerPage).default(defaultPerPage),
  };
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

/**
 * The Link header (RFC 8288) of page `page` of `total` items: the first and the last page, and the
 * page before and after it where there is one; a page past the last has the last before it. Each
 * link is the query of the request with another `page`, a reference relative to the URL of the
 * request, so it holds behind any proxy or path prefix.
 */
export function pageLinks(search: URLSearchParams, { page, perPage }: PageQuery, total: number) {
  const last = lastPage(total, perPage);
  const pages: [string, number][] = [["first", 1]];

  if (page > 1) {
    pages.push(["prev", Math.min(page - 1, last)]);
  }

  if (page < last) {
    pages.push(["next", page + 1]);
  }

  pages.push(["last", last]);

  return pages
    .map(([relation, number]) => {
      const params = new URLSearchParams(search);

      params.set("page", String(number));

      return `<?${params.toString()}>; rel="${relation}"`;
    })
    .join(", ");
}
