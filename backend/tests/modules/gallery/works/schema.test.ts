import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  maxEditionCopies,
  maxPrintPapers,
  maxPrintQuantity,
  maxWorkCityLength,
  maxWorkColors,
  maxWorkDiscount,
  maxWorkMaterials,
  maxWorkPalettes,
  maxWorkPrice,
  maxWorkProcessPhotos,
  maxWorkSections,
  maxWorkSide,
  minEditionCopies,
  minWorkDiscount,
  minWorkYear,
  originalStatuses,
  workBodySchema,
} from "#modules/gallery/works/schema";

const work = {
  published: true,
  title: "Слон",
  description: "Масло, холст.",
  size: { width: 50, height: 70 },
  year: 2024,
  month: 3,
  country: null,
  city: "",
  photo: { alt: "Слон на закате", uploadId: randomUUID() },
  processDescription: "",
  processPhotos: [],
  sectionIds: [randomUUID()],
  materialIds: [randomUUID()],
  colorIds: [randomUUID()],
  paletteIds: [randomUUID()],
  collectionId: null,
  format: "single",
  original: null,
  edition: null,
  print: null,
};
const price = { amount: 500, currency: "USD", discountPercent: null };

/** The work with its original for sale at `originalPrice`. */
function withPrice(originalPrice: unknown) {
  return { ...work, original: { price: originalPrice, status: "available" } };
}

const cottonId = randomUUID();

/** A paper of the prints: cotton, 10 left, at `price`, changed by `changes`. */
function paper(changes: Record<string, unknown> = {}) {
  return { materialId: cottonId, quantity: 10, price, ...changes };
}

/** Prints of 30 × 40 cm on `papers`. */
function printOn(...papers: unknown[]) {
  return { size: { width: 30, height: 40 }, papers };
}

function isValid(body: unknown): boolean {
  return workBodySchema.safeParse(body).success;
}

