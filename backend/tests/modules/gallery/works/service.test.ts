import { beforeEach, describe, expect, it, vi } from "vitest";

/** The `galleryWorks` collection: documents by id. Transactions write to it at once. */
const works = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `galleryPrints` collection: the print of a work by the id of the work. */
const prints = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `gallerySections` collection, which the works refer to. */
const sections = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `galleryCollections` collection, which a work may be in. */
const collections = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `site/…` documents of the lists the works refer to, such as `site/galleryMaterials`. */
const lists = vi.hoisted(() => new Map<string, Record<string, unknown>>());

const storage = vi.hoisted(() => ({
  deleteFolder: vi.fn(),
  downloadUrl: ({ path, token }: { path: string; token: string }) =>
    `https://storage.test/${path}?token=${token}`,
}));

const uploads = vi.hoisted(() => ({
  publishUpload: vi.fn(),
}));

/** The translations of each work by its resource; none by default. */
const translations = vi.hoisted(() => new Map<string, Record<string, unknown>>());

vi.mock("#shared/i18n/translated-text", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readEachTranslations: async (resources: string[]) =>
    resources.map((resource) => translations.get(resource) ?? {}),
  readTranslations: async (resource: string) => translations.get(resource) ?? {},
}));
vi.mock("#shared/i18n/translation-requests", () => ({
  deleteTranslations: vi.fn(),
  requestTranslations: vi.fn(),
  saveSources: vi.fn(),
}));
vi.mock("#shared/firebase/firestore", () => {
  function snapshot(collection: Map<string, Record<string, unknown>>, id: string) {
    const data = collection.get(id);

    return { data: () => data, exists: data !== undefined, id };
  }

  function collectionNamed(name: string) {
    const collection =
      name === "gallerySections"
        ? sections
        : name === "galleryCollections"
          ? collections
          : name === "galleryPrints"
            ? prints
            : works;

    function allDocs() {
      return { docs: [...collection.keys()].map((id) => snapshot(collection, id)) };
    }

    function matching(field: string, value: unknown) {
      return {
        docs: [...collection.entries()]
          .filter(([, data]) => data[field] === value)
          .map(([id]) => ({
            ...snapshot(collection, id),
            get: (key: string) => collection.get(id)?.[key],
          })),
      };
    }

    return {
      doc: (id: string) => ({ get: async () => snapshot(collection, id), id, store: collection }),
      get: async () => allDocs(),
      select: () => ({
        get: async () => ({
          docs: allDocs().docs.map((doc) => ({ ...doc, get: (key: string) => doc.data()?.[key] })),
        }),
      }),
      where: (field: string, _operator: "==", value: unknown) => ({
        limit: (count: number) => ({
          get: async () => ({ docs: matching(field, value).docs.slice(0, count) }),
        }),
        count: () => ({
          get: async () => ({
            data: () => ({
              count: [...collection.values()].filter((data) => data[field] === value).length,
            }),
          }),
        }),
      }),
    };
  }

  /** A document of a collection, which a transaction writes to. */
  type Ref = { id: string; store: Map<string, Record<string, unknown>> };

  const transaction = {
    create: (ref: Ref, data: Record<string, unknown>) => ref.store.set(ref.id, data),
    delete: (ref: Ref) => ref.store.delete(ref.id),
    get: (target: { get: () => unknown }) => target.get(),
    set: (ref: Ref, data: Record<string, unknown>) => ref.store.set(ref.id, data),
  };

  function siteDocument(path: string) {
    return {
      get: async () => ({ data: () => lists.get(path), exists: lists.has(path) }),
    };
  }

  return {
    firestore: () => ({
      collection: collectionNamed,
      doc: siteDocument,
      runTransaction: (update: (current: typeof transaction) => unknown) => update(transaction),
    }),
  };
});
vi.mock("#shared/firebase/storage", () => storage);
vi.mock("#shared/images/uploads", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...uploads,
}));
vi.mock("firebase-functions/logger", () => ({ warn: vi.fn() }));

import { Timestamp } from "firebase-admin/firestore";

import { maxCollectionWorks } from "#modules/gallery/collections/schema";
import type { WorkBody } from "#modules/gallery/works/schema";
import {
  createWork,
  deleteWork,
  getWork,
  getWorkBySlug,
  getWorkUsage,
  listWorks,
  replaceWork,
} from "#modules/gallery/works/service";
import {
  ConflictError,
  NotFoundError,
  PreconditionFailedError,
  UnprocessableContentError,
} from "#shared/http/errors";
import { entityTag } from "#shared/http/etag";

const noFilters = {
  color: [],
  format: [],
  material: [],
  orientation: [],
  palette: [],
  saleStatus: [],
  section: [],
  size: [],
};
/** One page that holds every work of a test, in their own order. */
const everyWork = { filters: noFilters, page: 1, perPage: 100, sort: undefined };

const elephantId = "11111111-1111-4111-8111-111111111111";
const tigerId = "22222222-2222-4222-8222-222222222222";
const uploadId = "44444444-4444-4444-8444-444444444444";
const processUploadId = "77777777-7777-4777-8777-777777777777";
const newId = "55555555-5555-4555-8555-555555555555";
const processPhotoId = "66666666-6666-4666-8666-666666666666";
const animalsId = "88888888-8888-4888-8888-888888888888";
const birdsId = "99999999-9999-4999-8999-999999999999";
const deletedSectionId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const oilId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const canvasId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const deletedMaterialId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const cottonId = "c0770000-0000-4000-8000-000000000001";
const riceId = "c0770000-0000-4000-8000-000000000002";
const deletedPaperId = "c0770000-0000-4000-8000-000000000003";
const blackId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const whiteId = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const deletedColorId = "12121212-1212-4212-8212-121212121212";
const pastelId = "13131313-1313-4313-8313-131313131313";
const brightId = "14141414-1414-4414-8414-141414141414";
const deletedPaletteId = "15151515-1515-4515-8515-151515151515";
const animalsCollectionId = "16161616-1616-4616-8616-161616161616";
const deletedCollectionId = "17171717-1717-4717-8717-171717171717";

