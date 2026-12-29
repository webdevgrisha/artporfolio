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
