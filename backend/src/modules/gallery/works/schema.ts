import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { discountedAmount } from "#modules/currencies/discounted-amount";
import type { WorkFacets } from "#modules/gallery/works/facets";
import { latestToday } from "#shared/dates/latest-today";
import { countryCodes } from "#shared/geo/countries";
import { type Photo, photoBodySchema, storedPhotoSchema } from "#shared/images/photo";
import {
  type ListPhoto,
  photoListBodySchema,
  storedListPhotoSchema,
} from "#shared/images/photo-list";

/** The earliest year a work can be dated. */
export const minWorkYear = 1900;

/** The most sections and subsections one work may be in. */
export const maxWorkSections = 30;

/** The most materials one work may be made of. */
export const maxWorkMaterials = 10;

/** The most colors one work may have. */
export const maxWorkColors = 10;

/** The most palettes one work may have. */
export const maxWorkPalettes = 5;

/** The most process photos one work may have; raise it when the artist needs more. */
export const maxWorkProcessPhotos = 20;

/**
 * What the work is made up of: one work, or a diptych or triptych, one work of two or three panels.
 * How many copies of it there are is not its format: an edition tells that.
 */
export const workFormats = ["single", "diptych", "triptych"] as const;

/** The longest name of the city a work was made in. */
export const maxWorkCityLength = 100;

/**
 * Whether a visitor can buy anything of the work, as the gallery filters it: something is for sale,
 * the original is reserved for a buyer who has not paid yet, all is sold, or nothing is for sale,
 * such as a work the artist keeps without prints. Not stored: it follows from the original, the
 * edition and the prints (saleStatusOf).
 */
export const workSaleStatuses = ["available", "reserved", "sold", "notForSale"] as const;

/**
 * How the original of a work is sold: it is for sale, reserved for a buyer who has not paid yet, or
 * sold. An original that is not for sale, such as one the artist keeps, is none.
 */
export const originalStatuses = ["available", "reserved", "sold"] as const;

/**
 * What a visitor can buy of a work: the original, one of a kind, or a print of it on a paper, of
 * which there may be many.
 */
export const workOffers = ["original", "print"] as const;

/**
 * The most prints of a work on one paper for sale at once: well above any run, low enough to catch
 * a typo.
 */
export const maxPrintQuantity = 1_000;

/** The most papers the prints of one work may be on: as many as the materials of a work. */
export const maxPrintPapers = 10;

/**
 * How many copies an edition may have: two at least, else it is the original, and at most well
 * above any linocut or lithograph, low enough to catch a typo.
 */
export const minEditionCopies = 2;
export const maxEditionCopies = 1_000;

/** The only currency a price is set in for now; the site will show other currencies converted. */
export const workCurrencies = ["USD"] as const;

/** The highest price in whole units of its currency: well above any work, low enough to catch a typo. */
export const maxWorkPrice = 100_000_000;

/** A discount takes off a whole percent of the price: at least 1, and never the whole price. */
export const minWorkDiscount = 1;
export const maxWorkDiscount = 99;

/** The largest side in centimetres: well above any painting, low enough to catch a typo. */
export const maxWorkSide = 10_000;

const workIdSchema = z.uuid();

/** The path parameters of a request about one work. */
export const workParamsSchema = z.object({
  id: workIdSchema,
});

/** The path parameters of a request about the work with a slug, as the site names it. */
export const workSlugParamsSchema = z.object({
  slug: z.string().min(1).max(100),
});

/** A side of a work in centimetres, with at most two decimals, such as 29.7. */
const workSideSchema = z.number().positive().max(maxWorkSide).multipleOf(0.01);

/** The size of a work in centimetres, the only unit stored; the API adds the size in inches. */
const workSizeSchema = z.strictObject({
  width: workSideSchema,
  height: workSideSchema,
});

/**
 * What the work costs, in whole units of the currency (dollars, without cents), and the percent
 * taken off it, if any. The price after the discount is not sent: the API computes it, and it is
 * never 0, which would make the work free.
 */
const workPriceBodySchema = z
  .strictObject({
    amount: z.number().int().min(1).max(maxWorkPrice),
    currency: z.enum(workCurrencies),
    discountPercent: z.number().int().min(minWorkDiscount).max(maxWorkDiscount).nullable(),
  })
  .refine(({ amount, discountPercent }) => discountedAmount(amount, discountPercent) >= 1, {
    message: "The price after the discount is 0",
    path: ["discountPercent"],
  });

