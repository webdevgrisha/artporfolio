import type { DocumentReference, Transaction } from "firebase-admin/firestore";

import { currencyRates } from "#modules/currencies/resource";
import { galleryPapers, paperIdsIn } from "#modules/gallery/papers/resource";
import { printDocument, printsCollection, readPrint } from "#modules/gallery/prints/document";
import { type PrintKnownData, toPrint } from "#modules/gallery/prints/representation";
import type { Print, PrintBody, PrintsResponse, StoredPrint } from "#modules/gallery/prints/schema";
import { workDocument } from "#modules/gallery/works/document";
import { firestore } from "#shared/firebase/firestore";
import { PreconditionFailedError, UnprocessableContentError } from "#shared/http/errors";
import { assertIfMatch, entityTag, type Tagged } from "#shared/http/etag";

/** The papers and the rates a print is returned by, read in `transaction` when there is one. */
async function readPrintKnownData(transaction?: Transaction): Promise<PrintKnownData> {
  const read = (document: DocumentReference) =>
    transaction ? transaction.get(document) : document.get();
  const [papers, rates] = await Promise.all([
    read(galleryPapers.document()),
    read(currencyRates.document()),
  ]);

  return { papers: paperIdsIn(papers), rates: currencyRates.read(rates).rates };
}

/**
 * The print as the API returns it, tagged by that representation: deleting a paper it is on, or
 * changing a rate, changes what is returned, and so its tag, without changing the stored print.
 */
function toSavedPrint(workId: string, print: StoredPrint, known: PrintKnownData): Tagged<Print> {
  const data = toPrint(workId, print, known);

  return { data, etag: entityTag(data) };
}

/**
 * Rejects with 422 a paper the print names that is not saved (`known`, read in the transaction),
 * such as one deleted while the form was open.
 */
function assertPapersExist({ papers }: PrintBody, known: PrintKnownData): void {
  const unknown = papers.find(({ paperId }) => !known.papers.has(paperId));

  if (unknown !== undefined) {
    throw new UnprocessableContentError(`There is no paper ${unknown.paperId}`);
  }
}

/** The print as stored: what the client sent. */
function toStoredPrint({ papers, published }: PrintBody): StoredPrint {
  return { published, papers };
}

/** Every print, by the id of its work, tagged by what is returned. */
export async function listPrints(): Promise<Tagged<PrintsResponse>> {
  const [{ docs }, known] = await Promise.all([printsCollection().get(), readPrintKnownData()]);
  const data = { prints: docs.map((snapshot) => toPrint(snapshot.id, readPrint(snapshot), known)) };

  return { data, etag: entityTag(data) };
}

/** The print of the work `workId`; a work without one has no print to find. */
export async function getPrint(workId: string): Promise<Tagged<Print>> {
  const [snapshot, known] = await Promise.all([printDocument(workId).get(), readPrintKnownData()]);

  return toSavedPrint(workId, readPrint(snapshot), known);
}

/**
 * Creates the print of the work `workId`; rejects it with 412 once the work has one, such as one an
 * earlier try of the same request created, and with 422 for a work or a paper that does not exist.
 * Any work may have a print: of its original, or of an edition.
 */
export async function createPrint(workId: string, body: PrintBody): Promise<Tagged<Print>> {
  const print = toStoredPrint(body);
  const known = await firestore().runTransaction(async (transaction) => {
    const document = printDocument(workId);
    const [current, work, references] = await Promise.all([
      transaction.get(document),
      transaction.get(workDocument(workId)),
      readPrintKnownData(transaction),
    ]);

    if (current.exists) {
      throw new PreconditionFailedError("The work already has a print");
    }

    if (!work.exists) {
      throw new UnprocessableContentError(`There is no work ${workId}`);
    }

    assertPapersExist(body, references);
    transaction.create(document, print);
    return references;
  });

  return toSavedPrint(workId, print, known);
}

/**
 * Replaces the print of the work `workId` while it is still the one the client read (`ifMatch`). A
 * paper that does not exist is rejected with 422.
 */
export async function replacePrint(
  workId: string,
  body: PrintBody,
  ifMatch: string,
): Promise<Tagged<Print>> {
  const print = toStoredPrint(body);
  const known = await firestore().runTransaction(async (transaction) => {
    const document = printDocument(workId);
    const [current, references] = await Promise.all([
      transaction.get(document).then(readPrint),
      readPrintKnownData(transaction),
    ]);

    assertIfMatch(ifMatch, toPrint(workId, current, references));
    assertPapersExist(body, references);
    transaction.set(document, print);
    return references;
  });

  return toSavedPrint(workId, print, known);
}

/** Deletes the print of the work `workId` while it is still the one the client read. */
export async function deletePrint(workId: string, ifMatch: string): Promise<void> {
  await firestore().runTransaction(async (transaction) => {
    const document = printDocument(workId);
    const [current, references] = await Promise.all([
      transaction.get(document).then(readPrint),
      readPrintKnownData(transaction),
    ]);

    assertIfMatch(ifMatch, toPrint(workId, current, references));
    transaction.delete(document);
  });
}
