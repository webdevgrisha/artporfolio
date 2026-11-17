import { queryOptions } from "@tanstack/react-query";

import { getGalleryPapers } from "./getGalleryPapers";

/** Every paper with the ETag of the list. A save puts the saved list here. */
export const galleryPapersQuery = queryOptions({
  queryFn: () => getGalleryPapers(),
  queryKey: ["gallery", "papers"],
});
