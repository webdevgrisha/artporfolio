import { describe, expect, it } from "vitest";

import {
  galleryQueryString,
  hasSelection,
  knownSelection,
  parseGalleryQuery,
} from "@/lib/gallery/galleryQuery";

function parse(query: string) {
  return parseGalleryQuery(new URLSearchParams(query));
}

/** The query of an address the site makes, which always parses. */
function parsed(query: string) {
  const result = parse(query);

  if (result === null) {
    throw new Error(`Not a gallery query: ${query}`);
  }

  return result;
}

describe("parseGalleryQuery", () => {
  it("reads the gallery as it opens from an address without a query", () => {
    const query = parse("");

    expect(query).toMatchObject({ page: 1, sort: "newest" });
    expect(query && hasSelection(query.selection)).toBe(false);
  });

  it("reads every value of a filter, each once", () => {
    expect(parse("genre=a&genre=b&genre=a")?.selection.genre).toEqual(["a", "b"]);
  });

  it("leaves out a value a filter cannot have, and an order the list does not have", () => {
    const query = parse("size=huge&size=small&orientation=round&sort=random");

    expect(query?.selection.size).toEqual(["small"]);
    expect(query?.selection.orientation).toEqual([]);
    expect(query?.sort).toBe("newest");
  });

  it("returns null for a page number no link of the site makes", () => {
    for (const page of ["0", "01", "-1", "1.5", "two", ""]) {
      expect(parse(`page=${page}`)).toBeNull();
    }

    expect(parse("page=3")?.page).toBe(3);
  });
});

describe("galleryQueryString", () => {
  it("writes the filters in the order of the page, and leaves the defaults out", () => {
    const query = parsed("page=2&color=red&genre=a&sort=price-asc");

    expect(galleryQueryString(query)).toBe("?genre=a&color=red&sort=price-asc&page=2");
    expect(galleryQueryString({ ...query, page: 1, sort: "newest" })).toBe("?genre=a&color=red");
  });

  it("is empty for the gallery as it opens", () => {
    expect(galleryQueryString(parsed(""))).toBe("");
  });
});

describe("knownSelection", () => {
  it("leaves out an id that is not in its list, and keeps the other filters", () => {
    const parsed = parseGalleryQuery(
      new URLSearchParams("medium=oil&medium=deleted&size=large&color=blue"),
    );

    expect(parsed).not.toBeNull();

    const selection = knownSelection(parsed?.selection ?? ({} as never), {
      color: new Set(["blue"]),
      medium: new Set(["oil"]),
    });

    expect(selection.medium).toEqual(["oil"]);
    expect(selection.color).toEqual(["blue"]);
    expect(selection.size).toEqual(["large"]);
  });
});
