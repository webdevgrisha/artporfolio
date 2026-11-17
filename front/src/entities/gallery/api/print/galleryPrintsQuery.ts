import { queryOptions } from "@tanstack/react-query";

import { galleryPrintsQueryKey } from "./galleryPrintsQueryKey";
import { getGalleryPrints } from "./getGalleryPrints";

/** The print of every work that has one. */
export const galleryPrintsQuery = queryOptions({
  queryFn: () => getGalleryPrints(),
  queryKey: [...galleryPrintsQueryKey, "list"],
});
