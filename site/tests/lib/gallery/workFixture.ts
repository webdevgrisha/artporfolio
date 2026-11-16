import type { WorkSummary } from "@/lib/api/gallery";

const image = {
  height: 600,
  placeholder: "data:image/webp;base64,UklGRg==",
  sources: {
    avif: [{ url: "https://example.com/600.avif", width: 600 }],
    webp: [{ url: "https://example.com/600.webp", width: 600 }],
  },
  width: 800,
} as const;

/** A published work of the gallery, changed by `changes`. */
export function workFixture(changes: Partial<WorkSummary> = {}): WorkSummary {
  return {
    city: "",
    collectionId: null,
    colorIds: [],
    country: null,
    format: "single",
    id: "work",
    materialIds: [],
    month: 1,
    paletteIds: [],
    partCount: null,
    photo: {
      ...image,
      sources: { avif: [...image.sources.avif], webp: [...image.sources.webp] },
      alt: "",
    },
    original: { price: null, status: "available" },
    print: null,
    saleStatus: "available",
    sectionIds: [],
    size: { height: 60, width: 80 },
    sizeInches: { height: 23.62, width: 31.5 },
    slug: "work",
    title: "Work",
    year: 2025,
    ...changes,
  };
}

/** A price in dollars, after `discountPercent` off. */
export function priceFixture(amount: number, discountPercent: number | null = null) {
  const finalAmount =
    discountPercent === null ? amount : Math.round(amount * (1 - discountPercent / 100));

  return { amount, currency: "USD", discountPercent, finalAmount, prices: {} };
}
