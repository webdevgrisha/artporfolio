import type { Reader } from "#modules/auth/schema";
import type { StoredWork, WorkSummary } from "#modules/gallery/works/schema";

/** Whether `reader` sees the work: a hidden work is the admin's alone. */
export function isVisibleTo(work: StoredWork, reader: Reader): boolean {
  return work.published || reader === "admin";
}

/**
 * The work as `reader` sees it: a price is public only while the work can be bought. A visitor gets
 * a reserved, sold or not-for-sale work without its price, which is then the artist's own, as the
 * price agreed with a buyer; the admin keeps it, to remember it. A work back on sale shows it again.
 */
export function shownTo<T extends WorkSummary>(work: T, reader: Reader): T {
  return reader === "visitor" && work.saleStatus !== "available" ? { ...work, price: null } : work;
}
