import { describe, expect, it } from "vitest";

import { pageOf, worksPerPage } from "@/lib/gallery/pageOfWorks";

const items = Array.from({ length: worksPerPage * 2 + 1 }, (_, index) => index);

describe("pageOf", () => {
  it("gives the items of the page and how many pages there are", () => {
    expect(pageOf(items, 1)).toEqual({
      items: items.slice(0, worksPerPage),
      page: 1,
      pageCount: 3,
    });
    expect(pageOf(items, 3)?.items).toEqual([worksPerPage * 2]);
  });

  it("has one empty page for an empty list", () => {
    expect(pageOf([], 1)).toEqual({ items: [], page: 1, pageCount: 1 });
  });

  it("returns null for a page past the last", () => {
    expect(pageOf(items, 4)).toBeNull();
    expect(pageOf([], 2)).toBeNull();
  });
});
