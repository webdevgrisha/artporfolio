import { describe, expect, it } from "vitest";

import { workLabel } from "@/lib/gallery/workLabel";

import { priceFixture, workFixture } from "./workFixture";

const materialTitles = new Map([
  ["canvas", "Холст"],
  ["oil", "Масло"],
]);

describe("workLabel", () => {
  it("names the materials the list knows, the size and the year in the language of the page", () => {
    const label = workLabel(
      workFixture({ materialIds: ["canvas", "oil", "deleted"] }),
      materialTitles,
      "ru",
    );

    expect(label).toMatchObject({
      medium: "Холст, масло",
      size: { centimeter: "80 × 60 см", inch: "31½ × 23⅝ дюйм." },
      year: "2025",
    });
  });

  it("names the place, its country in the language of the page", () => {
    const place = (city: string, country: string | null, language: "ru" | "en") =>
      workLabel(workFixture({ city, country }), materialTitles, language).place;

    expect(place("Варшава", "PL", "ru")).toBe("Варшава, Польша");
    expect(place("Warsaw", "PL", "en")).toBe("Warsaw, Poland");
    expect(place("", "PL", "en")).toBe("Poland");
    expect(place("Warsaw", null, "en")).toBe("Warsaw");
    expect(place("", null, "en")).toBeNull();
  });

  it("has no medium when the list knows none of the materials", () => {
    expect(workLabel(workFixture({ materialIds: ["deleted"] }), materialTitles, "ru").medium).toBe(
      null,
    );
  });

  it("marks the discount of the price the card shows: the original's, else a print's", () => {
    const price = priceFixture(400, 25);
    const marks = (changes: Parameters<typeof workFixture>[0]) =>
      workLabel(workFixture(changes), materialTitles, "en").marks;

    expect(marks({ original: { price, status: "available" } })).toEqual([
      { kind: "sale", text: "−25%" },
    ]);
    expect(
      marks({
        original: { price: priceFixture(900), status: "available" },
        print: { price, quantity: 3 },
      }),
    ).toEqual([]);
    expect(marks({ original: null, print: { price, quantity: 3 } })).toEqual([
      { kind: "sale", text: "−25%" },
    ]);
    // The API hides the price of what cannot be bought.
    expect(
      marks({ original: { price: null, status: "reserved" }, saleStatus: "reserved" }),
    ).toEqual([]);
  });

  it("says that a work is sold or reserved, and nothing of one on sale or not for sale", () => {
    const status = (saleStatus: "available" | "reserved" | "sold" | "notForSale") =>
      workLabel(workFixture({ saleStatus }), materialTitles, "en").status;

    expect(status("sold")).toBe("Sold");
    expect(status("reserved")).toBe("Reserved");
    expect(status("available")).toBeNull();
    expect(status("notForSale")).toBeNull();
  });

  it("marks a diptych, and a set with its count", () => {
    expect(workLabel(workFixture({ format: "diptych" }), materialTitles, "en").marks).toEqual([
      { kind: "format", text: "Diptych" },
    ]);
    expect(
      workLabel(workFixture({ format: "set", partCount: 5 }), materialTitles, "ru").marks,
    ).toEqual([{ kind: "format", text: "Набор 5" }]);
  });
});