describe("work body", () => {
  it("trims the texts", () => {
    expect(
      workBodySchema.parse({ ...work, title: "  Слон  ", description: " Масло. " }),
    ).toMatchObject({ title: "Слон", description: "Масло." });
  });

  it("needs a title", () => {
    expect(isValid({ ...work, title: "  " })).toBe(false);
    expect(isValid({ ...work, title: "a".repeat(100) })).toBe(true);
    expect(isValid({ ...work, title: "a".repeat(101) })).toBe(false);
  });

  it("allows no process description, trims it and limits it", () => {
    expect(workBodySchema.parse({ ...work, processDescription: " Набросок. " })).toMatchObject({
      processDescription: "Набросок.",
    });
    expect(isValid({ ...work, processDescription: "a".repeat(2_000) })).toBe(true);
    expect(isValid({ ...work, processDescription: "a".repeat(2_001) })).toBe(false);
    expect(isValid({ ...work, processDescription: undefined })).toBe(false);
  });

  it("needs a description and limits it", () => {
    expect(isValid({ ...work, description: "  " })).toBe(false);
    expect(isValid({ ...work, description: "a".repeat(2_000) })).toBe(true);
    expect(isValid({ ...work, description: "a".repeat(2_001) })).toBe(false);
  });

  it("takes a size in centimetres, with up to two decimals", () => {
    expect(isValid({ ...work, size: { width: 29.75, height: 42 } })).toBe(true);
    expect(isValid({ ...work, size: { width: 29.755, height: 42 } })).toBe(false);
    expect(isValid({ ...work, size: { width: 8.5, height: 11, unit: "in" } })).toBe(false);
  });

  it("needs both sides, above zero and within the limit", () => {
    expect(isValid({ ...work, size: { width: 50 } })).toBe(false);
    expect(isValid({ ...work, size: { width: 0, height: 70 } })).toBe(false);
    expect(isValid({ ...work, size: { width: maxWorkSide, height: 70 } })).toBe(true);
    expect(isValid({ ...work, size: { width: maxWorkSide + 1, height: 70 } })).toBe(false);
  });

  it("takes a whole year from the earliest one", () => {
    expect(isValid({ ...work, year: minWorkYear })).toBe(true);
    expect(isValid({ ...work, year: minWorkYear - 1 })).toBe(false);
    expect(isValid({ ...work, year: 2024.5 })).toBe(false);
  });

  it("takes a month from 1 to 12", () => {
    expect(isValid({ ...work, month: 1 })).toBe(true);
    expect(isValid({ ...work, month: 12 })).toBe(true);
    expect(isValid({ ...work, month: 0 })).toBe(false);
    expect(isValid({ ...work, month: 13 })).toBe(false);
    expect(isValid({ ...work, month: undefined })).toBe(false);
  });

  describe("dated by the month", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("takes this month, but not a month to come", () => {
      vi.useFakeTimers({ now: new Date("2026-06-15T12:00:00Z"), toFake: ["Date"] });

      expect(isValid({ ...work, year: 2026, month: 6 })).toBe(true);
      expect(isValid({ ...work, year: 2026, month: 7 })).toBe(false);
      expect(isValid({ ...work, year: 2027, month: 1 })).toBe(false);
    });

    it("takes a month that has come east of the server, which runs in UTC", () => {
      // Already 1 July in Minsk, UTC+3.
      vi.useFakeTimers({ now: new Date("2026-06-30T22:00:00Z"), toFake: ["Date"] });

      expect(isValid({ ...work, year: 2026, month: 7 })).toBe(true);
    });
  });

  it("needs a photo with its alt text; the upload may be left out to keep the saved file", () => {
    expect(isValid({ ...work, photo: { alt: "Слон" } })).toBe(true);
    expect(isValid({ ...work, photo: { alt: " ", uploadId: randomUUID() } })).toBe(false);
    expect(isValid({ ...work, photo: undefined })).toBe(false);
  });

  it("takes up to the limit of process photos, each with its alt text", () => {
    const processPhoto = () => ({ alt: "Набросок", uploadId: randomUUID() });

    expect(isValid({ ...work, processPhotos: [processPhoto()] })).toBe(true);
    expect(
      isValid({
        ...work,
        processPhotos: Array.from({ length: maxWorkProcessPhotos }, processPhoto),
      }),
    ).toBe(true);
    expect(
      isValid({
        ...work,
        processPhotos: Array.from({ length: maxWorkProcessPhotos + 1 }, processPhoto),
      }),
    ).toBe(false);
    expect(isValid({ ...work, processPhotos: [{ ...processPhoto(), alt: "" }] })).toBe(false);
    expect(isValid({ ...work, processPhotos: undefined })).toBe(false);
  });

  it("needs at least one section, each named once", () => {
    const id = randomUUID();

    expect(isValid({ ...work, sectionIds: [] })).toBe(false);
    expect(isValid({ ...work, sectionIds: [id, id] })).toBe(false);
    expect(isValid({ ...work, sectionIds: ["animals"] })).toBe(false);
    expect(
      isValid({ ...work, sectionIds: Array.from({ length: maxWorkSections }, randomUUID) }),
    ).toBe(true);
    expect(
      isValid({ ...work, sectionIds: Array.from({ length: maxWorkSections + 1 }, randomUUID) }),
    ).toBe(false);
  });

  it("needs at least one material, each named once", () => {
    const id = randomUUID();

    expect(isValid({ ...work, materialIds: [] })).toBe(false);
    expect(isValid({ ...work, materialIds: [id, id] })).toBe(false);
    expect(isValid({ ...work, materialIds: ["oil"] })).toBe(false);
    expect(
      isValid({ ...work, materialIds: Array.from({ length: maxWorkMaterials }, randomUUID) }),
    ).toBe(true);
    expect(
      isValid({ ...work, materialIds: Array.from({ length: maxWorkMaterials + 1 }, randomUUID) }),
    ).toBe(false);
  });

  it("needs at least one color, each named once", () => {
    const id = randomUUID();

    expect(isValid({ ...work, colorIds: [] })).toBe(false);
    expect(isValid({ ...work, colorIds: [id, id] })).toBe(false);
    expect(isValid({ ...work, colorIds: ["black"] })).toBe(false);
    expect(isValid({ ...work, colorIds: Array.from({ length: maxWorkColors }, randomUUID) })).toBe(
      true,
    );
    expect(
      isValid({ ...work, colorIds: Array.from({ length: maxWorkColors + 1 }, randomUUID) }),
    ).toBe(false);
  });

  it("needs at least one palette, each named once", () => {
    const id = randomUUID();

    expect(isValid({ ...work, paletteIds: [] })).toBe(false);
    expect(isValid({ ...work, paletteIds: [id, id] })).toBe(false);
    expect(isValid({ ...work, paletteIds: ["pastel"] })).toBe(false);
    expect(
      isValid({ ...work, paletteIds: Array.from({ length: maxWorkPalettes }, randomUUID) }),
    ).toBe(true);
    expect(
      isValid({ ...work, paletteIds: Array.from({ length: maxWorkPalettes + 1 }, randomUUID) }),
    ).toBe(false);
  });

  it("takes the id of a collection, or null for a work on its own", () => {
    expect(isValid({ ...work, collectionId: randomUUID() })).toBe(true);
    expect(isValid({ ...work, collectionId: null })).toBe(true);
    expect(isValid({ ...work, collectionId: "animals" })).toBe(false);
    expect(isValid({ ...work, collectionId: undefined })).toBe(false);
  });

  it("takes a single work, a diptych or a triptych", () => {
    expect(isValid({ ...work, format: "single" })).toBe(true);
    expect(isValid({ ...work, format: "diptych" })).toBe(true);
    expect(isValid({ ...work, format: "triptych" })).toBe(true);
    expect(isValid({ ...work, format: "polyptych" })).toBe(false);
    // An edition is not a format: how many copies there are, the edition tells.
    expect(isValid({ ...work, format: "set" })).toBe(false);
    expect(isValid({ ...work, partCount: 2 })).toBe(false);
  });

  it("takes a country by its ISO 3166-1 code, or none", () => {
    expect(isValid({ ...work, country: "PL" })).toBe(true);
    expect(isValid({ ...work, country: null })).toBe(true);
    expect(isValid({ ...work, country: "pl" })).toBe(false);
    expect(isValid({ ...work, country: "Польша" })).toBe(false);
    // The European Union has a code of its own, but is not a country.
    expect(isValid({ ...work, country: "EU" })).toBe(false);
    expect(isValid({ ...work, country: undefined })).toBe(false);
  });

  it("takes no city, or a city within the limit, trimmed", () => {
    expect(isValid({ ...work, city: "" })).toBe(true);
    expect(workBodySchema.parse({ ...work, city: "  Варшава " }).city).toBe("Варшава");
    expect(isValid({ ...work, city: "а".repeat(maxWorkCityLength) })).toBe(true);
    expect(isValid({ ...work, city: "а".repeat(maxWorkCityLength + 1) })).toBe(false);
    expect(isValid({ ...work, city: undefined })).toBe(false);
  });

  it("needs to know whether the site shows the work", () => {
    expect(isValid({ ...work, published: false })).toBe(true);
    expect(isValid({ ...work, published: undefined })).toBe(false);
    expect(isValid({ ...work, published: "yes" })).toBe(false);
  });

  it("takes an original in each status, whatever the price, and none", () => {
    for (const status of originalStatuses) {
      expect(isValid({ ...work, original: { price: null, status } })).toBe(true);
      expect(isValid({ ...work, original: { price, status } })).toBe(true);
    }

    expect(isValid({ ...work, original: null })).toBe(true);
    expect(isValid({ ...work, original: { price: null, status: "notForSale" } })).toBe(false);
    expect(isValid({ ...work, original: { price: null } })).toBe(false);
    expect(isValid({ ...work, original: undefined })).toBe(false);
  });

  it("takes an edition with its copies, those left and a price, and none", () => {
    const edition = { copies: 30, quantity: 12, price };

    expect(isValid({ ...work, edition })).toBe(true);
    expect(isValid({ ...work, edition: { ...edition, quantity: 0 } })).toBe(true);
    expect(isValid({ ...work, edition: { ...edition, quantity: 30 } })).toBe(true);
    expect(isValid({ ...work, edition: { ...edition, quantity: 31 } })).toBe(false);
    expect(isValid({ ...work, edition: { ...edition, quantity: -1 } })).toBe(false);
    expect(isValid({ ...work, edition: { ...edition, quantity: 1.5 } })).toBe(false);
    expect(isValid({ ...work, edition: { ...edition, price: null } })).toBe(false);
    expect(isValid({ ...work, edition: undefined })).toBe(false);
  });

  it("takes an edition of copies within the limits", () => {
    const edition = { copies: minEditionCopies, quantity: 0, price };

    expect(isValid({ ...work, edition })).toBe(true);
    expect(isValid({ ...work, edition: { ...edition, copies: maxEditionCopies } })).toBe(true);
    expect(isValid({ ...work, edition: { ...edition, copies: minEditionCopies - 1 } })).toBe(false);
    expect(isValid({ ...work, edition: { ...edition, copies: maxEditionCopies + 1 } })).toBe(false);
    expect(isValid({ ...work, edition: { ...edition, copies: 30.5 } })).toBe(false);
  });

  it("sells a work as its original or as an edition, never both", () => {
    const edition = { copies: 30, quantity: 12, price };

    expect(isValid({ ...work, original: { price, status: "available" }, edition })).toBe(false);
    expect(isValid({ ...work, original: { price, status: "sold" }, edition })).toBe(false);
  });

  it("takes no prints of an edition", () => {
    const edition = { copies: 30, quantity: 12, price };

    expect(isValid({ ...work, edition, print: printOn(paper()) })).toBe(false);
    expect(
      isValid({ ...work, original: { price, status: "available" }, print: printOn(paper()) }),
    ).toBe(true);
  });

  it("does not take the sale status, which the API computes", () => {
    expect(isValid({ ...work, saleStatus: "available" })).toBe(false);
  });

  it("takes prints on papers, each with a price and how many are left, and none", () => {
    expect(isValid({ ...work, print: printOn(paper()) })).toBe(true);
    expect(isValid({ ...work, print: printOn(paper({ quantity: 0 })) })).toBe(true);
    expect(isValid({ ...work, print: printOn(paper({ quantity: maxPrintQuantity })) })).toBe(true);
    expect(isValid({ ...work, print: printOn(paper({ quantity: maxPrintQuantity + 1 })) })).toBe(
      false,
    );
    expect(isValid({ ...work, print: printOn(paper({ quantity: -1 })) })).toBe(false);
    expect(isValid({ ...work, print: printOn(paper({ quantity: 1.5 })) })).toBe(false);
    expect(isValid({ ...work, print: printOn(paper({ price: null })) })).toBe(false);
    expect(isValid({ ...work, print: printOn(paper({ materialId: "cotton" })) })).toBe(false);
    expect(isValid({ ...work, print: undefined })).toBe(false);
  });

  it("takes prints on one paper at least, each named once, within the limit", () => {
    const papers = Array.from({ length: maxPrintPapers + 1 }, () =>
      paper({ materialId: randomUUID() }),
    );

    expect(isValid({ ...work, print: printOn(...papers.slice(1)) })).toBe(true);
    expect(isValid({ ...work, print: printOn(...papers) })).toBe(false);
    expect(isValid({ ...work, print: printOn() })).toBe(false);
    expect(isValid({ ...work, print: printOn(paper(), paper({ quantity: 3 })) })).toBe(false);
  });

  it("takes prints of their own size, as a work is sized", () => {
    expect(
      isValid({ ...work, print: { ...printOn(paper()), size: { width: 29.7, height: 42 } } }),
    ).toBe(true);
    expect(
      isValid({ ...work, print: { ...printOn(paper()), size: { width: 0, height: 42 } } }),
    ).toBe(false);
    expect(isValid({ ...work, print: { ...printOn(paper()), size: undefined } })).toBe(false);
  });

  it("takes a price in whole dollars, within the limits", () => {
    expect(isValid(withPrice(price))).toBe(true);
    expect(isValid(withPrice({ ...price, amount: 1 }))).toBe(true);
    expect(isValid(withPrice({ ...price, amount: maxWorkPrice }))).toBe(true);
    expect(isValid(withPrice({ ...price, amount: 0 }))).toBe(false);
    expect(isValid(withPrice({ ...price, amount: maxWorkPrice + 1 }))).toBe(false);
    expect(isValid(withPrice({ ...price, amount: 499.99 }))).toBe(false);
    expect(isValid(withPrice({ ...price, currency: "EUR" }))).toBe(false);
    expect(isValid(withPrice({ ...price, discountPercent: undefined }))).toBe(false);
  });

  it("takes a discount of a whole percent, within the limits", () => {
    expect(isValid(withPrice({ ...price, discountPercent: minWorkDiscount }))).toBe(true);
    expect(isValid(withPrice({ ...price, discountPercent: maxWorkDiscount }))).toBe(true);
    expect(isValid(withPrice({ ...price, discountPercent: 0 }))).toBe(false);
    expect(isValid(withPrice({ ...price, discountPercent: 100 }))).toBe(false);
    expect(isValid(withPrice({ ...price, discountPercent: 12.5 }))).toBe(false);
  });

  it("refuses a discount that leaves nothing to pay", () => {
    // 1 × 0.01 rounds to 0, 50 × 0.01 to 1.
    expect(isValid(withPrice({ ...price, amount: 1, discountPercent: 99 }))).toBe(false);
    expect(isValid(withPrice({ ...price, amount: 50, discountPercent: 99 }))).toBe(true);
    expect(
      isValid({
        ...work,
        print: printOn(paper({ price: { ...price, amount: 1, discountPercent: 99 } })),
      }),
    ).toBe(false);
  });

  it("does not take the price after the discount, which the API computes", () => {
    expect(isValid(withPrice({ ...price, finalAmount: 500 }))).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(isValid({ ...work, cost: 100 })).toBe(false);
  });
});
