import { http, type Tagged } from "@/shared/api/http";

import { type GalleryPrint, galleryPrintSchema } from "../../model/galleryPrint";
import type { GalleryPrintBody } from "./galleryPrintBody";
import { printApiPath } from "./printApiPath";

interface CreateGalleryPrintParams {
  body: GalleryPrintBody;
  /** The work the print is of, which names it. */
  id: string;
}

/**
 * Creates the print of the work `id` and returns it as saved with its ETag. Rejected with 412 when
 * the work has a print, for example created by an earlier try whose response was lost, and with
 * 422 when the work or a paper no longer exists.
 */
export function createGalleryPrint({
  body,
  id,
}: CreateGalleryPrintParams): Promise<Tagged<GalleryPrint>> {
  return http.putIfNoneMatch({ path: printApiPath(id), body, schema: galleryPrintSchema });
}
