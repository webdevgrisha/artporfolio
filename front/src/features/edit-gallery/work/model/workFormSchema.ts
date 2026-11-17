import { z } from "zod";

import {
  maxWorkCityLength,
  maxWorkColors,
  maxWorkMaterials,
  maxWorkPalettes,
  maxWorkProcessPhotos,
  maxWorkSections,
  originalStatuses,
  workFormats,
} from "@/entities/gallery";
import { photoFieldsShape, refinePhoto } from "@/shared/lib/photoForm";
import { photoListRowsSchema } from "@/shared/lib/photoListForm";
import { yearSchema } from "../../model/yearField";
import { printPaperRowSchema } from "./printPaperRow";
import {
  refineEdition,
  refineMonth,
  refineOriginalPrice,
  refinePrint,
} from "./workFormRefinements";
import { workSaleKinds } from "./workSaleKind";
import { sideSchema } from "./workSide";

// Mirror the server rules in backend/src/modules/gallery/works/schema.ts.
export const workMaxLengths = {
  description: 2_000,
  processDescription: 2_000,
  city: maxWorkCityLength,
  title: 100,
} as const;

export const workFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Введите название")
      .max(workMaxLengths.title, `Не длиннее ${String(workMaxLengths.title)} символов`),
    description: z
      .string()
      .trim()
      .min(1, "Введите описание")
      .max(workMaxLengths.description, `Не длиннее ${String(workMaxLengths.description)} символов`),
    width: sideSchema,
    height: sideSchema,
    /** The number of the month, «1» for January; empty until one is chosen. */
    month: z.string().min(1, "Выберите месяц"),
    year: yearSchema,
    /** The code of the country the work was made in; empty for none. */
    country: z.string(),
    /** The city the work was made in; may be empty. */
    city: z
      .string()
      .trim()
      .max(workMaxLengths.city, `Не длиннее ${String(workMaxLengths.city)} символов`),
    ...photoFieldsShape,
    /**
     * The process photos, in the order the site shows them. `PhotoListField` edits the list in the
     * `photos` field.
     */
    photos: photoListRowsSchema(maxWorkProcessPhotos),
    /** How the work was made, in words, under the process photos; may be empty. */
    processDescription: z
      .string()
      .trim()
      .max(
        workMaxLengths.processDescription,
        `Не длиннее ${String(workMaxLengths.processDescription)} символов`,
      ),
    /** The sections and subsections, by id. */
    sectionIds: z
      .array(z.string())
      .min(1, "Выберите хотя бы один раздел")
      .max(maxWorkSections, `Не больше ${String(maxWorkSections)} разделов`),
    /** The materials, by id. */
    materialIds: z
      .array(z.string())
      .min(1, "Выберите хотя бы один материал")
      .max(maxWorkMaterials, `Не больше ${String(maxWorkMaterials)} материалов`),
    /** The colors, by id. */
    colorIds: z
      .array(z.string())
      .min(1, "Выберите хотя бы один цвет")
      .max(maxWorkColors, `Не больше ${String(maxWorkColors)} цветов`),
    /** The palettes, by id. */
    paletteIds: z
      .array(z.string())
      .min(1, "Выберите хотя бы одну палитру")
      .max(maxWorkPalettes, `Не больше ${String(maxWorkPalettes)} палитр`),
    /** Whether the site shows the work. */
    published: z.boolean(),
    /** The id of the collection; empty for a work on its own. */
    collectionId: z.string(),
    format: z.enum(workFormats),
    /** Whether the work is sold, as its original or as an edition. */
    saleKind: z.enum(workSaleKinds),
    /** How the original is sold; kept, unsaved, while the work is not sold as an original. */
    originalStatus: z.enum(originalStatuses),
    /** The price of the original in whole dollars, as typed; empty for one sold on request. */
    originalPrice: z.string(),
    /** The percent taken off the price of the original, as typed; empty for none. */
    originalDiscount: z.string(),
    /** How many copies the edition has, as typed. */
    editionCopies: z.string(),
    /** How many copies of the edition are left, as typed; 0 once sold out. */
    editionQuantity: z.string(),
    /** The price of each copy in whole dollars, as typed. */
    editionPrice: z.string(),
    /** The percent taken off the price of a copy, as typed; empty for none. */
    editionDiscount: z.string(),
    /** Whether prints of the work on paper are sold; an edition has none. */
    hasPrint: z.boolean(),
    /** The width of the prints in centimetres, as typed: the same on every paper. */
    printWidth: z.string(),
    /** The height of the prints in centimetres, as typed. */
    printHeight: z.string(),
    /** The papers the prints are on, in the order the site offers them; one at least. */
    printPapers: z.array(printPaperRowSchema),
  })
  // A work is shown by its photo, so it cannot be removed, only replaced.
  .superRefine(refinePhoto)
  .superRefine(refineMonth)
  .superRefine(refineOriginalPrice)
  .superRefine(refineEdition)
  .superRefine(refinePrint);

export type WorkFormValues = z.infer<typeof workFormSchema>;
