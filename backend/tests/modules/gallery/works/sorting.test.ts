import { describe, expect, it } from "vitest";

import { sortWorks, type WorkSort } from "#modules/gallery/works/sorting";

import { priceFixture, workSummaryFixture } from "../../../support/workSummary.js";

const works = [
  workSummaryFixture({ id: "cheap", price: priceFixture(100) }),
  workSummaryFixture({ id: "none" }),
  workSummaryFixture({ id: "discounted", price: priceFixture(400, 50) }),
  workSummaryFixture({ id: "dear", price: priceFixture(300) }),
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
});
