import type { Collection } from "#modules/gallery/collections/schema";
import type { TextIn } from "#shared/i18n/translated-text";

/** Where the translations of the collection go. */
export function collectionTranslations(id: string): string {
  return `gallery-collection-${id}`;
}

/** The collection with its title, description and the alt text of its cover by `textIn`. */
export function translatedCollection(collection: Collection, textIn: TextIn): Collection {
  return {
    ...collection,
    cover: { ...collection.cover, alt: textIn("alt", collection.cover.alt) },
    description: textIn("description", collection.description),
    title: textIn("title", collection.title),
  };
}
