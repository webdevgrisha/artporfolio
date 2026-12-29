import { z } from "zod";

import { listPhotoSchema, photoSchema } from "@/shared/api/photo";

/** The earliest year a work can be dated (backend/src/modules/gallery/works/schema.ts). */
export const minWorkYear = 1900;

/** The most sections and subsections one work may be in. */
export const maxWorkSections = 30;

/** The most materials one work may be made of. */
export const maxWorkMaterials = 10;

/** The most colors one work may have. */
export const maxWorkColors = 10;

/** The most palettes one work may have. */
export const maxWorkPalettes = 5;

/** The most process photos one work may have. */
export const maxWorkProcessPhotos = 20;

/**
 * What the work is made up of: one work, or a diptych or triptych, one work of two or three panels.
 * How many copies of it there are is not its format: an edition tells that.
 */
export const workFormats = ["single", "diptych", "triptych"] as const;

export type WorkFormat = (typeof workFormats)[number];

/** The longest name of the city a work was made in. */
export const maxWorkCityLength = 100;

/**
 * Whether a visitor can buy anything of the work: something is for sale, the original is reserved
 * for a buyer who has not paid yet, all is sold, or nothing is for sale. The server computes it from
 * the original, the edition and the prints.
 */
export const workSaleStatuses = ["available", "reserved", "sold", "notForSale"] as const;

export type WorkSaleStatus = (typeof workSaleStatuses)[number];

/**
 * How the original is sold: for sale, reserved or sold. An original that is not for sale, such as
 * one the artist keeps, is none.
 */
export const originalStatuses = ["available", "reserved", "sold"] as const;

export type OriginalStatus = (typeof originalStatuses)[number];

/** How many copies an edition may have: two at least, else it is the original. */
export const minEditionCopies = 2;
export const maxEditionCopies = 1_000;

/** The only currency a price is set in for now. */
export const workCurrencies = ["USD"] as const;

export type WorkCurrency = (typeof workCurrencies)[number];

/** The highest price in whole dollars. */
export const maxWorkPrice = 100_000_000;

/** A discount takes off a whole percent of the price, from 1 to 99. */
export const minWorkDiscount = 1;
export const maxWorkDiscount = 99;

/** The price of a work in whole units of its currency. */
const workPriceSchema = z.object({
  amount: z.number(),
  currency: z.enum(workCurrencies),
  /** The percent taken off the amount, or null for none. */
  discountPercent: z.number().nullable(),
  /** The amount after the discount, which the server computes. */
  finalAmount: z.number(),
});

export type WorkPrice = z.infer<typeof workPriceSchema>;

/** The original as it is sold; a sold one keeps the price it was sold for. */
const workOriginalSchema = z.object({
  status: z.enum(originalStatuses),
  /** Null for one sold on request. */
  price: workPriceSchema.nullable(),
});

export type WorkOriginal = z.infer<typeof workOriginalSchema>;

/**
 * The edition the work is, a linocut or a lithograph printed once in so many copies, each an
 * original: how many were printed, how many are left, and the price of each.
 */
const workEditionSchema = z.object({
  copies: z.number(),
  /** 0 once sold out. */
  quantity: z.number(),
  price: workPriceSchema,
});

export type WorkEdition = z.infer<typeof workEditionSchema>;

/** The largest side of a work in centimetres. */
export const maxWorkSide = 10_000;

/** The size of a work in centimetres; the site converts it for visitors who read inches. */
const workSizeSchema = z.object({
  width: z.number(),
  height: z.number(),
});

export type WorkSize = z.infer<typeof workSizeSchema>;

/** A size a print is made in on a paper: how many prints of it are left, and the price of each. */
const printSizeSchema = z.object({
  id: z.string(),
  /** In centimetres. */
  size: workSizeSchema,
  /** 0 once sold out. */
  quantity: z.number(),
  price: workPriceSchema,
});

export type PrintSize = z.infer<typeof printSizeSchema>;

/** A paper a print is made on, a gallery paper, with the sizes it is made in on it. */
const printPaperSchema = z.object({
  paperId: z.string(),
  /** In the order the site offers them. */
  sizes: z.array(printSizeSchema),
});

export type PrintPaper = z.infer<typeof printPaperSchema>;

/**
 * The print of a work, a resource of its own the work shows: the papers it is made on, in the
 * order the site offers them.
 */
export const workPrintSchema = z.object({
  /** Whether the site offers it; it does not follow its work. */
  published: z.boolean(),
  papers: z.array(printPaperSchema),
});

export type WorkPrint = z.infer<typeof workPrintSchema>;

/** A work of the gallery. */
export const galleryWorkSchema = z.object({
  id: z.string(),
  /** The name of the work in the address of its page on the site. */
  slug: z.string(),
  /** Whether the site shows the work; a hidden one is kept, as a draft or put aside. */
  published: z.boolean(),
  title: z.string(),
  description: z.string(),
  size: workSizeSchema,
  /** The year the work was finished. */
  year: z.number(),
  /** The month the work was finished, 1 for January. */
  month: z.number(),
  /** The country the work was made in, by its ISO 3166-1 alpha-2 code, or null for none. */
  country: z.string().nullable(),
  /** The city the work was made in; an empty string for none. */
  city: z.string(),
  photo: photoSchema,
  /** How the work was made, in the order the site shows them. */
  processPhotos: z.array(listPhotoSchema),
  /** How the work was made, in words, under the process photos; an empty string for none. */
  processDescription: z.string(),
  /** The ids of the sections and subsections the work is shown in. */
  sectionIds: z.array(z.string()),
  /** The ids of the materials the work is made of. */
  materialIds: z.array(z.string()),
  /** The ids of the colors a visitor finds the work by. */
  colorIds: z.array(z.string()),
  /** The ids of the palettes: the coloring of the work as a whole. */
  paletteIds: z.array(z.string()),
  /** The id of the collection the work was painted for, or null for a work on its own. */
  collectionId: z.string().nullable(),
  format: z.enum(workFormats),
  /** Computed by the server from the original, the edition and the prints. */
  saleStatus: z.enum(workSaleStatuses),
  /** Null when the original is not for sale. */
  original: workOriginalSchema.nullable(),
  /** Null for a work of one original; a work has an original or an edition, never both. */
  edition: workEditionSchema.nullable(),
  /** Null for a work without a print; the print is saved on its own (`galleryPrint`). */
  print: workPrintSchema.nullable(),
  /** When the work was created, ISO 8601. */
  createdAt: z.iso.datetime(),
  /** When the admin last saved the work, ISO 8601. */
  updatedAt: z.iso.datetime(),
});

export type GalleryWork = z.infer<typeof galleryWorkSchema>;

/**
 * A work in the list of works: everything but its description and its process, which only the page
 * of one work loads.
 */
const galleryWorkSummarySchema = galleryWorkSchema.omit({
  description: true,
  processDescription: true,
  processPhotos: true,
});

export type GalleryWorkSummary = z.infer<typeof galleryWorkSummarySchema>;

/** A page of the list of works. */
export const galleryWorksResponseSchema = z.object({
  /** In the order the site shows them: the latest first. */
  works: z.array(galleryWorkSummarySchema),
  /** The works on every page. */
  total: z.number().int().nonnegative(),
});
