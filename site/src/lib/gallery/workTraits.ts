import type { Section, WorkSummary } from "@/lib/api/gallery";

/**
 * How a work stands, as the API names it: wider than tall, taller than wide, or with equal sides.
 * The API tells which a work is.
 */
export const orientations = ["horizontal", "vertical", "square"] as const;

/**
 * How large a work is by its longer side, as the API names it; the API tells which a work is and
 * the sides of each (`facets.size`).
 */
export const sizeClasses = ["small", "medium", "large"] as const;

/** The section of each subsection, by the id of the subsection. */
export function parentSections(sections: readonly Section[]): Map<string, string> {
  return new Map(
    sections.flatMap(({ id, subsections }) => subsections.map((subsection) => [subsection.id, id])),
  );
}

/**
 * The sections of a work, with the section of each of its subsections: a subsection counts for
 * its section too.
 */
export function sectionsOf(work: WorkSummary, parents: ReadonlyMap<string, string>): string[] {
  const parentIds = work.sectionIds.flatMap((id) => parents.get(id) ?? []);

  return [...new Set([...work.sectionIds, ...parentIds])];
}
