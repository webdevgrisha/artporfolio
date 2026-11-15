import type { Reader } from "#modules/auth/schema";
import type { StoredWork, WorkSummary } from "#modules/gallery/works/schema";

/** Whether `reader` sees the work: a hidden work is the admin's alone. */
export function isVisibleTo(work: StoredWork, reader: Reader): boolean {
  return work.published || reader === "admin";
}

/**
 * The work as `reader` sees it: what it was sold for is the artist's own, so a visitor gets a sold
 * work without its price; the admin keeps it, to remember it.
 */
export function shownTo<T extends WorkSummary>(work: T, reader: Reader): T {
  return reader === "visitor" && work.saleStatus === "sold" ? { ...work, price: null } : work;
}