/**
 * The original as it is sold. A sold original keeps the price it was sold for; one for sale without
 * a price is sold on request.
 */
const workOriginalBodySchema = z.strictObject({
  status: z.enum(originalStatuses),
  price: workPriceBodySchema.nullable(),
});

/**
 * The edition the work is: a linocut, a lithograph or the like, printed once in `copies` copies and
 * never again, each of them an original. How many are left, 0 once sold out, which never exceeds
 * the copies; and the price of each.
 */
const workEditionBodySchema = z
  .strictObject({
    copies: z.number().int().min(minEditionCopies).max(maxEditionCopies),
    quantity: z.number().int().min(0),
    price: workPriceBodySchema,
  })
  .refine(({ copies, quantity }) => quantity <= copies, {
    message: "More copies are left than the edition has",
    path: ["quantity"],
  });

/**
 * A paper the work is printed on, by its id in the gallery papers: how many prints on it are left, 0
 * once sold out, and the price of each. Printing more on the same paper raises the quantity.
 */
const printPaperBodySchema = z.strictObject({
  paperId: z.uuid(),
  quantity: z.number().int().min(0).max(maxPrintQuantity),
  price: workPriceBodySchema,
});

/**
 * The prints of the work: their size, the same on every paper and not the size of the work, and the
 * papers they are on, at least one, each named once, in the order the site offers them.
 */
const workPrintBodySchema = z.strictObject({
  size: workSizeSchema,
  papers: z
    .array(printPaperBodySchema)
    .min(1)
    .max(maxPrintPapers)
    .refine(
      (papers) => new Set(papers.map(({ paperId }) => paperId)).size === papers.length,
      "Each paper must appear once",
    ),
});

/** Ids of the items of a gallery list a work refers to, at least one, each named once. */
function referenceIdsSchema(max: number) {
  return z
    .array(z.uuid())
    .min(1)
    .max(max)
    .refine((ids) => new Set(ids).size === ids.length, "Each id must appear once");
}

/** Whether the month of the year has not come yet in any time zone. */
function isFutureMonth(year: number, month: number): boolean {
  const today = latestToday();

  return year > today.year || (year === today.year && month > today.month);
}

/** A work as the client sends it, to create one or to replace a saved one. Every field is sent. */
export const workBodySchema = z
  .strictObject({
    /** Whether the site shows the work; a hidden one is kept, as a draft or put aside. */
    published: z.boolean(),
    /** The name in the gallery, so it cannot be empty. */
    title: z.string().trim().min(1).max(100),
    /**
     * What the work is about, which the visitor reads beside it. Plain text: no HTML or Markdown.
     * Paragraphs are separated by a blank line.
     */
    description: z.string().trim().min(1).max(2_000),
    size: workSizeSchema,
    /** A work is dated by the month it was finished, which cannot be in the future. */
    year: z.number().int().min(minWorkYear),
    /** 1 for January. */
    month: z.number().int().min(1).max(12),
    /** The country the work was made in, by its ISO 3166-1 alpha-2 code, or null for none. */
    country: z.enum(countryCodes).nullable(),
    /** The city the work was made in, as it is written in Russian; an empty string for none. */
    city: z.string().trim().max(maxWorkCityLength),
    photo: photoBodySchema,
    /** How the work was made, in the order the site shows them; a saved photo left out is deleted. */
    processPhotos: photoListBodySchema(maxWorkProcessPhotos),
    /**
     * How the work was made, which the visitor reads under the process photos; an empty string for
     * none. Plain text, its paragraphs separated by a blank line, as the description.
     */
    processDescription: z.string().trim().max(2_000),
    /**
     * The sections and subsections the work is shown in, by id; at least one, so a visitor finds
     * it. A subsection is named alone: the site shows its works in its section too.
     */
    sectionIds: referenceIdsSchema(maxWorkSections),
    /**
     * What the work is made of, by the ids of the gallery materials, in the order its label names
     * them, «Холст, масло»; at least one.
     */
    materialIds: referenceIdsSchema(maxWorkMaterials),
    /**
     * The colors a visitor finds the work by, by the ids of the gallery colors; at least one. A
     * black-and-white work has both black and white.
     */
    colorIds: referenceIdsSchema(maxWorkColors),
    /** The coloring of the work as a whole, by the ids of the gallery palettes; at least one. */
    paletteIds: referenceIdsSchema(maxWorkPalettes),
    /** The collection the work was painted for, or null for a work on its own. */
    collectionId: z.uuid().nullable(),
    format: z.enum(workFormats),
    /** The original as it is sold, or null when it is not for sale. */
    original: workOriginalBodySchema.nullable(),
    /**
     * The edition the work is, or null for a work of one original. A work is sold as its original
     * or as an edition, never both: the copies of an edition are its originals.
     */
    edition: workEditionBodySchema.nullable(),
    /**
     * The prints for sale, or null for a work without prints. An edition has none: prints of it
     * would take the worth of its copies.
     */
    print: workPrintBodySchema.nullable(),
  })
  .refine(({ month, year }) => !isFutureMonth(year, month), {
    message: "The month cannot be in the future",
    path: ["month"],
  })
  .refine(({ edition, original }) => edition === null || original === null, {
    message: "A work is sold as its original or as an edition, not both",
    path: ["edition"],
  })
  .refine(({ edition, print }) => edition === null || print === null, {
    message: "An edition has no prints",
    path: ["print"],
  });

