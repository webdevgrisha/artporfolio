import { describe, expect, it } from "vitest";

import { sortWorks } from "@/lib/gallery/sortWorks";

import { priceFixture, workFixture } from "./workFixture";

const cheap = workFixture({ id: "cheap", price: priceFixture(100) });
const free = workFixture({ id: "none" });
const discounted = workFixture({ id: "discounted", price: priceFixture(400, 50) });
const dear = workFixture({ id: "dear", price: priceFixture(300) });
const works = [cheap, free, discounted, dear];

function ids(order: Parameters<typeof sortWorks>[1]) {
  return sortWorks(works, order).map(({ id }) => id);
}

describe("sortWorks", () => {
  it("keeps the order of the API, the latest first", () => {
    expect(ids("newest")).toEqual(["cheap", "none", "discounted", "dear"]);
  });

  it("sorts by the price a visitor pays, works without a price last either way", () => {
    expect(ids("price-asc")).toEqual(["cheap", "discounted", "dear", "none"]);
    expect(ids("price-desc")).toEqual(["dear", "discounted", "cheap", "none"]);
  });
});
