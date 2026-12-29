import { describe, expect, it } from "vitest";

import { type WorkFilters, workFilterNames } from "#modules/gallery/works/filters";
import { type WorkListQuery, workListing } from "#modules/gallery/works/listing";

import { priceFixture, workSummaryFixture } from "../../../support/workSummary.js";

/** Painting with its subsection Landscape, and Graphics, as KnownData gives them. */
const sections = new Map([
  ["painting", new Set(["painting", "landscape"])],
  ["landscape", new Set(["landscape"])],
  ["graphics", new Set(["graphics"])],
]);

const lake = workSummaryFixture({
  colorIds: ["blue"],
  id: "lake",
  original: { price: priceFixture(300), status: "available" },
  sectionIds: ["landscape"],
});
const sea = workSummaryFixture({
  colorIds: ["blue", "white"],
  id: "sea",
  original: { price: null, status: "sold" },
  saleStatus: "sold",
  sectionIds: ["painting"],
  size: { height: 120, width: 90 },
});
const owl = workSummaryFixture({
  colorIds: ["white"],
  id: "owl",
  original: { price: priceFixture(100), status: "available" },
  sectionIds: ["graphics"],
  size: { height: 40, width: 40 },
});
const works = [lake, sea, owl];

function query(asked: Partial<WorkFilters> = {}, changes: Partial<WorkListQuery> = {}) {
  const filters = Object.fromEntries(
    workFilterNames.map((name) => [name, asked[name] ?? []]),
  ) as unknown as WorkFilters;

  return { filters, page: 1, perPage: 10, sort: undefined, ...changes };
}

function ids(asked: Partial<WorkFilters>, changes: Partial<WorkListQuery> = {}) {
  return workListing(works, sections, query(asked, changes)).works.map(({ id }) => id);
}

describe("workListing: filters", () => {
  it("lists every work without a filter", () => {
    expect(ids({})).toEqual(["lake", "sea", "owl"]);
  });

  it("lists the works of a section and of its subsections", () => {
    expect(ids({ section: ["painting"] })).toEqual(["lake", "sea"]);
    expect(ids({ section: ["landscape"] })).toEqual(["lake"]);
  });

  it("lists the works with any value asked for in one filter, and passing every filter", () => {
    expect(ids({ color: ["blue", "white"] })).toEqual(["lake", "sea", "owl"]);
    expect(ids({ color: ["white"], section: ["painting"] })).toEqual(["sea"]);
  });

  it("filters by what the works do not store: size and orientation", () => {
    expect(ids({ size: ["large"] })).toEqual(["sea"]);
    expect(ids({ orientation: ["square"] })).toEqual(["owl"]);
    expect(ids({ orientation: ["horizontal"], size: ["medium"] })).toEqual(["lake"]);
  });

  it("lists nothing for a value no work has, such as an id deleted since", () => {
    expect(ids({ material: ["deleted"] })).toEqual([]);
  });
});

describe("workListing: order and pages", () => {
  it("sorts the works that pass the filters", () => {
    expect(ids({}, { sort: "price" })).toEqual(["owl", "lake", "sea"]);
    expect(ids({ saleStatus: ["available"] }, { sort: "-price" })).toEqual(["lake", "owl"]);
  });

  it("gives one page of the works and how many there are on every page", () => {
    const listing = workListing(works, sections, query({}, { page: 2, perPage: 2 }));

    expect(listing.works.map(({ id }) => id)).toEqual(["owl"]);
    expect(listing.total).toBe(3);
  });

  it("gives no works for a page past the last, with their total", () => {
    const listing = workListing(works, sections, query({}, { page: 3, perPage: 2 }));

    expect(listing.works).toEqual([]);
    expect(listing.total).toBe(3);
  });
});

describe("workListing: facets", () => {
  it("counts the works of each value", () => {
    const { facets } = workListing(works, sections, query());

    expect(facets.color).toEqual([
      { count: 2, value: "blue" },
      { count: 2, value: "white" },
    ]);
    expect(facets.section).toEqual([
      { count: 2, value: "painting" },
      { count: 1, value: "landscape" },
      { count: 1, value: "graphics" },
    ]);
  });

  it("counts a value by the other filters only, so values of one filter add up", () => {
    const { facets } = workListing(
      works,
      sections,
      query({ color: ["blue"], saleStatus: ["available"] }),
    );

    expect(facets.color).toEqual([
      { count: 1, value: "blue" },
      { count: 1, value: "white" },
    ]);
    expect(facets.saleStatus).toEqual([
      { count: 1, value: "available" },
      { count: 1, value: "sold" },
    ]);
    // Graphics has a white work only, which the blue filter leaves out.
    expect(facets.section).toEqual([
      { count: 1, value: "painting" },
      { count: 1, value: "landscape" },
      { count: 0, value: "graphics" },
    ]);
  });

  it("keeps a value asked for that no work has, with 0", () => {
    const { facets } = workListing(works, sections, query({ material: ["deleted"] }));

    expect(facets.material).toEqual([{ count: 0, value: "deleted" }]);
  });

  it("gives each size class with the longer side of its works", () => {
    const { facets } = workListing(works, sections, query());

    expect(facets.size).toEqual([
      { count: 1, longerSide: { max: 100, min: 50 }, value: "medium" },
      { count: 1, longerSide: { max: null, min: 100 }, value: "large" },
      { count: 1, longerSide: { max: 50, min: null }, value: "small" },
    ]);
  });
});
