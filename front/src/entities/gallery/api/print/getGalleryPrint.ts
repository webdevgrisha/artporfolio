import { http, type Tagged } from "@/shared/api/http";

import { type GalleryPrint, galleryPrintSchema } from "../../model/galleryPrint";
import { printApiPath } from "./printApiPath";

/** The print of the work with its ETag, which a change of it sends back. */
export function getGalleryPrint(workId: string): Promise<Tagged<GalleryPrint>> {
  return http.getWithETag({ path: printApiPath(workId), schema: galleryPrintSchema });
}
