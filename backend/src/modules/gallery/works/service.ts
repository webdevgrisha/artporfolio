import { Timestamp } from "firebase-admin/firestore";

import type { Reader } from "#modules/auth/schema";
import { readWork, workDocument, worksCollection } from "#modules/gallery/works/document";
import { type WorkListQuery, workListing } from "#modules/gallery/works/listing";
import { worksInOrder } from "#modules/gallery/works/order";
import {
  assertReferencesExist,
  type KnownData,
  readKnownData,
} from "#modules/gallery/works/references";
import { toWork, toWorkSummary } from "#modules/gallery/works/representation";
import type {
  StoredWork,
  Work,
  WorkBody,
  WorksResponse,
  WorkUsage,
} from "#modules/gallery/works/schema";
import {
  translatedSummary,
  translatedWork,
  workTranslations,
} from "#modules/gallery/works/translations";
import { ownGroups, usageByItem, usageByItemInFields } from "#modules/gallery/works/usage";
import { isVisibleTo, shownTo } from "#modules/gallery/works/visibility";
import { firestore } from "#shared/firebase/firestore";
import {
  NotFoundError,
  PreconditionFailedError,
  UnprocessableContentError,
} from "#shared/http/errors";
import { assertIfMatch, entityTag, type Tagged } from "#shared/http/etag";
import { type Language, sourceLanguage } from "#shared/i18n/languages";
import { readEachTranslations, readTranslations, textsIn } from "#shared/i18n/translated-text";
import {
  deleteTranslations,
  requestTranslations,
  saveSources,
} from "#shared/i18n/translation-requests";
import { textsById } from "#shared/i18n/translations";
import { preparePhotoList } from "#shared/images/photo-list";
import { saveWithImages } from "#shared/images/saving";
import { deleteImageFilesOrWarn } from "#shared/images/stored-image";
import { newSlug } from "#shared/text/slug";

/** Every file of the work; deleting the work removes the folder. */
function workFolder(id: string): string {
  return `galleryWorks/${id}`;
}

/** The photo keeps one subfolder per uploaded version. */
function photoFolder(id: string): string {
  return `${workFolder(id)}/photo`;
}

function photoVersionFolder(id: string, version: string): string {
  return `${photoFolder(id)}/${version}`;
}

/** Each process photo keeps its versions in a subfolder of its own. */
function processPhotosFolder(id: string): string {
  return `${workFolder(id)}/process`;
}

/**
 * The texts of a work the site shows in every language: the alt text of a process photo goes by the
 * id of the photo. No form shows those: they are translated and stay as made.
 */
function workTexts({
  city,
  description,
  photo,
  processDescription,
  processPhotos,
  title,
}: StoredWork) {
  return {
    alt: photo.alt,
    city,
    description,
    processDescription,
    title,
    ...textsById(processPhotos, ({ alt }) => alt),
  };
}

/**
 * The work as the API returns it, tagged by that representation: deleting a section, a material, a
 * color or a palette the work refers to, or changing a rate, changes what is returned, and so its
 * tag, without changing the stored work.
 */
function toSavedWork(id: string, work: StoredWork, known: KnownData): Tagged<Work> {
  const data = toWork(id, work, known);

  return { data, etag: entityTag(data) };
}

/**
 * Rejects with 412 a change of the work unless `ifMatch` names the tag of the work as it is
 * returned now.
 */
function assertWorkIfMatch(ifMatch: string, id: string, work: StoredWork, known: KnownData): void {
  assertIfMatch(ifMatch, toWork(id, work, known));
}

/**
 * The work `id` as the API returns it to `reader`, with its texts in `language`, tagged by that
 * representation. In the source language, which the admin reads, the tag is the one a change sends
 * in If-Match.
 */
async function toWorkIn(
  id: string,
  work: StoredWork,
  known: KnownData,
  reader: Reader,
  language: Language,
): Promise<Tagged<Work>> {
  const saved = toWork(id, work, known);
  const translated =
    language === sourceLanguage
      ? saved
      : translatedWork(
          saved,
          textsIn(await readTranslations(workTranslations(id), language), language),
        );
  const data = shownTo(translated, reader);

  return { data, etag: entityTag(data) };
}

/**
 * The page of the works `reader` sees that `query` asks for, each by its summary with its texts in
 * `language`, with how many pass the filters and the values of each filter counted, tagged by what
 * is returned.
 */
export async function listWorks(
  reader: Reader,
  query: WorkListQuery,
  language: Language = sourceLanguage,
): Promise<Tagged<WorksResponse>> {
  const [{ docs }, known] = await Promise.all([worksCollection().get(), readKnownData()]);
  const works = worksInOrder(docs).filter(({ work }) => isVisibleTo(work, reader));
  const translations = await readEachTranslations(
    works.map(({ id }) => workTranslations(id)),
    language,
  );
  // As the reader sees them before they are sorted: a price hidden from a visitor sorts as none.
  const shown = works.map(({ id, work }, index) =>
    shownTo(
      translatedSummary(
        toWorkSummary(id, work, known),
        textsIn(translations[index] ?? {}, language),
      ),
      reader,
    ),
  );
  const data = workListing(shown, known.sections, query);

  // Tagged by what is returned: deleting an item of a list a work refers to, such as a section, or
  // changing a rate, changes the list without changing a work.
  return { data, etag: entityTag(data) };
}

/**
 * How the works, hidden ones too, use each section, material, color and palette, tagged by what is
 * returned. Counted afresh from every work on each request, so it never drifts from the works.
 */
