import { beforeEach, describe, expect, it, vi } from "vitest";

/** The saved fields of the document, or none before the first save. */
const saved = vi.hoisted(() => ({ fields: undefined as Record<string, unknown> | undefined }));

/** The translation documents by their resource; none exists by default. */
const translations = vi.hoisted(() => new Map<string, Record<string, unknown>>());

vi.mock("#shared/firebase/firestore", () => ({
  firestore: () => ({
    collection: () => ({
      doc: (resource: string) => ({
        get: async () => {
          const data = translations.get(resource);

          return { data: () => data, exists: data !== undefined };
        },
      }),
    }),
    doc: () => ({ get: async () => ({ data: () => saved.fields }) }),
  }),
}));

import { galleryPapers } from "#modules/gallery/papers/resource";
import { entityTag } from "#shared/http/etag";

const riceId = "11111111-1111-4111-8111-111111111111";
const cottonId = "22222222-2222-4222-8222-222222222222";
const papers = [
  { id: cottonId, title: "Хлопковая бумага" },
  { id: riceId, title: "Рисовая бумага" },
];

beforeEach(() => {
  saved.fields = { papers };
  translations.set("gallery-papers", {
    failed: false,
    sources: {},
    translations: {
      de: { [riceId]: { edited: false, source: "Рисовая бумага", text: "Reispapier" } },
      en: { [cottonId]: { edited: false, source: "Хлопковая бумага", text: "Cotton paper" } },
    },
  });
});

describe("galleryPapers.get", () => {
  it("gives the saved papers in the source language, with the tag a change sends", async () => {
    await expect(galleryPapers.get("ru")).resolves.toEqual({
      data: { papers },
      etag: entityTag({ papers }),
    });
  });

  it("gives each title in the language asked, else in English, else as saved", async () => {
    const { data } = await galleryPapers.get("de");

    expect(data.papers).toEqual([
      { id: cottonId, title: "Cotton paper" },
      { id: riceId, title: "Reispapier" },
    ]);
  });
});
