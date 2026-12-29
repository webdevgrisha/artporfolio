import { http, type Tagged } from "@/shared/api/http";

import { type GalleryPapers, galleryPapersSchema } from "../../model/galleryPapers";

/** Every paper with the ETag that a replacement of the list sends back. */
export function getGalleryPapers(): Promise<Tagged<GalleryPapers>> {
  return http.getWithETag({ path: "/gallery/papers", schema: galleryPapersSchema });
}
