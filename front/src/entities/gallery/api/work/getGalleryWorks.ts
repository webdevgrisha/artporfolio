import { getEveryPage } from "@/shared/api/getEveryPage";

import { type GalleryWorkSummary, galleryWorksResponseSchema } from "../../model/galleryWork";

/** Every work by its summary, in the order the site shows them. */
export function getGalleryWorks(): Promise<GalleryWorkSummary[]> {
  return getEveryPage({
    items: (page) => page.works,
    path: "/gallery/works",
    schema: galleryWorksResponseSchema,
  });
}
