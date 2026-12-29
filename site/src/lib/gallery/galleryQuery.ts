import { workFormats } from "@/lib/api/gallery";
import { orientations, sizeClasses } from "@/lib/gallery/workTraits";

/**
 * The filters of the gallery, by their names in its address, in the order the page shows them. A
 * work passes a filter when it has one of the values chosen in it, and the list shows the works
 * that pass every filter.
 */
export const facetKeys = [
  "availability",
  "genre",
  "medium",
  "format",
  "size",
  "orientation",
  "color",
  "palette",
] as const;

export type FacetKey = (typeof facetKeys)[number];

/** The values a filter can have when they are not ids of a list the artist keeps. */
const fixedValues: Partial<Record<FacetKey, readonly string[]>> = {
  availability: ["available"],
  format: workFormats,
  orientation: orientations,
  size: sizeClasses,
};

/** The orders of the list; the first is the default. */
export const sortOrders = ["newest", "price-asc", "price-desc"] as const;

export type SortOrder = (typeof sortOrders)[number];

/** The values chosen in each filter. */
export type Selection = Record<FacetKey, string[]>;

/** What the address of the gallery asks for. */
export interface GalleryQuery {
  selection: Selection;
  sort: SortOrder;
  /** From 1. */
  page: number;
}

/** A page number as an address writes it: digits, from 1, without a leading zero. */
const pageNumber = /^[1-9]\d{0,5}$/u;

function isSortOrder(value: string | null): value is SortOrder {
  return sortOrders.some((order) => order === value);
}

/**
 * The query of the address of the gallery, or null for a page number that is not one, which no
 * link of the site makes. A value a filter of fixed values cannot have is left out, as is an id
 * that is not in its list (knownSelection).
 */
export function parseGalleryQuery(params: URLSearchParams): GalleryQuery | null {
  const page = params.get("page");

  if (page !== null && !pageNumber.test(page)) {
    return null;
  }

  const sort = params.get("sort");
  const selection = Object.fromEntries(
    facetKeys.map((key) => {
      const fixed = fixedValues[key];
      const values = params.getAll(key).filter((value) => !fixed || fixed.includes(value));

      return [key, [...new Set(values)]];
    }),
  ) as Selection;

  return {
    page: page === null ? 1 : Number(page),
    selection,
    sort: isSortOrder(sort) ? sort : "newest",
  };
}

/**
 * `selection` without the values of a list the artist keeps that are not in it (`known`, the ids
 * of each such list): an old link to a material deleted since shows the works as if it was not
 * chosen.
 */
export function knownSelection(
  selection: Selection,
  known: Partial<Record<FacetKey, ReadonlySet<string>>>,
): Selection {
  return Object.fromEntries(
    facetKeys.map((key) => {
      const ids = known[key];

      return [key, ids ? selection[key].filter((value) => ids.has(value)) : selection[key]];
    }),
  ) as Selection;
}

/** Whether any filter has a value chosen. */
export function hasSelection(selection: Selection): boolean {
  return facetKeys.some((key) => selection[key].length > 0);
}

/**
 * The query of the address for `query`, such as `?genre=…&sort=price-asc&page=2`, or "" for the
 * gallery as it opens. A default is left out, so one list has one address.
 */
export function galleryQueryString({ page, selection, sort }: GalleryQuery): string {
  const params = new URLSearchParams();

  for (const key of facetKeys) {
    for (const value of selection[key]) {
      params.append(key, value);
    }
  }

  if (sort !== "newest") {
    params.set("sort", sort);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();

  return query === "" ? "" : `?${query}`;
}
