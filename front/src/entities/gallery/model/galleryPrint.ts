import { z } from "zod";

import { workPrintSchema } from "./galleryWork";

// Mirror the server rules in backend/src/modules/gallery/prints/schema.ts.

/** The most prints of one size on one paper for sale at once. */
export const maxPrintQuantity = 1_000;

/** The most papers the print of one work may be on. */
export const maxPrintPapers = 10;

/** The most sizes a print may have on one paper. */
export const maxPrintSizes = 10;

/** The print of a work, named by the id of the work: a work has one print at most. */
export const galleryPrintSchema = workPrintSchema.extend({
  workId: z.string(),
});

export type GalleryPrint = z.infer<typeof galleryPrintSchema>;

export const galleryPrintsResponseSchema = z.object({
  /** By the id of their work. */
  prints: z.array(galleryPrintSchema),
});
