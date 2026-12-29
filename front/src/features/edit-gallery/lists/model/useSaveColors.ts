import { galleryColorsQuery, galleryWorksQueryKey, replaceGalleryColors } from "@/entities/gallery";
import { translationResources, translationsQuery } from "@/entities/translation";
import type { MutationFeedback } from "@/shared/api/queryClient";
import { useReplaceResource } from "@/shared/api/useReplaceResource";

import { getSaveColorsErrorMessage } from "../lib/saveErrorMessages";

export const saveColorsFeedback: MutationFeedback = {
  getErrorMessage: getSaveColorsErrorMessage,
  toastId: "gallery-colors-save",
};

/**
 * Replaces every color, then puts the saved list into the cache: the server returns it sorted,
 * with its ETag, so the page need not load it again. The works and how many name each color are
 * read again: a color taken off is no longer in them.
 */
export function useSaveColors() {
  return useReplaceResource({
    feedback: saveColorsFeedback,
    mutationFn: replaceGalleryColors,
    outdates: [
      translationsQuery(translationResources.galleryColors).queryKey,
      galleryWorksQueryKey,
    ],
    queryKey: galleryColorsQuery.queryKey,
  });
}