/** A price as stored: what the admin entered, nothing computed. */
const storedPriceSchema = z.object({
  amount: z.number(),
  currency: z.enum(workCurrencies),
  discountPercent: z.number().nullable(),
});

/**
 * A work as stored in Firestore, in its own document of the `galleryWorks` collection. Only the
 * shape is checked: the rules above apply when a work is saved, so tightening a rule later never
 * makes a saved work unreadable.
 */
export const storedWorkSchema = z.object({
  /** Its name in a link to its page on the site, made from the title when the work is created. */
  slug: z.string(),
  published: z.boolean(),
  title: z.string(),
  description: z.string(),
  size: z.object({ width: z.number(), height: z.number() }),
  year: z.number(),
  month: z.number(),
  country: z.string().nullable(),
  city: z.string(),
  photo: storedPhotoSchema,
  processPhotos: z.array(storedListPhotoSchema),
  processDescription: z.string(),
  /** May name a section deleted since; the API leaves such ids out. */
  sectionIds: z.array(z.string()),
  /** May name a material deleted since; the API leaves such ids out. */
  materialIds: z.array(z.string()),
  /** May name a color deleted since; the API leaves such ids out. */
  colorIds: z.array(z.string()),
  /** May name a palette deleted since; the API leaves such ids out. */
  paletteIds: z.array(z.string()),
  /** Always a saved collection: deleting a collection takes its works out of it. */
  collectionId: z.string().nullable(),
  format: z.enum(workFormats),
  original: z
    .object({
      status: z.enum(originalStatuses),
      price: storedPriceSchema.nullable(),
    })
    .nullable(),
  edition: z
    .object({
      copies: z.number(),
      quantity: z.number(),
      price: storedPriceSchema,
    })
    .nullable(),
  print: z
    .object({
      size: z.object({ width: z.number(), height: z.number() }),
      /** May name a paper deleted since; the API leaves such papers out. */
      papers: z.array(
        z.object({
          paperId: z.string(),
          quantity: z.number(),
          price: storedPriceSchema,
        }),
      ),
    })
    .nullable(),
  /** Set by the server when the work is created. */
  createdAt: z.instanceof(Timestamp),
  /** Set by the server whenever the admin saves the work. */
  updatedAt: z.instanceof(Timestamp),
});

export type WorkParams = z.infer<typeof workParamsSchema>;
export type WorkSlugParams = z.infer<typeof workSlugParamsSchema>;
export type WorkBody = z.infer<typeof workBodySchema>;
export type StoredWork = z.infer<typeof storedWorkSchema>;
export type StoredPrice = z.infer<typeof storedPriceSchema>;
export type StoredPrint = NonNullable<StoredWork["print"]>;
export type WorkSaleStatus = (typeof workSaleStatuses)[number];
export type WorkOffer = (typeof workOffers)[number];

/** The price of a work in a currency other than the one it is set in. */
export interface CurrencyPrice {
  /** By the rate, rounded up to a step. */
  amount: number;
  /** The amount after the same percent as the price in dollars. */
  finalAmount: number;
}

