import type { Section, WorkSummary } from "@/lib/api/gallery";

/** How a work stands: wider than tall, taller than wide, or with equal sides. */
export const orientations = ["horizontal", "vertical", "square"] as const;

/**
 * How large a work is by its longer side: up to 50 cm, up to 100 cm, or more. The steps galleries
 * of paintings sort by, as a buyer chooses for a wall.
 */
export const sizeClasses = ["small", "medium", "large"] as const;

/** The longest side of a small work, and of a medium one, in centimetres. */
export const sizeLimits = { small: 50, medium: 100 } as const;

export type Orientation = (typeof orientations)[number];
export type SizeClass = (typeof sizeClasses)[number];

export function orientationOf({ width, height }: WorkSummary["size"]): Orientation {
  if (width === height) {
    return "square";
  }

  return width > height ? "horizontal" : "vertical";
}

export function sizeClassOf({ width, height }: WorkSummary["size"]): SizeClass {
  const longer = Math.max(width, height);

  if (longer <= sizeLimits.small) {
    return "small";
  }

  return longer <= sizeLimits.medium ? "medium" : "large";
}

/** The section of each subsection, by the id of the subsection. */
export function parentSections(sections: readonly Section[]): Map<string, string> {
  return new Map(
    sections.flatMap(({ id, subsections }) => subsections.map((subsection) => [subsection.id, id])),
  );
}

/**
 * The sections of a work, with the section of each of its subsections: choosing a section shows
 * the works of its subsections too.
 */
export function sectionsOf(work: WorkSummary, parents: ReadonlyMap<string, string>): string[] {
  const parentIds = work.sectionIds.flatMap((id) => parents.get(id) ?? []);

  return [...new Set([...work.sectionIds, ...parentIds])];
}