function storedPhoto(workId: string) {
  const folder = `galleryWorks/${workId}/photo/old-version`;

  return {
    alt: "Старое фото",
    fileName: "old.png",
    fileSize: 100,
    height: 320,
    originalPath: `${folder}/original.png`,
    placeholder: "data:image/webp;base64,UklGRg==",
    sources: {
      avif: [{ path: `${folder}/640.avif`, token: "token", width: 640 }],
      webp: [{ path: `${folder}/640.webp`, token: "token", width: 640 }],
    },
    version: "old-version",
    width: 640,
  };
}

function storedProcessPhoto(workId: string) {
  const folder = `galleryWorks/${workId}/process/${processPhotoId}/old-version`;

  return {
    alt: "Набросок",
    fileName: "sketch.png",
    fileSize: 100,
    height: 320,
    id: processPhotoId,
    originalPath: `${folder}/original.png`,
    placeholder: "data:image/webp;base64,UklGRg==",
    sources: {
      avif: [{ path: `${folder}/640.avif`, token: "token", width: 640 }],
      webp: [{ path: `${folder}/640.webp`, token: "token", width: 640 }],
    },
    version: "old-version",
    width: 640,
  };
}

const smallId = "51515151-5151-4515-8515-515151515151";
const largeId = "52525252-5252-4525-8525-525252525252";

/** The size of a print in centimetres. */
const printSize = { width: 30, height: 40 };

/** A print on each of `paperIds` in one size, of which some are left. */
function storedPrint(...paperIds: string[]) {
  const price = { amount: 40, currency: "USD", discountPercent: null };

  return {
    published: true,
    papers: paperIds.map((paperId) => ({
      paperId,
      sizes: [{ id: smallId, size: printSize, quantity: 1, price }],
    })),
  };
}

/** When the seeded works were made and last saved. */
const seededAt = Timestamp.fromDate(new Date("2026-01-15T10:00:00.000Z"));

function storedWork(id: string, title: string, year: number, month: number, createdAt = seededAt) {
  return {
    createdAt,
    description: "",
    month,
    photo: storedPhoto(id),
    processDescription: "",
    processPhotos: [storedProcessPhoto(id)],
    sectionIds: [animalsId, deletedSectionId],
    materialIds: [oilId, deletedMaterialId],
    colorIds: [blackId, deletedColorId],
    paletteIds: [pastelId, deletedPaletteId],
    published: true,
    country: null,
    city: "",
    format: "single",
    edition: null,
    original: { status: "available", price: null },
    collectionId: null,
    size: { width: 50, height: 70 },
    slug: id === elephantId ? "slon" : `work-${id}`,
    title,
    updatedAt: createdAt,
    year,
  };
}

/** The image publishUpload makes from an upload, in a new version under `folder`. */
function publishedImage(folder: string) {
  return {
    fileName: "new.png",
    fileSize: 200,
    height: 480,
    originalPath: `${folder}/new-version/original.png`,
    placeholder: "data:image/webp;base64,UklGRg==",
    sources: {
      avif: [{ path: `${folder}/new-version/960.avif`, token: "new-token", width: 960 }],
      webp: [{ path: `${folder}/new-version/960.webp`, token: "new-token", width: 960 }],
    },
    version: "new-version",
    width: 960,
  };
}

const body: WorkBody = {
  description: "Масло, холст.",
  photo: { alt: "Новое фото", uploadId },
  processDescription: "Сначала набросок.",
  processPhotos: [],
  sectionIds: [birdsId],
  materialIds: [canvasId],
  colorIds: [whiteId],
  paletteIds: [brightId],
  collectionId: null,
  format: "single",
  edition: null,
  original: { status: "available", price: null },
  size: { width: 21.6, height: 27.9 },
  published: true,
  title: "Жираф",
  year: 2025,
  month: 4,
  country: null,
  city: "",
};

/** The If-Match of a client that read the work. */
async function readTag(id: string): Promise<string> {
  return (await getWork(id, "admin")).etag;
}

beforeEach(() => {
  vi.clearAllMocks();
  translations.clear();
  works.clear();
  prints.clear();
  sections.clear();
  sections.set(animalsId, { subsections: [{ id: birdsId, title: "Птицы" }], title: "Животные" });
  collections.clear();
  collections.set(animalsCollectionId, { title: "Звери" });
  lists.clear();
  lists.set("site/galleryMaterials", {
    materials: [
      { id: canvasId, title: "Холст" },
      { id: oilId, title: "Масло" },
    ],
  });
  lists.set("site/galleryPapers", {
    papers: [
      { id: cottonId, title: "Хлопковая бумага" },
      { id: riceId, title: "Рисовая бумага" },
    ],
  });
  lists.set("site/galleryPalettes", {
    palettes: [
      { id: pastelId, title: "Пастельная" },
      { id: brightId, title: "Яркая" },
    ],
  });
  lists.set("site/galleryColors", {
    colors: [
      { hex: "#ffffff", id: whiteId, title: "Белый" },
      { hex: "#1a1a1a", id: blackId, title: "Чёрный" },
    ],
  });
  works.set(elephantId, storedWork(elephantId, "Слон", 2023, 5));
  works.set(tigerId, storedWork(tigerId, "Тигр", 2024, 2));
  storage.deleteFolder.mockResolvedValue(undefined);
  uploads.publishUpload.mockImplementation(async (_uploadId: string, folder: string) =>
    publishedImage(folder),
  );
});

