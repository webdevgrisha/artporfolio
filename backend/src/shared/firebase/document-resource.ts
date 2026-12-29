import type { DocumentData, DocumentReference, DocumentSnapshot } from "firebase-admin/firestore";
import type { ZodType } from "zod";

import { firestore } from "#shared/firebase/firestore";
import { assertIfMatch, entityTag, type Tagged } from "#shared/http/etag";
import { type Language, sourceLanguage } from "#shared/i18n/languages";
import { readTranslations, type TextIn, textsIn } from "#shared/i18n/translated-text";
import { requestTranslations, saveSources } from "#shared/i18n/translation-requests";

/** How the texts of data the site shows in every language are translated. */
interface Translated<TData> {
  /** Where its translations go. */
  resource: string;
  /** Its texts by key, as the translator gets them. */
  texts: (data: TData) => Record<string, string>;
  /** The data with each text of `texts` replaced by `textIn` of its key. */
  translate: (data: TData, textIn: TextIn) => TData;
}

interface DocumentResourceOptions<TData extends object> {
  document: () => DocumentReference;
  /** What the resource is until it is first saved; also fills a field saved data lacks. */
  empty: TData;
  /** The field of the document that holds the data; without it, the data is the document itself. */
  field?: string;
  /**
   * The shape of the saved data. Only the shape: the rules of a body apply when it is saved, so
   * tightening a rule later never makes saved data unreadable.
   */
  schema: ZodType<TData>;
  /** For data the site shows in every language. */
  translated?: Translated<TData>;
}

/** Data the site reads as a whole and the admin replaces as a whole, kept in one document. */
export interface DocumentResource<TData extends object> {
  document: () => DocumentReference;
  /**
   * The data with its texts in `language`, tagged by it. In the source language, which the admin
   * reads, it is the saved data with the tag a change sends in If-Match.
   */
  get(language?: Language): Promise<Tagged<TData>>;
  /** Whether the site reads the data in a language of its own. */
  isTranslated: boolean;
  read(snapshot: DocumentSnapshot): TData;
  /** Replaces the data while it is still what the client read (`ifMatch`). */
  replace(data: TData, ifMatch: string): Promise<Tagged<TData>>;
}

export function documentResource<TData extends object>({
  document,
  empty,
  field,
  schema,
  translated,
}: DocumentResourceOptions<TData>): DocumentResource<TData> {
  function read(snapshot: DocumentSnapshot): TData {
    const saved: unknown = field === undefined ? snapshot.data() : snapshot.get(field);

    return schema.parse({ ...empty, ...(saved as object | undefined) });
  }

  async function get(language: Language = sourceLanguage): Promise<Tagged<TData>> {
    const [snapshot, translations] = await Promise.all([
      document().get(),
      translated ? readTranslations(translated.resource, language) : {},
    ]);
    const saved = read(snapshot);
    const data =
      translated && language !== sourceLanguage
        ? translated.translate(saved, textsIn(translations, language))
        : saved;

    return { data, etag: entityTag(data) };
  }

  async function replace(data: TData, ifMatch: string): Promise<Tagged<TData>> {
    const fields: DocumentData = field === undefined ? data : { [field]: data };

    await firestore().runTransaction(async (transaction) => {
      const reference = document();

      assertIfMatch(ifMatch, read(await transaction.get(reference)));
      // Only these fields are replaced: the document may hold others, such as a photo.
      transaction.set(reference, fields, { mergeFields: Object.keys(fields) });

      if (translated) {
        saveSources(transaction, translated.resource, translated.texts(data));
      }
    });

    if (translated) {
      await requestTranslations(translated.resource);
    }

    return { data, etag: entityTag(data) };
  }

  return { document, get, isTranslated: translated !== undefined, read, replace };
}
