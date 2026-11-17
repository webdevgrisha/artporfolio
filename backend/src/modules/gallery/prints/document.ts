import type { DocumentSnapshot, Transaction } from "firebase-admin/firestore";

import { type StoredPrint, storedPrintSchema } from "#modules/gallery/prints/schema";
import { firestore } from "#shared/firebase/firestore";
import { NotFoundError } from "#shared/http/errors";

/** The print of every work that has one, each in a document named by the id of its work. */
export function printsCollection() {
  return firestore().collection("galleryPrints");
}

export function printDocument(workId: string) {
  return printsCollection().doc(workId);
}

/** The print saved in `snapshot`, or null when the work has none. */
export function printIn(snapshot: DocumentSnapshot): StoredPrint | null {
  return snapshot.exists ? storedPrintSchema.parse(snapshot.data()) : null;
}

/** The print saved in `snapshot`; a work without one has no print to find. */
export function readPrint(snapshot: DocumentSnapshot): StoredPrint {
  const print = printIn(snapshot);

  if (print === null) {
    throw new NotFoundError("There is no print");
  }

  return print;
}

/** The print of the work `workId`, or null; read in `transaction` when there is one. */
export async function readPrintOf(
  workId: string,
  transaction?: Transaction,
): Promise<StoredPrint | null> {
  const document = printDocument(workId);

  return printIn(await (transaction ? transaction.get(document) : document.get()));
}

/** Every saved print, by the id of its work. */
export async function readPrintsByWork(): Promise<Map<string, StoredPrint>> {
  const { docs } = await printsCollection().get();

  return new Map(docs.map((snapshot) => [snapshot.id, readPrint(snapshot)]));
}
