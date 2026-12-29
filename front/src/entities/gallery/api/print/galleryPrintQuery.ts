import { queryOptions } from "@tanstack/react-query";

import { galleryPrintsQueryKey } from "./galleryPrintsQueryKey";
import { getGalleryPrint } from "./getGalleryPrint";

/** The print of one work with its ETag. A save puts the saved print here. */
export function galleryPrintQuery(workId: string) {
  return queryOptions({
    queryFn: () => getGalleryPrint(workId),
    queryKey: [...galleryPrintsQueryKey, "item", workId],
  });
}
