import type { WorkSummary } from "#modules/gallery/works/schema";

/** How a work stands: wider than tall, taller than wide, or with equal sides. */
export const workOrientations = ["horizontal", "vertical", "square"] as const;

/**
 * How large a work is by its longer side: up to 50 cm, up to 100 cm, or more. The steps galleries
 * of paintings sort by, as a buyer chooses for a wall.
 */
export const workSizeClasses = ["small", "medium", "large"] as const;

export type WorkOrientation = (typeof workOrientations)[number];
export type WorkSizeClass = (typeof workSizeClasses)[number];

/** The longer side of a work of a size class, in centimetres: over `min`, up to `max`. */
export interface LongerSide {
  /** Null for no lower bound. */
  min: number | null;
  /** Null for no upper bound. */
  max: number | null;
}

/** The longest side of a small work, and of a medium one, in centimetres. */
const smallMax = 50;
const mediumMax = 100;

export const longerSides: Record<WorkSizeClass, LongerSide> = {
  small: { min: null, max: smallMax },
  medium: { min: smallMax, max: mediumMax },
  large: { min: mediumMax, max: null },
};

export function orientationOf({ width, height }: WorkSummary["size"]): WorkOrientation {
  if (width === height) {
    return "square";
  }

  return width > height ? "horizontal" : "vertical";
}

export function sizeClassOf({ width, height }: WorkSummary["size"]): WorkSizeClass {
  const longer = Math.max(width, height);

  if (longer <= smallMax) {
    return "small";
  }

  return longer <= mediumMax ? "medium" : "large";
}
