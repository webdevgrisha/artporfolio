import { describe, expect, it } from "vitest";

import type { WorkPrice } from "#modules/gallery/works/schema";
import { sortWorks, type WorkSort } from "#modules/gallery/works/sorting";

import { priceFixture, workSummaryFixture } from "../../../support/workSummary.js";

/** A work whose original, for sale, costs `price`. */
function original(id: string, price: WorkPrice | null) {
  return workSummaryFixture({ id, original: { price, status: "available" } });
}

const works = [
  original("cheap", priceFixture(100)),
  original("none", null),
  original("discounted", priceFixture(400, 50)),
  original("dear", priceFixture(300)),
];

function ids(sort: WorkSort | undefined) {
  return sortWorks(works, sort).map(({ id }) => id);
}

describe("sortWorks", () => {
  it("keeps the order the works come in without a sort", () => {
    expect(ids(undefined)).toEqual(["cheap", "none", "discounted", "dear"]);
  });

  it("sorts by the price the reader pays, works without a price last either way", () => {
    expect(ids("price")).toEqual(["cheap", "discounted", "dear", "none"]);
    expect(ids("-price")).toEqual(["dear", "discounted", "cheap", "none"]);
  });

  it("sorts a work by its lowest price, of its original or a print on a paper", () => {
    const printed = workSummaryFixture({
      id: "printed",
      original: { price: priceFixture(1000), status: "available" },
      print: {
        size: { height: 40, width: 30 },
        sizeInches: { height: 15.75, width: 11.81 },
        papers: [{ materialId: "cotton", price: priceFixture(50), quantity: 3 }],
      },
    });
    const sorted = sortWorks([original("cheap", priceFixture(100)), printed], "price");

    expect(sorted.map(({ id }) => id)).toEqual(["printed", "cheap"]);
  });
});
