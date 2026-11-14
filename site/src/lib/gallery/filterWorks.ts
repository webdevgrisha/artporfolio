import type { WorkSummary } from "@/lib/api/gallery";
import { type FacetKey, facetKeys, type Selection } from "@/lib/gallery/galleryQuery";

/** The values a work has in each filter. */
export type WorkValues = Record<FacetKey, readonly string[]>;

/** A work with the values it has in each filter. */
export interface FilterableWork {
  work: WorkSummary;
  values: WorkValues;
}

/** How many works each value of each filter would show, by filter and then by value. */
export type FacetCounts = Record<FacetKey, Map<string, number>>;

function passes(values: WorkValues, selection: Selection, skipped?: FacetKey): boolean {
  return facetKeys.every((key) => {
    const chosen = selection[key];

    return (
      key === skipped || chosen.length === 0 || chosen.some((value) => values[key].includes(value))
    );
  });
}

/** The works that pass every filter, in the order given. */
export function filterWorks(works: readonly FilterableWork[], selection: Selection): WorkSummary[] {
  return works.filter(({ values }) => passes(values, selection)).map(({ work }) => work);
}

/**
 * How many works each value would show if the visitor chose it too: the works that pass every
 * other filter and have the value. Values of one filter add up, so a value already chosen in it
 * does not change the counts of the others; a value no work has is not counted.
 */
export function facetCounts(works: readonly FilterableWork[], selection: Selection): FacetCounts {
  const counts = Object.fromEntries(facetKeys.map((key) => [key, new Map()])) as FacetCounts;

  for (const key of facetKeys) {
    for (const { values } of works) {
      if (passes(values, selection, key)) {
        for (const value of values[key]) {
          counts[key].set(value, (counts[key].get(value) ?? 0) + 1);
        }
      }
    }
  }

  return counts;
}
