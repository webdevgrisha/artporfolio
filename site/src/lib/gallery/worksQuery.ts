import type { WorkFacets } from "@/lib/api/gallery";
import type { FacetCounts } from "@/lib/gallery/facetOptions";
import {
  type FacetKey,
  facetKeys,
  type GalleryQuery,
  type SortOrder,
} from "@/lib/gallery/galleryQuery";

/** How many works one page of the gallery shows: four rows of three, three of four, six of two. */
export const worksPerPage = 12;

/**
 * The filter of the API each filter of the gallery is, by the name in the address of the gallery.
 * The values are the same: an id, or such a word as `available`, which is a sale status.
 */
const apiFilters: Record<FacetKey, keyof WorkFacets> = {
  availability: "saleStatus",
  color: "color",
  format: "format",
  genre: "section",
  medium: "material",
  orientation: "orientation",
  palette: "palette",
  size: "size",
};

/** The `sort` of the API each order of the gallery is; none for the order of the API. */
const apiSorts: Record<SortOrder, string | null> = {
  newest: null,
  "price-asc": "price",
  "price-desc": "-price",
};

/** The query of `GET /api/gallery/works` for the page of the gallery `query` asks for. */
export function worksQuery({ page, selection, sort }: GalleryQuery): URLSearchParams {
  const params = new URLSearchParams();

  for (const key of facetKeys) {
    for (const value of selection[key]) {
      params.append(apiFilters[key], value);
    }
  }

  const apiSort = apiSorts[sort];

  if (apiSort !== null) {
    params.set("sort", apiSort);
  }

  params.set("page", String(page));
  params.set("perPage", String(worksPerPage));

  return params;
}

/** How many works each value would show, by the filters of the gallery, as the API counted them. */
export function facetCounts(facets: WorkFacets): FacetCounts {
  return Object.fromEntries(
    facetKeys.map((key) => [
      key,
      new Map(facets[apiFilters[key]].map(({ count, value }) => [value, count])),
    ]),
  ) as FacetCounts;
}