export async function getWorkUsage(): Promise<Tagged<WorkUsage>> {
  const [{ docs }, known] = await Promise.all([worksCollection().get(), readKnownData()]);
  const works = docs.map(readWork);
  const data: WorkUsage = {
    sections: usageByItem(
      works.map((work) => work.sectionIds),
      known.sections,
    ),
    // A material is what a work is made of, or a paper it is printed on.
    materials: usageByItemInFields(
      works.map(({ materialIds, print }) => [
        materialIds,
        print?.papers.map(({ materialId }) => materialId) ?? [],
      ]),
      ownGroups(known.materials),
    ),
    colors: usageByItem(
      works.map((work) => work.colorIds),
      ownGroups(known.colors),
    ),
    palettes: usageByItem(
      works.map((work) => work.paletteIds),
      ownGroups(known.palettes),
    ),
  };

  return { data, etag: entityTag(data) };
}

/**
 * The work `id` with its texts in `language`; a hidden work is not found for a visitor, as if there
 * were none.
 */
export async function getWork(
  id: string,
  reader: Reader,
  language: Language = sourceLanguage,
): Promise<Tagged<Work>> {
  const [snapshot, known] = await Promise.all([workDocument(id).get(), readKnownData()]);
  const work = readWork(snapshot);

  if (!isVisibleTo(work, reader)) {
    throw new NotFoundError("There is no work");
  }

  return toWorkIn(id, work, known, reader, language);
}

/**
 * The work the site names by `slug`, with its texts in `language`; a hidden work is not found for a
 * visitor, as if there were none.
 */
export async function getWorkBySlug(
  slug: string,
  reader: Reader,
  language: Language = sourceLanguage,
): Promise<Tagged<Work>> {
  const [{ docs }, known] = await Promise.all([
    worksCollection().where("slug", "==", slug).limit(1).get(),
    readKnownData(),
  ]);
  const [snapshot] = docs;

  if (snapshot === undefined) {
    throw new NotFoundError("There is no work");
  }

  const work = readWork(snapshot);

  if (!isVisibleTo(work, reader)) {
    throw new NotFoundError("There is no work");
  }

  return toWorkIn(snapshot.id, work, known, reader, language);
}

/**
 * Creates the work `id`, which the client chose; rejects it with 412 once a work has that id, such
 * as one an earlier try of the same request created. A new work has no saved photos, so its photo
 * needs an upload and a process photo cannot name an id, or it is rejected with 422, as it is for a
 * section, a material, a color, a palette or a collection that does not exist.
 */
export async function createWork(id: string, body: WorkBody): Promise<Tagged<Work>> {
  const { alt, uploadId } = body.photo;

  if (uploadId === undefined) {
    throw new UnprocessableContentError("A new work needs an uploaded photo");
  }

  return saveWithImages(async (files) => {
    const image = await files.publish(uploadId, photoFolder(id));
    const draft = await preparePhotoList(files, body.processPhotos, processPhotosFolder(id));
    const [work, known] = await firestore().runTransaction(async (transaction) => {
      if ((await transaction.get(workDocument(id))).exists) {
        throw new PreconditionFailedError("The work already exists");
      }

      const references = await readKnownData(transaction);

      await assertReferencesExist(transaction, body, null, references);

      const saved = await transaction.get(worksCollection().select("slug"));
      const slugs = new Set(saved.docs.map((snapshot) => String(snapshot.get("slug"))));
      const now = Timestamp.now();
      const created: StoredWork = {
        ...body,
        createdAt: now,
        photo: { ...image, alt },
        processPhotos: draft.build([]),
        slug: newSlug(body.title, slugs, "work"),
        updatedAt: now,
      };

      transaction.create(workDocument(id), created);
      saveSources(transaction, workTranslations(id), workTexts(created));
      return [created, references] as const;
    });

    await requestTranslations(workTranslations(id));

    return toSavedWork(id, work, known);
  });
}

/**
 * Replaces the work while it is still the one the client read (`ifMatch`). The process photos are
 * saved as one list: a saved photo left out is deleted, see preparePhotoList. A section, a
 * material, a color, a palette or a collection that does not exist is rejected with 422. Moving
 * the work to another collection changes both collections.
 */
export function replaceWork(id: string, body: WorkBody, ifMatch: string): Promise<Tagged<Work>> {
  const { alt, uploadId } = body.photo;

  return saveWithImages(async (files) => {
    const image =
      uploadId === undefined ? undefined : await files.publish(uploadId, photoFolder(id));
    const draft = await preparePhotoList(files, body.processPhotos, processPhotosFolder(id));
    const [previous, work, known] = await firestore().runTransaction(async (transaction) => {
      const document = workDocument(id);
      const current = readWork(await transaction.get(document));
      const references = await readKnownData(transaction);

      assertWorkIfMatch(ifMatch, id, current, references);
      await assertReferencesExist(transaction, body, current.collectionId, references);

      const next: StoredWork = {
        ...current,
        ...body,
        photo: { ...(image ?? current.photo), alt },
        processPhotos: draft.build(current.processPhotos),
        updatedAt: Timestamp.now(),
      };

      transaction.set(document, next);
      saveSources(transaction, workTranslations(id), workTexts(next));
      return [current, next, references] as const;
    });

    if (image) {
      files.removeAfterSave(photoVersionFolder(id, previous.photo.version));
    }

    draft.removeUnused(previous.processPhotos, work.processPhotos);
    await requestTranslations(workTranslations(id));

    return toSavedWork(id, work, known);
  });
}

/** Deletes the work while it is still the one the client read, and then all its files. */
export async function deleteWork(id: string, ifMatch: string): Promise<void> {
  await firestore().runTransaction(async (transaction) => {
    const document = workDocument(id);
    const current = readWork(await transaction.get(document));

    assertWorkIfMatch(ifMatch, id, current, await readKnownData(transaction));
    transaction.delete(document);
    deleteTranslations(transaction, workTranslations(id));
  });

  await deleteImageFilesOrWarn(workFolder(id));
}
