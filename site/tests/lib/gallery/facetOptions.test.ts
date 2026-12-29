import { describe, expect, it } from "vitest";

import { type FacetCounts, facetOptions } from "@/lib/gallery/facetOptions";
import { type FacetKey, facetKeys, parseGalleryQuery } from "@/lib/gallery/galleryQuery";

function counts(byKey: Partial<Record<FacetKey, Record<string, number>>>): FacetCounts {
  return Object.fromEntries(
    facetKeys.map((key) => [key, new Map(Object.entries(byKey[key] ?? {}))]),
  ) as FacetCounts;
}

function selection(query: string) {
  const parsed = parseGalleryQuery(new URLSearchParams(query));

  if (parsed === null) {
    throw new Error(`Not a gallery query: ${query}`);
  }

  return parsed.selection;
}

const none = Object.fromEntries(facetKeys.map((key) => [key, []])) as unknown as Record<
  FacetKey,
  { value: string; label: string }[]
>;

const values = {
  ...none,
  color: [
    { label: "Blue", swatch: "#0000ff", value: "blue" },
    { label: "Red", swatch: "#ff0000", value: "red" },
    { label: "White", swatch: "#ffffff", value: "white" },
  ],
  medium: [{ label: "Oil", value: "oil" }],
};

describe("facetOptions", () => {
  it("gives each value a work has its count and whether it is chosen, in the order of the page", () => {
    const facets = facetOptions(
      values,
      counts({ color: { blue: 1, white: 0 }, medium: { oil: 2 } }),
      selection("color=blue"),
    );

    expect(facets).toEqual([
      {
        key: "medium",
        options: [{ checked: false, count: 2, label: "Oil", value: "oil" }],
      },
      {
        key: "color",
        options: [
          { checked: true, count: 1, label: "Blue", swatch: "#0000ff", value: "blue" },
          { checked: false, count: 0, label: "White", swatch: "#ffffff", value: "white" },
        ],
      },
    ]);
  });

  it("keeps a value no work has while it is chosen, and leaves out a filter without values", () => {
    const facets = facetOptions(values, counts({}), selection("color=red"));

    expect(facets).toEqual([
      {
        key: "color",
        options: [{ checked: true, count: 0, label: "Red", swatch: "#ff0000", value: "red" }],
      },
    ]);
  });
});
