import { describe, expect, it } from "vitest";

import type { WorkFacets } from "@/lib/api/gallery";
import { parseGalleryQuery } from "@/lib/gallery/galleryQuery";
import { facetCounts, worksQuery } from "@/lib/gallery/worksQuery";

function galleryQuery(search: string) {
  const parsed = parseGalleryQuery(new URLSearchParams(search));

  if (parsed === null) {
    throw new Error(`Not a gallery query: ${search}`);
  }

  return parsed;
}

describe("worksQuery", () => {
  it("asks the API for the first page of the gallery in its own order", () => {
    expect(worksQuery(galleryQuery("")).toString()).toBe("page=1&perPage=12");
  });

  it("names each filter and order as the API does, keeping the values", () => {
    const query = worksQuery(
      galleryQuery("availability=available&genre=a&genre=b&medium=m&sort=price-desc&page=2"),
    );

    expect(query.getAll("saleStatus")).toEqual(["available"]);
    expect(query.getAll("section")).toEqual(["a", "b"]);
    expect(query.getAll("material")).toEqual(["m"]);
    expect(query.get("sort")).toBe("-price");
    expect(query.get("page")).toBe("2");
  });

  it("sorts by price as the API does, up and down", () => {
    expect(worksQuery(galleryQuery("sort=price-asc")).get("sort")).toBe("price");
  });
});

describe("facetCounts", () => {
  it("gives the counts of the API by the filters of the gallery", () => {
    const none = { color: [], format: [], material: [], orientation: [], palette: [], size: [] };
    const facets: WorkFacets = {
      ...none,
      saleStatus: [
        { count: 3, value: "available" },
        { count: 1, value: "sold" },
      ],
      section: [{ count: 2, value: "painting" }],
    };
    const counts = facetCounts(facets);

    expect(counts.availability.get("available")).toBe(3);
    expect(counts.genre).toEqual(new Map([["painting", 2]]));
    expect(counts.medium.size).toBe(0);
  });
});
