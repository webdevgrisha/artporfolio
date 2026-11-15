import { describe, expect, it } from "vitest";

import { lastPage, pageItems, pageLinks } from "#shared/http/pagination";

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

describe("pageLinks", () => {
  const search = new URLSearchParams("color=a&color=b");

  it("names the first and the last page of a list of one page, and nothing else", () => {
    expect(pageLinks(search, { page: 1, perPage: 10 }, 5)).toBe(
      '<?color=a&color=b&page=1>; rel="first", <?color=a&color=b&page=1>; rel="last"',
    );
  });

  it("gives a page past the last the last page before it", () => {
    expect(pageLinks(new URLSearchParams("page=9"), { page: 9, perPage: 10 }, 25)).toBe(
      '<?page=1>; rel="first", <?page=3>; rel="prev", <?page=3>; rel="last"',
    );
  });
});