describe("listWorks", () => {
  it("gives one page of the works that pass the filters, with how many there are", async () => {
    const { data } = await listWorks("admin", { ...everyWork, page: 2, perPage: 1 });

    expect(data.works.map((work) => work.title)).toEqual(["Слон"]);
    expect(data.total).toBe(2);
    expect(data.facets.format).toEqual([{ count: 2, value: "single" }]);
  });

  it("lists the latest year first, with download URLs", async () => {
    const { works: data } = (await listWorks("admin", everyWork)).data;

    expect(data.map((work) => work.title)).toEqual(["Тигр", "Слон"]);
    expect(data[0]?.photo.sources.avif[0]?.url).toBe(
      `https://storage.test/galleryWorks/${tigerId}/photo/old-version/640.avif?token=token`,
    );
  });

  it("lists each work without its description and process photos, which only a work alone has", async () => {
    const { works: data } = (await listWorks("admin", everyWork)).data;

    expect(data[0]).not.toHaveProperty("description");
    expect(data[0]).not.toHaveProperty("processPhotos");
    expect(data[0]).not.toHaveProperty("processDescription");
    expect((await getWork(tigerId, "admin")).data.processPhotos).toHaveLength(1);
  });

  it("lists the works of one year by month, the latest first", async () => {
    works.set(newId, storedWork(newId, "Жираф", 2024, 7));

    const { works: data } = (await listWorks("admin", everyWork)).data;

    expect(data.map((work) => work.title)).toEqual(["Жираф", "Тигр", "Слон"]);
  });

  it("lists the works of one month by creation, the latest first", async () => {
    works.set(
      newId,
      storedWork(newId, "Жираф", 2024, 2, Timestamp.fromMillis(seededAt.toMillis() + 1)),
    );

    const { works: data } = (await listWorks("admin", everyWork)).data;

    expect(data.map((work) => work.title)).toEqual(["Жираф", "Тигр", "Слон"]);
  });
});

describe("getWorkUsage", () => {
  const unused = { count: 0, onlyCount: 0 };

  it("counts the works of every item of each list, leaving out the ids deleted since", async () => {
    const both = { count: 2, onlyCount: 2 };

    expect((await getWorkUsage()).data).toEqual({
      sections: { [animalsId]: both, [birdsId]: unused },
      materials: { [canvasId]: unused, [oilId]: both },
      colors: { [whiteId]: unused, [blackId]: both },
      palettes: { [pastelId]: both, [brightId]: unused },
      papers: { [cottonId]: unused, [riceId]: unused },
    });
  });

  it("counts a work of a subsection for its section too", async () => {
    works.set(newId, { ...storedWork(newId, "Сова", 2024, 1), sectionIds: [birdsId] });

    const { sections: usage } = (await getWorkUsage()).data;

    expect(usage[animalsId]).toEqual({ count: 3, onlyCount: 3 });
    expect(usage[birdsId]).toEqual({ count: 1, onlyCount: 1 });
  });

  it("counts the papers of the prints, not as materials", async () => {
    works.set(newId, storedWork(newId, "Сова", 2024, 1));
    prints.set(newId, storedPrint(cottonId, riceId));
    prints.set(tigerId, storedPrint(cottonId));

    const { materials, papers } = (await getWorkUsage()).data;

    // Without the cotton the print of «Тигр» would be on no paper.
    expect(papers[cottonId]).toEqual({ count: 2, onlyCount: 1 });
    expect(papers[riceId]).toEqual({ count: 1, onlyCount: 0 });
    expect(materials).not.toHaveProperty(cottonId);
  });

  it("counts the hidden works too", async () => {
    works.set(elephantId, { ...storedWork(elephantId, "Слон", 2023, 5), published: false });

    expect((await getWorkUsage()).data.materials[oilId]).toEqual({ count: 2, onlyCount: 2 });
  });
});

