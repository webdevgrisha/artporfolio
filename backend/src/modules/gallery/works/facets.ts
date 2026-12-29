import {
  type FilterableWork,
  passesFilters,
  type WorkFilterName,
  type WorkFilters,
  workFilterNames,
} from "#modules/gallery/works/filters";
import { type LongerSide, longerSides, type WorkSizeClass } from "#modules/gallery/works/traits";

/** A value of a filter with the number of works it would list. */
export interface FacetValue {
  value: string;
  /** The works that pass every other filter and have the value. */
  count: number;
}

/** A size class with the longer side its works have, for a client to name it. */
export interface SizeFacetValue extends FacetValue {
  longerSide: LongerSide;
}

/** The values of each filter with their counts. */
export type WorkFacets = Record<Exclude<WorkFilterName, "size">, FacetValue[]> & {
  size: SizeFacetValue[];
};

/**
 * The values of filter `name`: those the works have, in the order the works come, then those asked
 * for that no work has, such as a material no work is made of any longer.
 */
function valuesOf(
  works: readonly FilterableWork[],
  filters: WorkFilters,
  name: WorkFilterName,
): string[] {
  return [...new Set([...works.flatMap(({ values }) => values[name]), ...filters[name]])];
}

/**
 * The values of filter `name`, each with how many works it would list if it were asked for too:
 * the works that pass every other filter and have it. Values of one filter add up, so a value
 * asked for in it does not change the counts of its other values. A value that would list nothing
 * stays, with 0, so a client can show the same values whatever is asked for.
 */
function facetValues(
  works: readonly FilterableWork[],
  filters: WorkFilters,
  name: WorkFilterName,
): FacetValue[] {
  const passing = works.filter(({ values }) => passesFilters(values, filters, name));

  return valuesOf(works, filters, name).map((value) => ({
    count: passing.filter(({ values }) => values[name].includes(value)).length,
    value,
  }));
}

/** The values of every filter with their counts. */
export function workFacets(works: readonly FilterableWork[], filters: WorkFilters): WorkFacets {
  const facets = Object.fromEntries(
    workFilterNames.map((name) => [name, facetValues(works, filters, name)]),
  ) as Record<WorkFilterName, FacetValue[]>;

  return {
    ...facets,
    size: facets.size.map((facet) => ({
      ...facet,
      longerSide: longerSides[facet.value as WorkSizeClass],
    })),
  };
}
