import type { DocumentSnapshot } from "firebase-admin/firestore";

import { readWork } from "#modules/gallery/works/document";
import type { StoredWork } from "#modules/gallery/works/schema";

type WorkEntry = { id: string; work: StoredWork };

/**
 * The latest month first; works of one month, the latest created first; works created in the same
 * millisecond by their ids. The order is whole, so it never depends on the order the works were
 * read in: a collection saved with its works by id reads back in the order of its query, and its
 * ETag must be the same.
 */
function compareWorks(a: WorkEntry, b: WorkEntry): number {
  return (
    b.work.year - a.work.year ||
    b.work.month - a.work.month ||
    b.work.createdAt.toMillis() - a.work.createdAt.toMillis() ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/** The saved works in the order the site shows them. */
export function worksInOrder(docs: DocumentSnapshot[]): WorkEntry[] {
  return docs.map((snapshot) => ({ id: snapshot.id, work: readWork(snapshot) })).sort(compareWorks);
}