describe("a hidden work", () => {
  beforeEach(() => {
    works.set(elephantId, { ...storedWork(elephantId, "Слон", 2023, 5), published: false });
  });

  it("is listed to the admin and not to a visitor", async () => {
    expect((await listWorks("admin", everyWork)).data.works.map((work) => work.title)).toEqual([
      "Тигр",
      "Слон",
    ]);
    expect((await listWorks("visitor", everyWork)).data.works.map((work) => work.title)).toEqual([
      "Тигр",
    ]);
  });

  it("is returned to the admin and not found for a visitor", async () => {
    expect((await getWork(elephantId, "admin")).data.published).toBe(false);
    await expect(getWork(elephantId, "visitor")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("does not change the tag of the list a visitor reads", async () => {
    const before = (await listWorks("visitor", everyWork)).etag;

    works.set(elephantId, { ...storedWork(elephantId, "Слоник", 2023, 5), published: false });

    expect((await listWorks("visitor", everyWork)).etag).toBe(before);
  });
});

describe("the price of what a visitor cannot buy", () => {
  const price = { amount: 500, currency: "USD", discountPercent: null } as const;

  function withStatus(status: "available" | "reserved" | "sold") {
    works.set(elephantId, {
      ...storedWork(elephantId, "Слон", 2023, 5),
      original: { status, price },
    });
  }

  it.each(["reserved", "sold"] as const)(
    "is kept from a visitor for a %s original, in the list, by id and by slug",
    async (status) => {
      withStatus(status);
      const listed = (await listWorks("visitor", everyWork)).data.works.find(
        ({ id }) => id === elephantId,
      );

      expect(listed?.original?.price).toBeNull();
      expect((await getWork(elephantId, "visitor")).data.original?.price).toBeNull();
      expect((await getWorkBySlug("slon", "visitor", "de")).data.original?.price).toBeNull();
    },
  );

  it("is kept from a visitor for an edition sold out, and shown while copies are left", async () => {
    const work = storedWork(elephantId, "Слон", 2023, 5);
    const edition = { copies: 30, quantity: 0, price };

    works.set(elephantId, { ...work, original: null, edition });
    expect((await getWork(elephantId, "visitor")).data.edition).toEqual({
      copies: 30,
      quantity: 0,
      price: null,
    });

    works.set(elephantId, { ...work, original: null, edition: { ...edition, quantity: 3 } });
    expect((await getWork(elephantId, "visitor")).data.edition?.price).toMatchObject({
      amount: 500,
    });
  });

  it("is kept from a visitor for a size of the print sold out, and shown while some are left", async () => {
    works.set(elephantId, { ...storedWork(elephantId, "Слон", 2023, 5), original: null });
    prints.set(elephantId, {
      published: true,
      papers: [
        {
          paperId: cottonId,
          sizes: [
            { id: smallId, size: printSize, quantity: 0, price },
            { id: largeId, size: printSize, quantity: 2, price },
          ],
        },
      ],
    });

    const sizes = (await getWork(elephantId, "visitor")).data.print?.papers[0]?.sizes;

    expect(sizes?.map(({ price: shown }) => shown?.amount ?? null)).toEqual([null, 500]);
  });

  it("keeps a hidden print from a visitor, and sells nothing of it, while the admin sees it", async () => {
    works.set(elephantId, { ...storedWork(elephantId, "Слон", 2023, 5), original: null });
    prints.set(elephantId, {
      published: false,
      papers: [
        { paperId: cottonId, sizes: [{ id: smallId, size: printSize, quantity: 2, price }] },
      ],
    });

    const shown = (await getWork(elephantId, "visitor")).data;
    const admin = (await getWork(elephantId, "admin")).data;

    expect(shown).toMatchObject({ print: null, saleStatus: "notForSale" });
    expect(admin).toMatchObject({ print: { published: false }, saleStatus: "notForSale" });
  });

  it("does not show through the place a visitor's list sorted by price gives the work", async () => {
    withStatus("sold");
    works.set(tigerId, {
      ...storedWork(tigerId, "Тигр", 2024, 2),
      original: {
        status: "available",
        price: { amount: 900, currency: "USD", discountPercent: null },
      },
    });
    const byPrice = { ...everyWork, sort: "-price" as const };

    // Sorted by its hidden 500 the elephant would come after the tiger either way; as a work
    // without a price it comes last in both directions.
    for (const sort of ["price", "-price"] as const) {
      const { works: listed } = (await listWorks("visitor", { ...byPrice, sort })).data;

      expect(listed.map(({ id }) => id)).toEqual([tigerId, elephantId]);
    }
  });

  it("is shown to the admin whatever the status", async () => {
    withStatus("sold");
    const listed = (await listWorks("admin", everyWork)).data.works.find(
      ({ id }) => id === elephantId,
    );

    expect(listed?.original?.price).toMatchObject({ amount: 500 });
    expect((await getWork(elephantId, "admin")).data.original?.price).toMatchObject({
      amount: 500,
    });
  });

  it("is shown to a visitor for a work on sale", async () => {
    withStatus("available");

    expect((await getWork(elephantId, "visitor")).data.original?.price).toMatchObject({
      amount: 500,
    });
  });
});

describe("the sections of a work", () => {
  it("leaves out a section deleted since the work was saved", async () => {
    const { data } = await getWork(elephantId, "admin");

    expect(data.sectionIds).toEqual([animalsId]);
    expect((await listWorks("admin", everyWork)).data.works[0]?.sectionIds).toEqual([animalsId]);
  });

  it("saves the sections and subsections named by id", async () => {
    const { data } = await replaceWork(
      elephantId,
      {
        ...body,
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
        sectionIds: [animalsId, birdsId],
      },
      await readTag(elephantId),
    );

    expect(data.sectionIds).toEqual([animalsId, birdsId]);
  });

  it("returns 422 for a section that does not exist, and removes the copies", async () => {
    await expect(
      createWork(newId, { ...body, sectionIds: [deletedSectionId] }),
    ).rejects.toBeInstanceOf(UnprocessableContentError);
    await expect(
      replaceWork(
        elephantId,
        { ...body, sectionIds: [deletedSectionId] },
        await readTag(elephantId),
      ),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });
});

describe("the materials of a work", () => {
  it("leaves out a material deleted since the work was saved", async () => {
    const { data } = await getWork(elephantId, "admin");

    expect(data.materialIds).toEqual([oilId]);
    expect((await listWorks("admin", everyWork)).data.works[0]?.materialIds).toEqual([oilId]);
  });

  it("saves the materials named by id", async () => {
    const { data } = await replaceWork(
      elephantId,
      {
        ...body,
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
        materialIds: [oilId, canvasId],
      },
      await readTag(elephantId),
    );

    expect(data.materialIds).toEqual([oilId, canvasId]);
  });

  it("returns 422 for a material that does not exist, and removes the copies", async () => {
    await expect(
      createWork(newId, { ...body, materialIds: [deletedMaterialId] }),
    ).rejects.toBeInstanceOf(UnprocessableContentError);
    await expect(
      replaceWork(
        elephantId,
        { ...body, materialIds: [deletedMaterialId] },
        await readTag(elephantId),
      ),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });

  it("knows no material before the materials are first saved", async () => {
    lists.delete("site/galleryMaterials");

    expect((await getWork(elephantId, "admin")).data.materialIds).toEqual([]);
    await expect(createWork(newId, body)).rejects.toBeInstanceOf(UnprocessableContentError);
  });
});

describe("the colors of a work", () => {
  it("leaves out a color deleted since the work was saved", async () => {
    const { data } = await getWork(elephantId, "admin");

    expect(data.colorIds).toEqual([blackId]);
    expect((await listWorks("admin", everyWork)).data.works[0]?.colorIds).toEqual([blackId]);
  });

  it("saves the colors named by id", async () => {
    const { data } = await replaceWork(
      elephantId,
      {
        ...body,
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
        colorIds: [blackId, whiteId],
      },
      await readTag(elephantId),
    );

    expect(data.colorIds).toEqual([blackId, whiteId]);
  });

  it("returns 422 for a color that does not exist, and removes the copies", async () => {
    await expect(createWork(newId, { ...body, colorIds: [deletedColorId] })).rejects.toBeInstanceOf(
      UnprocessableContentError,
    );
    await expect(
      replaceWork(elephantId, { ...body, colorIds: [deletedColorId] }, await readTag(elephantId)),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });
});

describe("the palettes of a work", () => {
  it("leaves out a palette deleted since the work was saved", async () => {
    const { data } = await getWork(elephantId, "admin");

    expect(data.paletteIds).toEqual([pastelId]);
    expect((await listWorks("admin", everyWork)).data.works[0]?.paletteIds).toEqual([pastelId]);
  });

  it("saves the palettes named by id", async () => {
    const { data } = await replaceWork(
      elephantId,
      {
        ...body,
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
        paletteIds: [pastelId, brightId],
      },
      await readTag(elephantId),
    );

    expect(data.paletteIds).toEqual([pastelId, brightId]);
  });

  it("returns 422 for a palette that does not exist, and removes the copies", async () => {
    await expect(
      createWork(newId, { ...body, paletteIds: [deletedPaletteId] }),
    ).rejects.toBeInstanceOf(UnprocessableContentError);
    await expect(
      replaceWork(
        elephantId,
        { ...body, paletteIds: [deletedPaletteId] },
        await readTag(elephantId),
      ),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });
});

describe("the collection of a work", () => {
  it("returns null for a work on its own", async () => {
    expect((await getWork(elephantId, "admin")).data.collectionId).toBeNull();
  });

  it("saves the collection named by id", async () => {
    const created = await createWork(newId, { ...body, collectionId: animalsCollectionId });
    const replaced = await replaceWork(
      elephantId,
      {
        ...body,
        collectionId: animalsCollectionId,
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
      },
      await readTag(elephantId),
    );

    expect(created.data.collectionId).toBe(animalsCollectionId);
    expect(replaced.data.collectionId).toBe(animalsCollectionId);
  });

  it("makes a form opened before the work moved outdated", async () => {
    const etag = await readTag(elephantId);
    works.set(elephantId, { ...works.get(elephantId), collectionId: animalsCollectionId });

    await expect(replaceWork(elephantId, body, etag)).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
  });

  it("returns 422 for a collection that does not exist, and removes the copies", async () => {
    await expect(
      createWork(newId, { ...body, collectionId: deletedCollectionId }),
    ).rejects.toBeInstanceOf(UnprocessableContentError);
    await expect(
      replaceWork(
        elephantId,
        { ...body, collectionId: deletedCollectionId },
        await readTag(elephantId),
      ),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });

  describe("in a full collection", () => {
    beforeEach(() => {
      for (let index = 0; index < maxCollectionWorks; index++) {
        works.set(`member-${String(index)}`, { collectionId: animalsCollectionId });
      }
    });

    it("returns 409 for a work moved into it, and removes the copies", async () => {
      await expect(
        createWork(newId, { ...body, collectionId: animalsCollectionId }),
      ).rejects.toBeInstanceOf(ConflictError);
      await expect(
        replaceWork(
          elephantId,
          { ...body, collectionId: animalsCollectionId },
          await readTag(elephantId),
        ),
      ).rejects.toBeInstanceOf(ConflictError);

      expect(works.has(newId)).toBe(false);
      expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
    });

    it("still saves a work already in it", async () => {
      works.set(elephantId, { ...works.get(elephantId), collectionId: animalsCollectionId });
      works.delete("member-0");

      await expect(
        replaceWork(
          elephantId,
          {
            ...body,
            collectionId: animalsCollectionId,
            processPhotos: [{ alt: "Набросок", id: processPhotoId }],
          },
          await readTag(elephantId),
        ),
      ).resolves.toMatchObject({ data: { collectionId: animalsCollectionId } });
    });
  });
});

describe("the edition of a work", () => {
  it("saves the copies printed and those left, and the work is on sale while some are", async () => {
    const price = { amount: 120, currency: "USD", discountPercent: null } as const;
    const edition = { copies: 30, quantity: 12, price };
    const { data } = await createWork(newId, { ...body, original: null, edition });

    expect(data).toMatchObject({
      edition: { copies: 30, quantity: 12, price: { amount: 120, finalAmount: 120 } },
      saleStatus: "available",
    });
    expect(works.get(newId)).toMatchObject({ edition });
  });

  it("is sold once no copy is left", async () => {
    const price = { amount: 120, currency: "USD", discountPercent: null } as const;
    const edition = { copies: 30, quantity: 0, price };
    const { data } = await createWork(newId, { ...body, original: null, edition });

    expect(data.saleStatus).toBe("sold");
  });
});

describe("the place of a work", () => {
  it("saves the country and the city", async () => {
    const { data } = await createWork(newId, { ...body, city: "Варшава", country: "PL" });

    expect(data).toMatchObject({ city: "Варшава", country: "PL" });
    expect(works.get(newId)).toMatchObject({ city: "Варшава", country: "PL" });
  });
});

describe("whether the site shows a work", () => {
  it("saves a hidden work, and lists it for the admin", async () => {
    const { data } = await createWork(newId, { ...body, published: false });

    expect(data.published).toBe(false);
    expect(works.get(newId)?.published).toBe(false);
    expect((await listWorks("admin", everyWork)).data.works.map((work) => work.id)).toContain(
      newId,
    );
  });
});

describe("the sale of a work", () => {
  const price = { amount: 500, currency: "USD", discountPercent: null } as const;

  it("shows the print of the work, with the sizes in inches too", async () => {
    prints.set(elephantId, storedPrint(cottonId));

    const { data } = await getWork(elephantId, "admin");

    expect(data.print?.papers[0]?.sizes[0]).toMatchObject({
      id: smallId,
      size: printSize,
      sizeInches: { width: 11.81, height: 15.75 },
    });
    expect((await listWorks("admin", everyWork)).data.works.map(({ print }) => print)).toEqual([
      null,
      data.print,
    ]);
  });

  it("computes the sale status from the original, the edition and the print, without storing it", async () => {
    works.set(elephantId, {
      ...storedWork(elephantId, "Слон", 2023, 5),
      original: { status: "sold", price },
    });
    prints.set(elephantId, storedPrint(cottonId));

    expect((await getWork(elephantId, "admin")).data.saleStatus).toBe("available");
    expect(works.get(elephantId)).not.toHaveProperty("saleStatus");
  });

  it("shows no print on papers all deleted since, which then sells nothing", async () => {
    works.set(elephantId, { ...storedWork(elephantId, "Слон", 2023, 5), original: null });
    prints.set(elephantId, storedPrint(deletedPaperId));

    const { data } = await getWork(elephantId, "admin");

    expect(data.print).toBeNull();
    expect(data.saleStatus).toBe("notForSale");
  });

  it("changes the tag of the work when its print changes, so a change made before is refused", async () => {
    const etag = await readTag(elephantId);

    prints.set(elephantId, storedPrint(cottonId));

    await expect(replaceWork(elephantId, body, etag)).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
  });
});

describe("the price of a work", () => {
  it("saves the price without the amount after the discount, which it computes", async () => {
    const price = { amount: 500, currency: "USD", discountPercent: 10 } as const;
    const { data } = await createWork(newId, { ...body, original: { status: "available", price } });

    expect(data.original?.price).toEqual({ ...price, finalAmount: 450, prices: {} });
    expect(works.get(newId)?.original).toEqual({ status: "available", price });
  });

  it("returns the price in the other currencies, computed and not stored", async () => {
    lists.set("site/currencies", { rates: { EUR: 0.8899, PLN: 3.9097 } });
    const price = { amount: 1500, currency: "USD", discountPercent: 20 } as const;
    const { data } = await createWork(newId, { ...body, original: { status: "available", price } });

    expect(data.original?.price?.prices).toEqual({
      EUR: { amount: 1400, finalAmount: 1120 },
      PLN: { amount: 6000, finalAmount: 4800 },
    });
    expect(works.get(newId)?.original).toEqual({ status: "available", price });
  });

  it("changes the tag of a work when a rate changes, so a change made before is refused", async () => {
    works.set(elephantId, {
      ...storedWork(elephantId, "Слон", 2024, 3),
      original: {
        status: "available",
        price: { amount: 500, currency: "USD", discountPercent: null },
      },
    });
    lists.set("site/currencies", { rates: { EUR: 0.9 } });
    const { etag } = await getWork(elephantId, "admin");

    lists.set("site/currencies", { rates: { EUR: 1.5 } });

    await expect(getWork(elephantId, "admin")).resolves.not.toMatchObject({ etag });
    await expect(replaceWork(elephantId, body, etag)).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
  });

  it("gives the full amount as the final one when there is no discount", async () => {
    const price = { amount: 500, currency: "USD", discountPercent: null } as const;
    const { data } = await createWork(newId, { ...body, original: { status: "available", price } });

    expect(data.original?.price?.finalAmount).toBe(500);
  });

  it("rounds the amount after the discount to a whole dollar", async () => {
    const { data } = await createWork(newId, {
      ...body,
      original: {
        status: "available",
        price: { amount: 999, currency: "USD", discountPercent: 15 },
      },
    });

    // 999 × 0.85 = 849.15
    expect(data.original?.price?.finalAmount).toBe(849);
  });

  it("changes the entity tag when only the price changes", async () => {
    const withoutPrice = { ...body, photo: { alt: "Слон" } };
    const { etag } = await replaceWork(elephantId, withoutPrice, await readTag(elephantId));
    const { etag: priced } = await replaceWork(
      elephantId,
      {
        ...withoutPrice,
        original: {
          status: "available",
          price: { amount: 500, currency: "USD", discountPercent: null },
        },
      },
      etag,
    );

    expect(priced).not.toBe(etag);
  });
});

describe("the entity tag of a work", () => {
  it("is the tag of what is returned, which a later read gives again", async () => {
    const { data, etag } = await getWork(elephantId, "admin");

    expect(etag).toBe(entityTag(data));
    await expect(readTag(elephantId)).resolves.toBe(etag);
  });

  it("changes when a material the work refers to is deleted, outdating a form opened before", async () => {
    const before = await readTag(elephantId);

    lists.set("site/galleryMaterials", { materials: [{ id: canvasId, title: "Холст" }] });

    expect((await getWork(elephantId, "admin")).data.materialIds).toEqual([]);
    expect(await readTag(elephantId)).not.toBe(before);
    await expect(
      replaceWork(elephantId, { ...body, photo: { alt: "Слон" } }, before),
    ).rejects.toBeInstanceOf(PreconditionFailedError);
    await expect(deleteWork(elephantId, before)).rejects.toBeInstanceOf(PreconditionFailedError);
  });
});

describe("getWork", () => {
  it("returns the work with its id", async () => {
    const { data } = await getWork(elephantId, "admin");

    expect(data).toMatchObject({ id: elephantId, title: "Слон", year: 2023 });
  });

  it("returns the size in inches as well, rounded to hundredths", async () => {
    works.set(elephantId, {
      ...storedWork(elephantId, "Слон", 2023, 5),
      size: { width: 21.6, height: 27.9 },
    });

    const { data } = await getWork(elephantId, "admin");

    expect(data.size).toEqual({ width: 21.6, height: 27.9 });
    expect(data.sizeInches).toEqual({ width: 8.5, height: 10.98 });
  });

  it("gives back the inches a size was measured in", async () => {
    // 16 × 20 inches and 11.75 × 15.13 inches, saved in centimetres with two decimals.
    works.set(elephantId, {
      ...storedWork(elephantId, "Слон", 2023, 5),
      size: { width: 40.64, height: 50.8 },
    });
    works.set(tigerId, {
      ...storedWork(tigerId, "Тигр", 2023, 5),
      size: { width: 29.85, height: 38.43 },
    });

    expect((await getWork(elephantId, "admin")).data.sizeInches).toEqual({ width: 16, height: 20 });
    expect((await getWork(tigerId, "admin")).data.sizeInches).toEqual({
      width: 11.75,
      height: 15.13,
    });
  });

  it("returns 404 for a work that does not exist", async () => {
    await expect(getWork(newId, "admin")).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("the texts of a work in the language of the page", () => {
  const translation = (text: string) => ({ edited: false, source: "", text });

  beforeEach(() => {
    translations.set(`gallery-work-${elephantId}`, {
      de: {
        alt: translation("Altes Foto"),
        description: translation("Öl."),
        processDescription: translation("Erst eine Skizze."),
        [processPhotoId]: translation("Skizze"),
        title: translation("Elefant"),
      },
      en: { title: translation("Elephant") },
    });
  });

  it("lists the titles and alt texts in the language asked, else in English, else as saved", async () => {
    const german = (await listWorks("visitor", everyWork, "de")).data.works.find(
      ({ id }) => id === elephantId,
    );
    const polish = (await listWorks("visitor", everyWork, "pl")).data.works.find(
      ({ id }) => id === elephantId,
    );

    expect(german).toMatchObject({ photo: { alt: "Altes Foto" }, title: "Elefant" });
    expect(polish).toMatchObject({ photo: { alt: "Старое фото" }, title: "Elephant" });
  });

  it("gives one work with its description and process in the language asked", async () => {
    const { data } = await getWorkBySlug("slon", "visitor", "de");

    expect(data).toMatchObject({
      description: "Öl.",
      processDescription: "Erst eine Skizze.",
      title: "Elefant",
    });
    expect(data.processPhotos[0]?.alt).toBe("Skizze");
  });

  it("gives the admin the saved texts with the tag a change sends in If-Match", async () => {
    const { data, etag } = await getWork(elephantId, "admin");

    expect(data.title).toBe("Слон");
    expect(etag).toBe(entityTag(data));
  });
});

describe("getWorkBySlug", () => {
  it("returns the work the slug names", async () => {
    const { data } = await getWorkBySlug("slon", "visitor");

    expect(data.id).toBe(elephantId);
    expect(data.slug).toBe("slon");
  });

  it("returns 404 for a slug no work has", async () => {
    await expect(getWorkBySlug("none", "visitor")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("returns 404 to a visitor for a hidden work, and the work to the admin", async () => {
    works.set(elephantId, { ...works.get(elephantId), published: false });

    await expect(getWorkBySlug("slon", "visitor")).rejects.toBeInstanceOf(NotFoundError);
    expect((await getWorkBySlug("slon", "admin")).data.id).toBe(elephantId);
  });
});

describe("createWork", () => {
  it("creates the work with its photo copied into its own folder", async () => {
    const { data, etag } = await createWork(newId, body);

    expect(uploads.publishUpload).toHaveBeenCalledWith(uploadId, `galleryWorks/${newId}/photo`);
    expect(data).toMatchObject({
      description: body.description,
      processDescription: body.processDescription,
      photo: { alt: "Новое фото", version: "new-version" },
      size: body.size,
      title: "Жираф",
      year: 2025,
    });
    expect(works.get(newId)?.photo).not.toHaveProperty("uploadId");
    expect(etag).toBe(await readTag(newId));
    // The upload stays for a save repeated after a lost response.
    expect(storage.deleteFolder).not.toHaveBeenCalled();
  });

  it("names the work in links by its title in Latin letters, numbered when another has it", async () => {
    expect((await createWork(newId, body)).data.slug).toBe("zhiraf");
    expect((await createWork(processPhotoId, { ...body, title: "Слон" })).data.slug).toBe("slon-2");
  });

  it("dates the new work by the server clock", async () => {
    const { data } = await createWork(newId, body);

    expect(data.createdAt).toBe(data.updatedAt);
    expect(Date.parse(data.createdAt)).toBeGreaterThan(seededAt.toMillis());
  });

  it("copies the process photos into their own folders", async () => {
    const { data } = await createWork(newId, {
      ...body,
      processPhotos: [{ alt: "Набросок", uploadId: processUploadId }],
    });

    expect(data.processPhotos).toEqual([
      expect.objectContaining({ alt: "Набросок", version: "new-version" }),
    ]);
    expect(uploads.publishUpload).toHaveBeenCalledWith(
      processUploadId,
      `galleryWorks/${newId}/process/${String(data.processPhotos[0]?.id)}`,
    );
  });

  it("returns 422 for a process photo id, which no new work has, and removes the copies", async () => {
    await expect(
      createWork(newId, { ...body, processPhotos: [{ alt: "Набросок", id: processPhotoId }] }),
    ).rejects.toBeInstanceOf(UnprocessableContentError);

    expect(works.has(newId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${newId}/photo/new-version`);
  });

  it("returns 422 for a photo without an upload, which no new work has", async () => {
    await expect(createWork(newId, { ...body, photo: { alt: "Фото" } })).rejects.toBeInstanceOf(
      UnprocessableContentError,
    );

    expect(works.has(newId)).toBe(false);
    expect(uploads.publishUpload).not.toHaveBeenCalled();
  });

  it("returns 412 for an id a work already has, such as an earlier try, and removes the copy", async () => {
    const saved = works.get(elephantId);

    await expect(createWork(elephantId, body)).rejects.toBeInstanceOf(PreconditionFailedError);

    expect(works.get(elephantId)).toBe(saved);
    expect(storage.deleteFolder).toHaveBeenCalledWith(
      `galleryWorks/${elephantId}/photo/new-version`,
    );
  });
});

describe("replaceWork", () => {
  it("replaces the fields and keeps the saved photo file when there is no upload", async () => {
    const { data } = await replaceWork(
      elephantId,
      {
        ...body,
        photo: { alt: "Другой alt" },
        processPhotos: [{ alt: "Набросок", id: processPhotoId }],
      },
      await readTag(elephantId),
    );

    expect(uploads.publishUpload).not.toHaveBeenCalled();
    expect(data).toMatchObject({
      photo: { alt: "Другой alt", version: "old-version" },
      title: "Жираф",
      year: 2025,
    });
    expect(storage.deleteFolder).not.toHaveBeenCalled();
  });

  it("replaces the photo file and then removes the old version", async () => {
    const { data } = await replaceWork(elephantId, body, await readTag(elephantId));

    expect(data.photo).toMatchObject({ alt: "Новое фото", version: "new-version" });
    expect(storage.deleteFolder).toHaveBeenCalledWith(
      `galleryWorks/${elephantId}/photo/old-version`,
    );
  });

  it("keeps the process photos named by id and deletes those left out", async () => {
    const kept = await replaceWork(
      elephantId,
      { ...body, processPhotos: [{ alt: "Новый alt", id: processPhotoId }] },
      await readTag(elephantId),
    );

    expect(kept.data.processPhotos).toEqual([
      expect.objectContaining({ alt: "Новый alt", id: processPhotoId, version: "old-version" }),
    ]);
    expect(storage.deleteFolder).not.toHaveBeenCalledWith(
      expect.stringContaining(`/process/${processPhotoId}`),
    );

    await replaceWork(elephantId, body, kept.etag);

    expect(works.get(elephantId)?.processPhotos).toEqual([]);
    expect(storage.deleteFolder).toHaveBeenCalledWith(
      `galleryWorks/${elephantId}/process/${processPhotoId}`,
    );
  });

  it("keeps when the work was created and dates the change", async () => {
    const { data } = await replaceWork(elephantId, body, await readTag(elephantId));

    expect(data.createdAt).toBe(seededAt.toDate().toISOString());
    expect(Date.parse(data.updatedAt)).toBeGreaterThan(seededAt.toMillis());
  });

  it("returns 412 for a work changed since it was read, and removes the copy", async () => {
    const saved = works.get(elephantId);

    await expect(replaceWork(elephantId, body, '"stale"')).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );

    expect(works.get(elephantId)).toBe(saved);
    expect(storage.deleteFolder).toHaveBeenCalledWith(
      `galleryWorks/${elephantId}/photo/new-version`,
    );
  });

  it("returns 404 for a work that does not exist", async () => {
    await expect(replaceWork(newId, body, '"any"')).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("deleteWork", () => {
  it("deletes the work and then its folder", async () => {
    await deleteWork(elephantId, await readTag(elephantId));

    expect(works.has(elephantId)).toBe(false);
    expect(storage.deleteFolder).toHaveBeenCalledWith(`galleryWorks/${elephantId}`);
  });

  it("deletes the print of the work with it", async () => {
    prints.set(elephantId, storedPrint(cottonId));
    prints.set(tigerId, storedPrint(cottonId));

    await deleteWork(elephantId, await readTag(elephantId));

    expect([...prints.keys()]).toEqual([tigerId]);
  });

  it("returns 412 for a work changed since it was read", async () => {
    await expect(deleteWork(elephantId, '"stale"')).rejects.toBeInstanceOf(PreconditionFailedError);

    expect(works.has(elephantId)).toBe(true);
    expect(storage.deleteFolder).not.toHaveBeenCalled();
  });
});
