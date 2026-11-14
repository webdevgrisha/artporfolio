import { describe, expect, it } from "vitest";
import { filterableWorks } from "@/lib/gallery/filterableWorks";
import { facetCounts, filterWorks } from "@/lib/gallery/filterWorks";
import { parseGalleryQuery } from "@/lib/gallery/galleryQuery";

import { workFixture } from "./workFixture";

const sections = [
  { id: "painting", subsections: [{ id: "landscape", title: "Landscape" }], title: "Painting" },
  { id: "graphics", subsections: [], title: "Graphics" },
];

const lake = workFixture({ colorIds: ["blue"], id: "lake", sectionIds: ["landscape"] });
const sea = workFixture({
  colorIds: ["blue", "white"],
  id: "sea",
  saleStatus: "sold",
  sectionIds: ["painting"],
  size: { height: 120, width: 90 },
});
const owl = workFixture({
  colorIds: ["white"],
  id: "owl",
  sectionIds: ["graphics"],
  size: { height: 40, width: 40 },
});
const works = filterableWorks([lake, sea, owl], sections);

function selection(query: string) {
  const parsed = parseGalleryQuery(new URLSearchParams(query));

  if (parsed === null) {
    throw new Error(`Not a gallery query: ${query}`);
  }

  return parsed.selection;
}

function ids(query: string) {
  return filterWorks(works, selection(query)).map(({ id }) => id);
}

describe("filterWorks", () => {
  it("shows every work without a filter", () => {
    expect(ids("")).toEqual(["lake", "sea", "owl"]);
  });

  it("shows the works of a section and of its subsections", () => {
    expect(ids("genre=painting")).toEqual(["lake", "sea"]);
    expect(ids("genre=landscape")).toEqual(["lake"]);
  });

  it("shows the works with any value chosen in one filter, and passing every filter", () => {
    expect(ids("color=blue&color=white")).toEqual(["lake", "sea", "owl"]);
    expect(ids("color=white&genre=painting")).toEqual(["sea"]);
  });

  it("filters by values the works do not store: availability, size, orientation", () => {
    expect(ids("availability=available")).toEqual(["lake", "owl"]);
    expect(ids("size=large")).toEqual(["sea"]);
    expect(ids("orientation=square")).toEqual(["owl"]);
    expect(ids("orientation=horizontal&size=medium")).toEqual(["lake"]);
  });
});

describe("facetCounts", () => {
  it("counts the works of each value", () => {
    const counts = facetCounts(works, selection(""));

    expect(counts.color).toEqual(
      new Map([
        ["blue", 2],
        ["white", 2],
      ]),
    );
    expect(counts.genre).toEqual(
      new Map([
        ["landscape", 1],
        ["painting", 2],
        ["graphics", 1],
      ]),
    );
  });

  it("counts a value by the other filters only, so values of one filter add up", () => {
    const counts = facetCounts(works, selection("color=blue&availability=available"));

    expect(counts.color).toEqual(
      new Map([
        ["blue", 1],
        ["white", 1],
      ]),
    );
    expect(counts.availability).toEqual(new Map([["available", 1]]));
    expect(counts.genre).toEqual(
      new Map([
        ["landscape", 1],
        ["painting", 1],
      ]),
    );
  });
});
