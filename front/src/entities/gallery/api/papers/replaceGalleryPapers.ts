import { http, type Tagged } from "@/shared/api/http";

import { type GalleryPapers, galleryPapersSchema } from "../../model/galleryPapers";

interface ReplaceGalleryPapersParams {
  /** The ETag of the papers the new list was made from. */
  etag: string;
  /** In any order: the server sorts them by title. A saved paper left out is deleted. */
  papers: GalleryPapers;
}

/**
 * Replaces every paper and returns them as saved (trimmed, sorted by title) with their new ETag.
 * Rejected with 412 when they have changed since `etag` was read, for example in another tab.
 */
export function replaceGalleryPapers({
  etag,
  papers,
}: ReplaceGalleryPapersParams): Promise<Tagged<GalleryPapers>> {
  return http.putIfMatch({
    path: "/gallery/papers",
    body: { papers },
    etag,
    schema: galleryPapersSchema,
  });
}
