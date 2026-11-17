import { beforeEach, describe, expect, it, vi } from "vitest";

/** The `galleryWorks` collection: documents by id. */
const works = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The rates, `site/currencies`; none until saved. */
const rates = vi.hoisted(() => ({ current: undefined as Record<string, unknown> | undefined }));

/** The translations of each work by its resource; none by default. */
const translations = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The gallery materials, `site/galleryMaterials`: the papers a work may be printed on. */
const materials = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

/** How many times the works were read: one read for the whole cart. */
const reads = vi.hoisted(() => ({ count: 0 }));

vi.mock("#shared/i18n/translated-text", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readEachTranslations: async (resources: string[]) =>
    resources.map((resource) => translations.get(resource) ?? {}),
}));
vi.mock("#shared/firebase/firestore", () => {
  function workSnapshot(id: string) {
    const data = works.get(id);

    return { data: () => data, exists: data !== undefined, id };
  }

  return {
    firestore: () => ({
      collection: () => ({ doc: (id: string) => ({ id }) }),
      doc: (path: string) => ({
        get: async () => {
          const data = path === "site/galleryMaterials" ? materials.current : rates.current;

          return { data: () => data, exists: data !== undefined };
        },
      }),
      getAll: async (...documents: { id: string }[]) => {
        reads.count += 1;
        return documents.map(({ id }) => workSnapshot(id));
      },
    }),
  };
});
vi.mock("#shared/firebase/storage", () => ({
  downloadUrl: ({ path, token }: { path: string; token: string }) =>
    `https://storage.test/${path}?token=${token}`,
}));

import { Timestamp } from "firebase-admin/firestore";

import { priceCart } from "#modules/cart/service";
import { UnprocessableContentError } from "#shared/http/errors";

const elephantId = "11111111-1111-4111-8111-111111111111";
const hiddenId = "22222222-2222-4222-8222-222222222222";
const goneId = "33333333-3333-4333-8333-333333333333";
const cottonId = "44444444-4444-4444-8444-444444444444";
const deletedPaperId = "55555555-5555-4555-8555-555555555555";
const price = { amount: 500, currency: "USD", discountPercent: null };

function storedWork(published: boolean) {
  const folder = "galleryWorks/work/photo/version";

  return {
    city: "",
    collectionId: null,
    colorIds: [],
    country: null,
    createdAt: Timestamp.fromMillis(0),
    description: "",
    format: "single",
    materialIds: [],
    month: 1,
    original: { price, status: "available" },
    paletteIds: [],
    edition: null,
    photo: {
      alt: "Слон на закате",
      fileName: "slon.png",
      fileSize: 100,
      height: 320,
      originalPath: `${folder}/original.png`,
      placeholder: "data:image/webp;base64,UklGRg==",
      sources: {
        avif: [{ path: `${folder}/640.avif`, token: "token", width: 640 }],
        webp: [{ path: `${folder}/640.webp`, token: "token", width: 640 }],
      },
      version: "version",
      width: 640,
    },
    print: {
      size: { height: 40, width: 30 },
      papers: [
        { materialId: cottonId, price: { ...price, amount: 40 }, quantity: 5 },
        { materialId: deletedPaperId, price: { ...price, amount: 30 }, quantity: 5 },
      ],
    },
    processDescription: "",
    processPhotos: [],
    published,
    sectionIds: [],
    size: { height: 70, width: 50 },
    slug: "slon",
    title: "Слон",
    updatedAt: Timestamp.fromMillis(0),
    year: 2025,
  };
}

beforeEach(() => {
  works.clear();
  translations.clear();
  rates.current = { rates: { EUR: 0.9 } };
  materials.current = { materials: [{ id: cottonId, title: "Хлопковая бумага" }] };
  reads.count = 0;
  works.set(elephantId, storedWork(true));
  works.set(hiddenId, storedWork(false));
});

describe("priceCart", () => {
  it("reads every work of the cart at once and prices each line", async () => {
    const quote = await priceCart({
      currency: "EUR",
      lines: [
        { materialId: cottonId, offer: "print", quantity: 2, workId: elephantId },
        { offer: "original", quantity: 1, workId: elephantId },
      ],
    });

    expect(reads.count).toBe(1);
    expect(quote.lines.map(({ status, total }) => [status, total])).toEqual([
      // 40 dollars × 0.9 = 36, up the ladder of prices to 40, as the work page shows it.
      ["ok", 80],
      ["ok", 450],
    ]);
    expect(quote).toMatchObject({ currency: "EUR", total: 530 });
  });

  it("names the work in the language asked, with its photo for the web", async () => {
    translations.set(`gallery-work-${elephantId}`, {
      de: {
        alt: { source: "Слон на закате", text: "Elefant bei Sonnenuntergang" },
        title: { source: "Слон", text: "Elefant" },
      },
    });
    const quote = await priceCart(
      { currency: "USD", lines: [{ offer: "original", quantity: 1, workId: elephantId }] },
      "de",
    );

    expect(quote.lines[0]?.work).toMatchObject({
      photo: {
        alt: "Elefant bei Sonnenuntergang",
        sources: { webp: [{ url: expect.stringContaining("https://storage.test/") }] },
      },
      slug: "slon",
      title: "Elefant",
    });
  });

  it("cannot sell a hidden work or one that is gone, and shows nothing of them", async () => {
    const quote = await priceCart({
      currency: "USD",
      lines: [
        { offer: "original", quantity: 1, workId: hiddenId },
        { offer: "original", quantity: 1, workId: goneId },
      ],
    });

    expect(quote.lines.map(({ status, work }) => [status, work])).toEqual([
      ["unavailable", null],
      ["unavailable", null],
    ]);
    expect(quote.total).toBe(0);
  });

  it("cannot sell prints on a paper whose material was deleted", async () => {
    const quote = await priceCart({
      currency: "USD",
      lines: [{ materialId: deletedPaperId, offer: "print", quantity: 1, workId: elephantId }],
    });

    expect(quote.lines[0]).toMatchObject({ status: "unavailable", total: 0 });
  });

  it("prices an empty cart without reading works", async () => {
    expect(await priceCart({ currency: "USD", lines: [] })).toEqual({
      currency: "USD",
      lines: [],
      total: 0,
    });
    expect(reads.count).toBe(0);
  });

  it("refuses with 422 a currency without a rate, and takes dollars without any", async () => {
    rates.current = undefined;
    const lines = [{ offer: "original", quantity: 1, workId: elephantId }] as const;

    await expect(priceCart({ currency: "EUR", lines: [...lines] })).rejects.toBeInstanceOf(
      UnprocessableContentError,
    );
    await expect(priceCart({ currency: "USD", lines: [...lines] })).resolves.toMatchObject({
      total: 500,
    });
  });
});
