import { describe, expect, it } from "vitest";

import type { Work } from "@/lib/api/gallery";
import { artworkData, jsonLd } from "@/lib/seo/artworkData";

import { priceFixture, workFixture } from "../gallery/workFixture";

function work(changes: Partial<Work> = {}): Work {
  return {
    ...workFixture({ month: 3, title: "Слон", year: 2024 }),
    description: "",
    processDescription: "",
    processPhotos: [],
    ...changes,
  };
}

const context = {
  description: "Слон на закате.",
  languageTag: "ru",
  medium: "Холст, масло",
  place: "Варшава, Польша",
  url: "https://example.com/ru/gallery/slon",
};

describe("artworkData", () => {
  it("describes the work with its artist, date, medium, place and size in centimetres", () => {
    expect(artworkData(work(), context)).toMatchObject({
      "@type": "VisualArtwork",
      artMedium: "Холст, масло",
      creator: { "@type": "Person", name: "Anastasia Turkevich" },
      dateCreated: "2024-03",
      height: { unitCode: "CMT", value: 60 },
      image: "https://example.com/600.webp",
      locationCreated: { "@type": "Place", name: "Варшава, Польша" },
      name: "Слон",
      width: { unitCode: "CMT", value: 80 },
    });
  });

  it("offers the original and a print on sale, each at its price after the discount", () => {
    const data = artworkData(
      work({
        original: { price: priceFixture(400, 25), status: "available" },
        print: { price: priceFixture(40), quantity: 5 },
      }),
      context,
    );
    const offer = {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      url: context.url,
    };

    expect(data["@type"]).toEqual(["VisualArtwork", "Product"]);
    expect(data.offers).toEqual([
      { ...offer, price: 300, priceCurrency: "USD" },
      { ...offer, price: 40, priceCurrency: "USD" },
    ]);
  });

  it("offers nothing without a price, or of what cannot be bought", () => {
    expect(artworkData(work(), context)).not.toHaveProperty("offers");
    expect(
      artworkData(
        work({
          original: { price: null, status: "reserved" },
          print: { price: null, quantity: 0 },
          saleStatus: "reserved",
        }),
        context,
      ),
    ).not.toHaveProperty("offers");
  });

  it("leaves out what is not known", () => {
    const data = artworkData(work(), {
      ...context,
      description: undefined,
      medium: null,
      place: null,
    });

    expect(data).not.toHaveProperty("description");
    expect(data).not.toHaveProperty("artMedium");
    expect(data).not.toHaveProperty("locationCreated");
  });
});

describe("jsonLd", () => {
  it("escapes what could end the script", () => {
    expect(jsonLd({ name: "</script><b>" })).toBe('{"name":"\\u003c/script>\\u003cb>"}');
  });
});
