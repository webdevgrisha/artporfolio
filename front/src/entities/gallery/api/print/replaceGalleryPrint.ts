import { http, type Tagged } from "@/shared/api/http";

import { type GalleryPrint, galleryPrintSchema } from "../../model/galleryPrint";
import type { GalleryPrintBody } from "./galleryPrintBody";
import { printApiPath } from "./printApiPath";

interface ReplaceGalleryPrintParams {
  body: GalleryPrintBody;
  /** The ETag of the print the new one was made from. */
  etag: string;
  workId: string;
}

/**
 * Replaces the print, all its papers and sizes at once, and returns it as saved with its new ETag.
 * Rejected with 412 when the print has changed since `etag` was read, with 404 when it was
 * deleted, with its work too, and with 422 when a paper no longer exists.
 */
export function replaceGalleryPrint({
  body,
  etag,
  workId,
}: ReplaceGalleryPrintParams): Promise<Tagged<GalleryPrint>> {
  return http.putIfMatch({ path: printApiPath(workId), body, etag, schema: galleryPrintSchema });
}
