import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { HttpResponse, http as mswHttp } from "msw/http";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  type GalleryWork,
  galleryCollectionsQuery,
  galleryWorkQuery,
  galleryWorksQuery,
} from "@/entities/gallery";
import { useCreateWork } from "@/features/edit-gallery/work/model/useCreateWork";
import { useSaveWork } from "@/features/edit-gallery/work/model/useSaveWork";
import { emptyWorkFormValues } from "@/features/edit-gallery/work/model/workFormValues";
import { savedImage } from "@/shared/lib/imageFieldValue";

import { problem, uploadId, uploadsHandler } from "../../../../support/handlers";
import { recordRequests, server } from "../../../../support/server";

const id = "11111111-1111-4111-8111-111111111111";
const path = `/api/gallery/works/${id}`;
const sectionId = "22222222-2222-4222-8222-222222222222";
const materialId = "33333333-3333-4333-8333-333333333333";
const colorId = "55555555-5555-4555-8555-555555555555";
const paletteId = "66666666-6666-4666-8666-666666666666";
/** The values of the form, with a new file each time: a file once uploaded is not sent again. */
const values = () => ({
  ...emptyWorkFormValues,
  height: "27,9",
  photo: new File(["png"], "dragonfly.png", { type: "image/png" }),
  photoAlt: "Стрекоза",
  title: "Стрекоза",
  width: "21,6",
  year: "2025",
  month: "4",
  sectionIds: [sectionId],
  materialIds: [materialId],
  colorIds: [colorId],
  paletteIds: [paletteId],
});
const savedEtag = '"saved"';

function apiWork(title: string): GalleryWork {
  return {
    createdAt: "2026-01-15T10:00:00.000Z",
    description: "",
    id,
    photo: {
      alt: "Стрекоза",
      fileName: "dragonfly.png",
      fileSize: 100,
      height: 640,
      original: "/api/originals/dragonfly/original.jpeg",
      sources: {
        avif: [{ url: "https://storage.test/dragonfly/960.avif", width: 960 }],
        webp: [{ url: "https://storage.test/dragonfly/960.webp", width: 960 }],
      },
      version: "version",
      width: 960,
    },
    processDescription: "",
    processPhotos: [],
    sectionIds: [sectionId],
    materialIds: [materialId],
    colorIds: [colorId],
    paletteIds: [paletteId],
    published: true,
    collectionId: null,
    format: "single",
    saleStatus: "available",
    original: { status: "available", price: null },
    edition: null,
    print: null,
    size: { height: 27.9, width: 21.6 },
    title,
    updatedAt: "2026-01-15T10:00:00.000Z",
    year: 2025,
    month: 4,
    country: null,
    city: "",
  };
}

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

interface RecordedPut {
  body: unknown;
  ifMatch: string | null;
  ifNoneMatch: string | null;
}

/** Answers each PUT of the work with `respond`, and records its body and conditional headers. */
function handlePuts(respond: (put: RecordedPut) => Response) {
  const puts: RecordedPut[] = [];
  server.use(
    mswHttp.put(path, async ({ request }) => {
      const put = {
        body: await request.json(),
        ifMatch: request.headers.get("If-Match"),
        ifNoneMatch: request.headers.get("If-None-Match"),
      };
      puts.push(put);
      return respond(put);
    }),
  );
  return puts;
}

beforeEach(() => {
  server.use(uploadsHandler);
});

describe("useCreateWork", () => {
  it("uploads the photo and creates the work with its size and year as numbers", async () => {
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag }, status: 201 }),
    );
    const createWork = renderHook(() => useCreateWork(), { wrapper }).result.current;

    const work = await createWork.mutateAsync({ id, values: values() });

    expect(work.title).toBe("Стрекоза");
    expect(puts).toEqual([
      {
        body: {
          description: "",
          photo: { alt: "Стрекоза", uploadId },
          processPhotos: [],
          processDescription: "",
          sectionIds: [sectionId],
          materialIds: [materialId],
          colorIds: [colorId],
          paletteIds: [paletteId],
          published: true,
          collectionId: null,
          format: "single",
          original: { status: "available", price: null },
          edition: null,
          print: null,
          size: { height: 27.9, width: 21.6 },
          title: "Стрекоза",
          year: 2025,
          month: 4,
          country: null,
          city: "",
        },
        ifMatch: null,
        ifNoneMatch: "*",
      },
    ]);
  });

  it("never overwrites the work an earlier try created, which may have changed since", async () => {
    server.use(mswHttp.put(path, () => problem(412)));
    const createWork = renderHook(() => useCreateWork(), { wrapper }).result.current;
    const requests = recordRequests();

    await expect(createWork.mutateAsync({ id, values: values() })).rejects.toMatchObject({
      status: 412,
    });
    expect(requests.filter((request) => request.endsWith(path))).toEqual([`PUT ${path}`]);
  });
});

