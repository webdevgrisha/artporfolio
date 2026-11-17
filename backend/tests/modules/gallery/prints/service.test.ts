import { beforeEach, describe, expect, it, vi } from "vitest";

/** The `galleryPrints` collection: the print of a work by the id of the work. */
const prints = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `galleryWorks` collection; a print checks only that its work exists. */
const works = vi.hoisted(() => new Map<string, Record<string, unknown>>());

/** The `site/…` documents: the papers and the rates. */
const lists = vi.hoisted(() => new Map<string, Record<string, unknown>>());

vi.mock("#shared/firebase/firestore", () => {
  type Store = Map<string, Record<string, unknown>>;
  type Ref = { id: string; store: Store; get: () => Promise<unknown> };

  function snapshot(store: Store, id: string) {
    const data = store.get(id);

    return { data: () => data, exists: data !== undefined, id };
  }

  function collectionNamed(name: string) {
    const store = name === "galleryPrints" ? prints : works;

    return {
      doc: (id: string): Ref => ({ get: async () => snapshot(store, id), id, store }),
      get: async () => ({ docs: [...store.keys()].map((id) => snapshot(store, id)) }),
    };
  }

  const transaction = {
    create: (ref: Ref, data: Record<string, unknown>) => ref.store.set(ref.id, data),
    delete: (ref: Ref) => ref.store.delete(ref.id),
    get: (target: { get: () => unknown }) => target.get(),
    set: (ref: Ref, data: Record<string, unknown>) => ref.store.set(ref.id, data),
  };

  return {
    firestore: () => ({
      collection: collectionNamed,
      doc: (path: string) => ({
        get: async () => ({ data: () => lists.get(path), exists: lists.has(path) }),
      }),
      runTransaction: (update: (current: typeof transaction) => unknown) => update(transaction),
    }),
  };
});

import type { PrintBody } from "#modules/gallery/prints/schema";
import {
  createPrint,
  deletePrint,
  getPrint,
  listPrints,
  replacePrint,
} from "#modules/gallery/prints/service";
import {
  NotFoundError,
  PreconditionFailedError,
  UnprocessableContentError,
} from "#shared/http/errors";

const elephantId = "11111111-1111-4111-8111-111111111111";
const tigerId = "22222222-2222-4222-8222-222222222222";
const cottonId = "c0770000-0000-4000-8000-000000000001";
const riceId = "c0770000-0000-4000-8000-000000000002";
const deletedPaperId = "c0770000-0000-4000-8000-000000000003";
const smallId = "51515151-5151-4515-8515-515151515151";
const largeId = "52525252-5252-4525-8525-525252525252";
const price = { amount: 40, currency: "USD", discountPercent: null } as const;

/** A print of the small size on each of `paperIds`, and of the large size on the first. */
function body(...paperIds: string[]): PrintBody {
  return {
    published: true,
    papers: paperIds.map((paperId, index) => ({
      paperId,
      sizes: [
        {
          id: `${smallId.slice(0, -1)}${String(index)}`,
          size: { width: 30, height: 40 },
          quantity: 5,
          price,
        },
        ...(index === 0
          ? [
              {
                id: largeId,
                size: { width: 50, height: 70 },
                quantity: 0,
                price: { ...price, amount: 90 },
              },
            ]
          : []),
      ],
    })),
  };
}

beforeEach(() => {
  prints.clear();
  works.clear();
  works.set(elephantId, { title: "Слон" });
  works.set(tigerId, { title: "Тигр" });
  lists.clear();
  lists.set("site/galleryPapers", {
    papers: [
      { id: cottonId, title: "Хлопковая бумага" },
      { id: riceId, title: "Рисовая бумага" },
    ],
  });
  lists.set("site/currencies", { rates: { EUR: 0.9 } });
});

describe("createPrint", () => {
  it("saves the print of a work and returns it with the sizes in inches and the prices", async () => {
    const { data, etag } = await createPrint(elephantId, body(cottonId, riceId));

    expect(prints.get(elephantId)).toEqual(body(cottonId, riceId));
    expect(data.workId).toBe(elephantId);
    expect(data.papers.map(({ paperId }) => paperId)).toEqual([cottonId, riceId]);
    expect(data.papers[0]?.sizes[0]).toMatchObject({
      size: { width: 30, height: 40 },
      sizeInches: { width: 11.81, height: 15.75 },
      quantity: 5,
      price: { ...price, finalAmount: 40, prices: { EUR: { amount: 40, finalAmount: 40 } } },
    });
    expect(etag).toBe((await getPrint(elephantId)).etag);
  });

  it("refuses with 412 a second print of a work, as of an earlier try", async () => {
    await createPrint(elephantId, body(cottonId));

    await expect(createPrint(elephantId, body(riceId))).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
    expect(prints.get(elephantId)).toEqual(body(cottonId));
  });

  it("refuses with 422 a print of a work that does not exist, or on a paper not saved", async () => {
    await expect(
      createPrint("33333333-3333-4333-8333-333333333333", body(cottonId)),
    ).rejects.toBeInstanceOf(UnprocessableContentError);
    await expect(createPrint(elephantId, body(cottonId, deletedPaperId))).rejects.toBeInstanceOf(
      UnprocessableContentError,
    );
    expect(prints.size).toBe(0);
  });
});

describe("reading prints", () => {
  it("lists every print by its work, leaving out a paper deleted since", async () => {
    prints.set(elephantId, body(cottonId, deletedPaperId));
    prints.set(tigerId, body(riceId));

    const { data } = await listPrints();

    expect(
      data.prints.map(({ papers, workId }) => [workId, papers.map((paper) => paper.paperId)]),
    ).toEqual([
      [elephantId, [cottonId]],
      [tigerId, [riceId]],
    ]);
  });

  it("finds no print of a work without one", async () => {
    await expect(getPrint(elephantId)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("replacePrint", () => {
  it("replaces the print the client read", async () => {
    const { etag } = await createPrint(elephantId, body(cottonId));
    const saved = await replacePrint(elephantId, body(riceId, cottonId), etag);

    expect(prints.get(elephantId)).toEqual(body(riceId, cottonId));
    expect(saved.etag).not.toBe(etag);
  });

  it("refuses with 412 a print changed since it was read, or a rate changed", async () => {
    const { etag } = await createPrint(elephantId, body(cottonId));

    lists.set("site/currencies", { rates: { EUR: 1.5 } });

    await expect(replacePrint(elephantId, body(riceId), etag)).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
    expect(prints.get(elephantId)).toEqual(body(cottonId));
  });

  it("refuses with 422 a paper not saved, and finds no print to replace of a work without one", async () => {
    const { etag } = await createPrint(elephantId, body(cottonId));

    await expect(replacePrint(elephantId, body(deletedPaperId), etag)).rejects.toBeInstanceOf(
      UnprocessableContentError,
    );
    await expect(replacePrint(tigerId, body(cottonId), etag)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("deletePrint", () => {
  it("deletes the print the client read, and nothing else", async () => {
    const { etag } = await createPrint(elephantId, body(cottonId));

    await expect(deletePrint(elephantId, '"stale"')).rejects.toBeInstanceOf(
      PreconditionFailedError,
    );
    await deletePrint(elephantId, etag);

    expect(prints.has(elephantId)).toBe(false);
    expect(works.has(elephantId)).toBe(true);
  });
});