/** The price of a work as the API returns it. */
export interface WorkPrice {
  /** In whole units of the currency, before the discount. */
  amount: number;
  currency: (typeof workCurrencies)[number];
  discountPercent: number | null;
  /** The amount after the discount, rounded to a whole unit; computed, not stored. */
  finalAmount: number;
  /** The price in every other currency in use, by currency code; computed, not stored. */
  prices: Record<string, CurrencyPrice>;
}

/** The original of a work as the API returns it. */
export interface WorkOriginal {
  status: (typeof originalStatuses)[number];
  /** Null for one sold on request, and for a visitor, for one that cannot be bought now. */
  price: WorkPrice | null;
}

/** The edition of a work as the API returns it. */
export interface WorkEdition {
  /** How many copies were printed, once. */
  copies: number;
  /** How many are left; 0 once sold out. */
  quantity: number;
  /** The price of each; null for a visitor once they are sold out. */
  price: WorkPrice | null;
}

/** A paper the prints of a work are on, as the API returns it. */
export interface PrintPaper {
  /** Its id in the gallery papers. */
  paperId: string;
  /** How many prints on it are left; 0 once sold out. */
  quantity: number;
  /** The price of each; null for a visitor once they are sold out. */
  price: WorkPrice | null;
}

/** The prints of a work as the API returns them. */
export interface WorkPrint {
  /** In centimetres, the same on every paper. */
  size: { width: number; height: number };
  /** The same size in inches; computed, not stored. */
  sizeInches: { width: number; height: number };
  /** In the order the site offers them; a deleted paper is left out. */
  papers: PrintPaper[];
}

/** A work as the API returns it. */
export interface Work {
  id: string;
  /**
   * Its name in a link to its page on the site, such as `/en/gallery/strekoza`: made from the title
   * when the work is created, the same in every language; it never changes.
   */
  slug: string;
  /** Whether the site shows the work. */
  published: boolean;
  title: string;
  description: string;
  /** In centimetres. */
  size: { width: number; height: number };
  /** The same size in inches, computed from the centimetres for the site; not stored. */
  sizeInches: { width: number; height: number };
  year: number;
  /** 1 for January. */
  month: number;
  /** The country the work was made in, by its ISO 3166-1 alpha-2 code, or null for none. */
  country: string | null;
  /** The city the work was made in; an empty string for none. */
  city: string;
  photo: Photo;
  /** In the order the site shows them. */
  processPhotos: ListPhoto[];
  /** How the work was made, in words; an empty string for none. */
  processDescription: string;
  /** The sections and subsections the work is shown in; a deleted one is left out. */
  sectionIds: string[];
  /** The materials the work is made of; a deleted one is left out. */
  materialIds: string[];
  /** The colors of the work; a deleted one is left out. */
  colorIds: string[];
  /** The palettes of the work; a deleted one is left out. */
  paletteIds: string[];
  /** Null for a work on its own. */
  collectionId: string | null;
  format: (typeof workFormats)[number];
  /** Computed from the original, the edition and the prints; not stored. */
  saleStatus: WorkSaleStatus;
  /** Null when the original is not for sale. */
  original: WorkOriginal | null;
  /** Null for a work of one original. */
  edition: WorkEdition | null;
  /** Null for a work without prints. */
  print: WorkPrint | null;
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601. */
  updatedAt: string;
}

/**
 * A work in the list of works: everything but its description and its process, the heavy parts that
 * only the page of one work needs. A list of many works stays light.
 */
export type WorkSummary = Omit<Work, "description" | "processDescription" | "processPhotos">;

/** A page of the list of works: the works that pass the filters asked for, in the order asked for. */
export interface WorksResponse {
  /** Without a sort, in the order the site shows them: the latest first. */
  works: WorkSummary[];
  /** The works that pass the filters, on every page. */
  total: number;
  /** The values of each filter, counted over every work the reader sees. */
  facets: WorkFacets;
}

/** How the works use one item of a gallery list, such as a material or a section. */
export interface ItemUsage {
  /** The works that name the item, or for a section, the section or any of its subsections. */
  count: number;
  /** Of those, the works that name nothing else of the list: removing the item leaves them none. */
  onlyCount: number;
}

/** How the works use each item of each gallery list a work names, by the id of the item. */
export interface WorkUsage {
  sections: Record<string, ItemUsage>;
  materials: Record<string, ItemUsage>;
  colors: Record<string, ItemUsage>;
  palettes: Record<string, ItemUsage>;
  /** The papers the prints of the works are on. */
  papers: Record<string, ItemUsage>;
}
