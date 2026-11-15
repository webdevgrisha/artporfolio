import type { Work, WorkSummary } from "#modules/gallery/works/schema";
import type { TextIn } from "#shared/i18n/translated-text";

/** Where the translations of the work go. */
export function workTranslations(id: string): string {
  return `gallery-work-${id}`;
}

/** The summary of a work with its title, city and the alt text of its photo by `textIn`. */
export function translatedSummary(work: WorkSummary, textIn: TextIn): WorkSummary {
  return {
    ...work,
    city: textIn("city", work.city),
    photo: { ...work.photo, alt: textIn("alt", work.photo.alt) },
    title: textIn("title", work.title),
  };
}

/** The work with its texts by `textIn`: those of its summary, its description and its process. */
export function translatedWork(work: Work, textIn: TextIn): Work {
  return {
    ...work,
    ...translatedSummary(work, textIn),
    description: textIn("description", work.description),
    processDescription: textIn("processDescription", work.processDescription),
    processPhotos: work.processPhotos.map((photo) => ({
      ...photo,
      alt: textIn(photo.id, photo.alt),
    })),
  };
}
