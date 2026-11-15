import { describe, expect, it } from "vitest";

import { lastPage, pageItems } from "#shared/http/pagination";

const items = [1, 2, 3, 4, 5];

describe("pageItems", () => {
  it("gives the items of the page", () => {
    expect(pageItems(items, { page: 1, perPage: 2 })).toEqual([1, 2]);
    expect(pageItems(items, { page: 3, perPage: 2 })).toEqual([5]);
  });

  it("gives none for a page past the last", () => {
    expect(pageItems(items, { page: 4, perPage: 2 })).toEqual([]);
  });
});

describe("lastPage", () => {
  it("counts the pages, one for an empty list", () => {
    expect(lastPage(5, 2)).toBe(3);
    expect(lastPage(4, 2)).toBe(2);
    expect(lastPage(0, 2)).toBe(1);
  });
});
