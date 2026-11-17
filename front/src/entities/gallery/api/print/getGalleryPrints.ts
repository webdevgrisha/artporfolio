import { http } from "@/shared/api/http";

import { type GalleryPrint, galleryPrintsResponseSchema } from "../../model/galleryPrint";

/** The print of every work that has one. */
export async function getGalleryPrints(): Promise<GalleryPrint[]> {
  const { prints } = await http.get({
    path: "/gallery/prints",
    schema: galleryPrintsResponseSchema,
  });

  return prints;
}
