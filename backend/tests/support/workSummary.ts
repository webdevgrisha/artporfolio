import type { WorkPrice, WorkSummary } from "#modules/gallery/works/schema";

import { apiImage } from "./images.js";

/** A published work as the list of works returns it, changed by `changes`. */
export function workSummaryFixture(changes: Partial<WorkSummary> = {}): WorkSummary {
  return {
    city: "",
    collectionId: null,
    colorIds: [],
    country: null,
    createdAt: "2026-01-15T10:00:00.000Z",
    format: "single",
    id: "work",
    materialIds: [],
    month: 1,
    paletteIds: [],
    partCount: null,
    photo: { ...apiImage("work.png"), alt: "" },
    original: { price: null, status: "available" },
    print: null,
    published: true,
    saleStatus: "available",
    sectionIds: [],
    size: { height: 60, width: 80 },
    sizeInches: { height: 23.62, width: 31.5 },
    slug: "work",
    title: "Work",
    updatedAt: "2026-01-15T10:00:00.000Z",
    year: 2025,
    ...changes,
  };
}

/** A price in dollars, after `discountPercent` off. */
export function priceFixture(amount: number, discountPercent: number | null = null): WorkPrice {
  const finalAmount =
    discountPercent === null ? amount : Math.round(amount * (1 - discountPercent / 100));

  return { amount, currency: "USD", discountPercent, finalAmount, prices: {} };
}
