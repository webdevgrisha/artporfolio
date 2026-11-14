import type { Section, WorkSummary } from "@/lib/api/gallery";
import type { FilterableWork } from "@/lib/gallery/filterWorks";
import { orientationOf, parentSections, sectionsOf, sizeClassOf } from "@/lib/gallery/workTraits";

/** The works with the values each has in each filter of the gallery. */
export function filterableWorks(
  works: readonly WorkSummary[],
  sections: readonly Section[],
): FilterableWork[] {
  const parents = parentSections(sections);

  return works.map((work) => ({
    values: {
      availability: work.saleStatus === "available" ? ["available"] : [],
      color: work.colorIds,
      format: [work.format],
      genre: sectionsOf(work, parents),
      medium: work.materialIds,
      orientation: [orientationOf(work.size)],
      palette: work.paletteIds,
      size: [sizeClassOf(work.size)],
    },
    work,
  }));
}
