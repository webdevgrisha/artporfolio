import type { Section, WorkSummary } from "@/lib/api/gallery";
import { parentSections, sectionsOf } from "@/lib/gallery/workTraits";

/**
 * The works to show under `work`, so its page leads on rather than ending: those that share the
 * most of its sections first, a subsection counting for its section too, then the latest, as the
 * gallery lists them. As many as `count`, or fewer when the gallery has fewer.
 */
export function relatedWorks(
  work: WorkSummary,
  works: readonly WorkSummary[],
  sections: readonly Section[],
  count: number,
): WorkSummary[] {
  const parents = parentSections(sections);
  const own = new Set(sectionsOf(work, parents));
  const shared = (other: WorkSummary) =>
    sectionsOf(other, parents).filter((id) => own.has(id)).length;

  // A stable sort: works sharing as many sections keep the order of the gallery, the latest first.
  return works
    .filter(({ id }) => id !== work.id)
    .map((other) => ({ other, shared: shared(other) }))
    .sort((first, second) => second.shared - first.shared)
    .slice(0, count)
    .map(({ other }) => other);
}
