import { z } from "zod";

import { photoSchema } from "@/lib/api/image";

/** How many works a work is: one, two or three panels, or a set, such as prints of one original. */
export const workFormats = ["single", "diptych", "triptych", "set"] as const;

/**
 * Whether anything of a work can be bought: its original or a print; else whether the original is
 * reserved or sold, or nothing is offered. The API computes it from the original and the prints.
 */
export const saleStatuses = ["available", "reserved", "sold", "notForSale"] as const;

/** What of a work can be bought: the original, or a print of it on a sheet. */
export const workOffers = ["original", "print"] as const;

export type WorkOffer = (typeof workOffers)[number];

/** Width and height, in centimetres or in inches. */
const sizeSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
});

/** The price in one currency, in whole units. */
const amountsSchema = z.object({
  amount: z.number(),
  /** After the discount; the same as `amount` without one. */
  finalAmount: z.number(),
});

/** The price of a work: set in dollars, and in every other currency in use by the rates. */
const priceSchema = amountsSchema.extend({
  currency: z.string(),
  /** Percent taken off every price, or null for none. */
  discountPercent: z.number().nullable(),
  /** By currency code. */
  prices: z.record(z.string(), amountsSchema),
});

/** The original as it is sold; a work whose original is not for sale has none. */
const originalSchema = z.object({
  status: z.enum(["available", "reserved", "sold"]),
  /** Null for one sold on request, and for one that cannot be bought now: its price is private. */
  price: priceSchema.nullable(),
});

/** The prints of a work on a sheet. */
const printSchema = z.object({
  /** How many are left; 0 once sold out. */
  quantity: z.number().int().nonnegative(),
  /** Null once sold out. */
  price: priceSchema.nullable(),
});

/** A work in the list of works, with its texts in the language of the page. */
const workSummarySchema = z.object({
  id: z.string(),
  /** Its name in a link to its page, the same in every language; it never changes. */
  slug: z.string(),
  title: z.string(),
  photo: photoSchema,
  /** In centimetres, as the artist measured it. */
  size: sizeSchema,
  sizeInches: sizeSchema,
  year: z.number().int(),
  /** 1 for January. */
  month: z.number().int(),
  /** ISO 3166-1 alpha-2, or null for none. */
  country: z.string().nullable(),
  /** "" for none. */
  city: z.string(),
  /** Sections and subsections, by id. */
  sectionIds: z.array(z.string()),
  materialIds: z.array(z.string()),
  colorIds: z.array(z.string()),
  paletteIds: z.array(z.string()),
  /** The collection, or series, the work was painted for, or null for a work on its own. */
  collectionId: z.string().nullable(),
  format: z.enum(workFormats),
  /** How many works a set has; null for any other format. */
  partCount: z.number().int().nullable(),
  saleStatus: z.enum(saleStatuses),
  /** Null when the original is not for sale. */
  original: originalSchema.nullable(),
  /** Null for a work without prints. */
  print: printSchema.nullable(),
});

/** A value of a filter with the number of works it would list with the other filters. */
const facetValueSchema = z.object({ value: z.string(), count: z.number().int().nonnegative() });

/**
 * The values of each filter of the list of works: those the published works have, and those asked
 * for, each counted by the other filters. A size class has the longer side of its works, in
 * centimetres, over `min` and up to `max`.
 */
const workFacetsSchema = z.object({
  section: z.array(facetValueSchema),
  material: z.array(facetValueSchema),
  color: z.array(facetValueSchema),
  palette: z.array(facetValueSchema),
  format: z.array(facetValueSchema),
  saleStatus: z.array(facetValueSchema),
  size: z.array(
    facetValueSchema.extend({
      longerSide: z.object({ min: z.number().nullable(), max: z.number().nullable() }),
    }),
  ),
  orientation: z.array(facetValueSchema),
});

/** A page of the published works as `GET /api/gallery/works` returns it, the latest first. */
export const worksSchema = z.object({
  works: z.array(workSummarySchema),
  /** The works that pass the filters asked for, on every page. */
  total: z.number().int().nonnegative(),
  facets: workFacetsSchema,
});

/** One work as `GET /api/gallery/works/by-slug/:slug` returns it. */
export const workSchema = workSummarySchema.extend({
  /** Plain text; paragraphs are separated by a blank line. */
  description: z.string(),
  /** In order; empty when there are none. */
  processPhotos: z.array(photoSchema),
  /** How the work was made, in words, as the description; "" for none. */
  processDescription: z.string(),
});

/** The text above the works, as `GET /api/gallery/intro` returns it; "" until the artist writes one. */
export const galleryIntroSchema = z.object({
  text: z.string(),
});

/** An item of a list a work refers to by id, such as a material. */
const titledSchema = z.object({
  id: z.string(),
  title: z.string(),
});

/** The sections, each with its subsections, as `GET /api/gallery/sections` returns them. */
export const sectionsSchema = z.object({
  sections: z.array(titledSchema.extend({ subsections: z.array(titledSchema) })),
});

/** As `GET /api/gallery/materials` returns them. */
export const materialsSchema = z.object({
  materials: z.array(titledSchema),
});

/** As `GET /api/gallery/colors` returns them, each with its swatch. */
export const colorsSchema = z.object({
  colors: z.array(titledSchema.extend({ hex: z.string() })),
});

/**
 * As `GET /api/gallery/collections` returns them, with what the site needs of each: the title a
 * work names its collection by.
 */
export const collectionsSchema = z.object({
  collections: z.array(titledSchema),
});

/** As `GET /api/gallery/palettes` returns them. */
export const palettesSchema = z.object({
  palettes: z.array(titledSchema),
});

export type WorkSummary = z.infer<typeof workSummarySchema>;
export type WorkFacets = z.infer<typeof workFacetsSchema>;
export type Work = z.infer<typeof workSchema>;
export type WorkPrice = z.infer<typeof priceSchema>;
export type WorkFormat = (typeof workFormats)[number];
export type Section = z.infer<typeof sectionsSchema>["sections"][number];
export type Titled = z.infer<typeof titledSchema>;
export type Color = z.infer<typeof colorsSchema>["colors"][number];
