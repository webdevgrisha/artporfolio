import type { KnownData } from "#modules/gallery/works/references";
import type { WorkSummary } from "#modules/gallery/works/schema";
import { orientationOf, sizeClassOf } from "#modules/gallery/works/traits";

/**
 * The filters of the list of works, by their names in its query. A work passes a filter when it
 * has any of the values asked for in it, and the list holds the works that pass every filter.
 */
export const workFilterNames = [
  "section",
  "material",
  "color",
  "palette",
  "format",
  "saleStatus",
  "size",
  "orientation",
] as const;

export type WorkFilterName = (typeof workFilterNames)[number];

/** The values asked for in each filter; none for a filter not asked for. */
export type WorkFilters = Record<WorkFilterName, readonly string[]>;

/** The values a work has in each filter. */
export type WorkValues = Record<WorkFilterName, readonly string[]>;

/** A work with the values it has in each filter. */
export interface FilterableWork {
  work: WorkSummary;
  values: WorkValues;
}

/**
 * The sections a work is in: those it names, and the section of each subsection among them, so
 * asking for a section lists the works of its subsections too. `sections` gives the ids each
 * section covers (KnownData).
 */
function sectionsOf(sectionIds: readonly string[], sections: KnownData["sections"]): string[] {
  return [...sections]
    .filter(([, covered]) => sectionIds.some((id) => covered.has(id)))
    .map(([id]) => id);
}

/** The works with the values each has in each filter. */
export function filterableWorks(
  works: readonly WorkSummary[],
  sections: KnownData["sections"],
): FilterableWork[] {
  return works.map((work) => ({
    values: {
      color: work.colorIds,
      format: [work.format],
      material: work.materialIds,
      orientation: [orientationOf(work.size)],
      palette: work.paletteIds,
      saleStatus: [work.saleStatus],
      section: sectionsOf(work.sectionIds, sections),
      size: [sizeClassOf(work.size)],
    },
    work,
  }));
}

/** Whether a work with `values` passes every filter but `skipped`. */
export function passesFilters(
  values: WorkValues,
  filters: WorkFilters,
  skipped?: WorkFilterName,
): boolean {
  return workFilterNames.every((name) => {
    const asked = filters[name];

    return (
      name === skipped || asked.length === 0 || asked.some((value) => values[name].includes(value))
    );
  });
}

/** The works that pass every filter, in the order given. */
export function filterWorks(works: readonly FilterableWork[], filters: WorkFilters): WorkSummary[] {
  return works.filter(({ values }) => passesFilters(values, filters)).map(({ work }) => work);
}
