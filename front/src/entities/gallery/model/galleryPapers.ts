import { z } from "zod";

/** The most papers the gallery may have (backend/src/modules/gallery/papers/schema.ts). */
export const maxPapers = 50;

const galleryPaperSchema = z.object({
  id: z.string(),
  title: z.string(),
});

export type GalleryPaper = z.infer<typeof galleryPaperSchema>;

/** Every paper prints are made on, sorted by title; there are none until they are first saved. */
export const galleryPapersSchema = z
  .object({ papers: z.array(galleryPaperSchema) })
  .transform(({ papers }) => papers);

export type GalleryPapers = z.infer<typeof galleryPapersSchema>;
