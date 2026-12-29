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

import { galleryMaterials } from "#modules/gallery/materials/resource";
import { entityTag } from "#shared/http/etag";

const oilId = "11111111-1111-4111-8111-111111111111";
const canvasId = "22222222-2222-4222-8222-222222222222";
const materials = [
  { id: canvasId, title: "Холст" },
  { id: oilId, title: "Масло" },
];

beforeEach(() => {
  saved.fields = { materials };
  translations.set("gallery-materials", {
    failed: false,
    sources: {},
    translations: {
      de: { [oilId]: { edited: false, source: "Масло", text: "Öl" } },
      en: { [canvasId]: { edited: false, source: "Холст", text: "Canvas" } },
    },
  });
});

describe("galleryMaterials.get", () => {
  it("gives the saved materials in the source language, with the tag a change sends", async () => {
    await expect(galleryMaterials.get("ru")).resolves.toEqual({
      data: { materials },
      etag: entityTag({ materials }),
    });
  });

  it("gives each title in the language asked, else in English, else as saved", async () => {
    const { data } = await galleryMaterials.get("de");

    expect(data.materials).toEqual([
      { id: canvasId, title: "Canvas" },
      { id: oilId, title: "Öl" },
    ]);
  });
});
