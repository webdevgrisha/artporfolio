import { beforeEach, describe, expect, it, vi } from "vitest";

/** The `galleryWorks` collection: documents by id. */
const works = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `galleryPrints` collection: the print of a work by the id of the work. */
const prints = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The rates, `site/currencies`; none until saved. */
const rates = vi.hoisted(() => ({ current: undefined as Record<string, unknown> | undefined }));

/** The translations of each work by its resource; none by default. */
const translations = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The gallery papers, `site/galleryPapers`: those a work may be printed on. */
const papers = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

/** How many reads of many documents were made: one for the works, one for their prints. */
const reads = vi.hoisted(() => ({ count: 0 }));

vi.mock("#shared/i18n/translated-text", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readEachTranslations: async (resources: string[]) =>
    resources.map((resource) => translations.get(resource) ?? {}),
}));
vi.mock("#shared/firebase/firestore", () => {
  function snapshot(collection: Map<string, Record<string, unknown>>, id: string) {
    const data = collection.get(id);

    return { data: () => data, exists: data !== undefined, id };
  }

  type Ref = { id: string; store: Map<string, Record<string, unknown>> };

  return {
    firestore: () => ({
      collection: (name: string) => ({
        doc: (id: string): Ref => ({ id, store: name === "galleryPrints" ? prints : works }),
      }),
      doc: (path: string) => ({
        get: async () => {
          const data = path === "site/galleryPapers" ? papers.current : rates.current;

          return { data: () => data, exists: data !== undefined };
        },
      }),
      getAll: async (...documents: Ref[]) => {
        reads.count += 1;
        return documents.map(({ id, store }) => snapshot(store, id));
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
const smallId = "66666666-6666-4666-8666-666666666666";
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
  prints.clear();
  translations.clear();
  rates.current = { rates: { EUR: 0.9 } };
  papers.current = { papers: [{ id: cottonId, title: "Хлопковая бумага" }] };
  reads.count = 0;
  works.set(elephantId, storedWork(true));
  works.set(hiddenId, storedWork(false));
  prints.set(elephantId, {
    published: true,
    papers: [
      { paperId: cottonId, sizes: [printSize(40)] },
      { paperId: deletedPaperId, sizes: [printSize(30)] },
    ],
  });
});

/** The small size of a print, at `amount` dollars with 5 left. */
function printSize(amount: number) {
  return { id: smallId, size: { height: 40, width: 30 }, price: { ...price, amount }, quantity: 5 };
}

describe("priceCart", () => {
  it("reads every work of the cart at once, and their prints, and prices each line", async () => {
    const quote = await priceCart({
      currency: "EUR",
      lines: [
        { paperId: cottonId, sizeId: smallId, offer: "print", quantity: 2, workId: elephantId },
        { offer: "original", quantity: 1, workId: elephantId },
      ],
    });

    expect(reads.count).toBe(2);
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

  it("cannot sell prints on a paper deleted since, nor of a work without a print", async () => {
    const line = {
      paperId: deletedPaperId,
      sizeId: smallId,
      offer: "print",
      quantity: 1,
      workId: elephantId,
    } as const;

    prints.delete(hiddenId);
    works.set(hiddenId, storedWork(true));

    const quote = await priceCart({
      currency: "USD",
      lines: [line, { ...line, paperId: cottonId, workId: hiddenId }],
    });

    expect(quote.lines.map(({ status }) => status)).toEqual(["unavailable", "unavailable"]);
  });

  it("cannot sell prints of a print hidden from the site", async () => {
    prints.set(elephantId, {
      published: false,
      papers: [{ paperId: cottonId, sizes: [printSize(40)] }],
    });

    const quote = await priceCart({
      currency: "USD",
      lines: [
        { paperId: cottonId, sizeId: smallId, offer: "print", quantity: 1, workId: elephantId },
      ],
    });

    expect(quote.lines.map(({ status }) => status)).toEqual(["unavailable"]);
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