describe("useSaveWork", () => {
  it("sends the chosen collection by id", async () => {
    const collectionId = "77777777-7777-4777-8777-777777777777";
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }),
    );
    const saveWork = renderHook(() => useSaveWork(id), { wrapper }).result.current;

    await saveWork.mutateAsync({ etag: '"read"', values: { ...values(), collectionId } });

    expect(puts).toEqual([
      expect.objectContaining({ body: expect.objectContaining({ collectionId }) }),
    ]);
  });

  it("sends an edition with its counts as numbers, and no original or prints", async () => {
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }),
    );
    const saveWork = renderHook(() => useSaveWork(id), { wrapper }).result.current;

    await saveWork.mutateAsync({
      etag: '"read"',
      values: {
        ...values(),
        saleKind: "edition",
        editionCopies: "30",
        editionQuantity: " 12 ",
        editionPrice: "180",
        hasPrint: true,
        printWidth: "21",
        printHeight: "30",
        printPapers: [{ materialId: "cotton", quantity: "20", price: "40", discount: "" }],
      },
    });

    expect(puts).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({
          original: null,
          edition: {
            copies: 30,
            quantity: 12,
            price: { amount: 180, currency: "USD", discountPercent: null },
          },
          print: null,
        }),
      }),
    ]);
  });

  it("sends a hidden work, and the chosen country by its code", async () => {
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }),
    );
    const saveWork = renderHook(() => useSaveWork(id), { wrapper }).result.current;

    await saveWork.mutateAsync({
      etag: '"read"',
      values: { ...values(), published: false, city: "Варшава", country: "PL" },
    });

    expect(puts).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({ published: false, city: "Варшава", country: "PL" }),
      }),
    ]);
  });

  it("sends the original and the prints, the prices in dollars and the discounts as numbers", async () => {
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }),
    );
    const saveWork = renderHook(() => useSaveWork(id), { wrapper }).result.current;

    await saveWork.mutateAsync({
      etag: '"read"',
      values: {
        ...values(),
        originalStatus: "sold",
        originalPrice: "1 500",
        originalDiscount: " 10 ",
        hasPrint: true,
        printWidth: "21",
        printHeight: "29,7",
        printPapers: [{ materialId: "cotton", quantity: "20", price: "40", discount: "" }],
      },
    });

    expect(puts).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({
          original: {
            status: "sold",
            price: { amount: 1500, currency: "USD", discountPercent: 10 },
          },
          print: {
            size: { width: 21, height: 29.7 },
            papers: [
              {
                materialId: "cotton",
                quantity: 20,
                price: { amount: 40, currency: "USD", discountPercent: null },
              },
            ],
          },
        }),
      }),
    ]);
  });

  it("keeps the saved work fresh and marks the lists it changes outdated", async () => {
    handlePuts(() => HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const workKey = galleryWorkQuery(id).queryKey;
    const cachedKeys: QueryKey[] = [
      workKey,
      galleryWorksQuery.queryKey,
      galleryCollectionsQuery.queryKey,
    ];
    for (const queryKey of cachedKeys) {
      queryClient.setQueryData(queryKey, "cached");
    }
    const saveWork = renderHook(() => useSaveWork(id), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    }).result.current;

    await saveWork.mutateAsync({ etag: '"read"', values: values() });

    expect(queryClient.getQueryState(workKey)?.isInvalidated).toBe(false);
    expect(queryClient.getQueryState(galleryWorksQuery.queryKey)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(galleryCollectionsQuery.queryKey)?.isInvalidated).toBe(true);
  });

  it("keeps the saved photo file and sends its description alone", async () => {
    const puts = handlePuts(() =>
      HttpResponse.json(apiWork("Стрекоза"), { headers: { ETag: savedEtag } }),
    );
    const saveWork = renderHook(() => useSaveWork(id), { wrapper }).result.current;
    const requests = recordRequests();

    await saveWork.mutateAsync({
      etag: '"read"',
      values: { ...values(), photo: savedImage, photoAlt: "Новое описание" },
    });

    expect(requests).not.toContain("POST /api/uploads");
    expect(puts).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({ photo: { alt: "Новое описание" } }),
        ifMatch: '"read"',
      }),
    ]);
  });
});
