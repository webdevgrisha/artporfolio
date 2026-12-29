import { workFacets } from "#modules/gallery/works/facets";
import { filterableWorks, filterWorks, type WorkFilters } from "#modules/gallery/works/filters";
import type { KnownData } from "#modules/gallery/works/references";
import type { WorkSummary, WorksResponse } from "#modules/gallery/works/schema";
import { sortWorks, type WorkSort } from "#modules/gallery/works/sorting";
import { type PageQuery, pageItems } from "#shared/http/pagination";

/** What a client asks of the list of works. */
export interface WorkListQuery extends PageQuery {
  filters: WorkFilters;
  sort: WorkSort | undefined;
}

/**
 * Page `query.page` of `works` (in their own order, as the reader sees them) that pass the filters,
 * in the order asked for, with the values of each filter counted over all of `works`.
 */
export function workListing(
  works: readonly WorkSummary[],
  sections: KnownData["sections"],
  query: WorkListQuery,
): WorksResponse {
  const filterable = filterableWorks(works, sections);
  const found = sortWorks(filterWorks(filterable, query.filters), query.sort);

  return {
    facets: workFacets(filterable, query.filters),
    total: found.length,
    works: pageItems(found, query),
  };
}
