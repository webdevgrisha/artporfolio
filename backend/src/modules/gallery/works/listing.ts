import { type WorkFacets, workFacets } from "#modules/gallery/works/facets";
import { filterableWorks, filterWorks, type WorkFilters } from "#modules/gallery/works/filters";
import type { KnownData } from "#modules/gallery/works/references";
import type { WorkSummary } from "#modules/gallery/works/schema";
import { sortWorks, type WorkSort } from "#modules/gallery/works/sorting";
import { type PageQuery, pageItems } from "#shared/http/pagination";

/** What a client asks of the list of works. */
export interface WorkListQuery extends PageQuery {
  filters: WorkFilters;
  sort: WorkSort | undefined;
}

/** A page of the works that pass the filters, with what a client needs to show the rest. */
export interface WorkListing {
  works: WorkSummary[];
  /** The works that pass the filters, on every page. */
  total: number;
  facets: WorkFacets;
}

/**
 * Page `query.page` of `works` (in their own order, as the reader sees them) that pass the filters,
 * in the order asked for, with the values of each filter counted over all of `works`.
 */
export function workListing(
  works: readonly WorkSummary[],
  sections: KnownData["sections"],
  query: WorkListQuery,
): WorkListing {
  const filterable = filterableWorks(works, sections);
  const found = sortWorks(filterWorks(filterable, query.filters), query.sort);

  return {
    facets: workFacets(filterable, query.filters),
    total: found.length,
    works: pageItems(found, query),
  };
}
