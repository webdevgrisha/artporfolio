import type { GalleryWorkSummary, WorkPrice } from "@/entities/gallery";

/**
 * The price of the work itself: of a copy of its edition, or of its original; null without one. A
 * work is sold as one or the other, never both. Its print has prices of its own, in the table of
 * prints.
 */
export function workPrice({
  edition,
  original,
}: Pick<GalleryWorkSummary, "edition" | "original">): WorkPrice | null {
  return edition?.price ?? original?.price ?? null;
}
