import type { Section, WorkSummary } from "@/lib/api/gallery";
import { parentSections, sectionsOf } from "@/lib/gallery/workTraits";

/**
 * The works to show under `work`, so its page leads on rather than ending, the nearest first: of
 * its collection, then sharing the most of its sections, a subsection counting for its section
 * too, then those still on sale, then the latest, as the gallery lists them. As many as `count`,
 * or fewer when the gallery has fewer.
 */
export function relatedWorks(
  work: WorkSummary,
  works: readonly WorkSummary[],
  sections: readonly Section[],
  count: number,
): WorkSummary[] {
  const parents = parentSections(sections);
  const own = new Set(sectionsOf(work, parents));
  const nearness = (other: WorkSummary) => [
    work.collectionId !== null && other.collectionId === work.collectionId ? 1 : 0,
    sectionsOf(other, parents).filter((id) => own.has(id)).length,
    other.saleStatus === "available" ? 1 : 0,
  ];
  const byNearness = (first: number[], second: number[]) =>
    first.reduce((order, value, index) => order || (second[index] ?? 0) - value, 0);

  // A stable sort: works as near keep the order of the gallery, the latest first.
  return works
    .filter(({ id }) => id !== work.id)
    .map((other) => ({ nearness: nearness(other), other }))
    .sort((first, second) => byNearness(first.nearness, second.nearness))
    .slice(0, count)
    .map(({ other }) => other);
}
