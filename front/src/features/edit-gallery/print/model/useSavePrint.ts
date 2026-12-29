import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  galleryPrintQuery,
  galleryPrintsQueryKey,
  galleryWorksQueryKey,
  replaceGalleryPrint,
} from "@/entities/gallery";
import { putSavedResource } from "@/shared/api/savedResource";

import { getSavePrintErrorMessage } from "../lib/saveErrorMessages";
import type { PrintFormValues } from "./printFormSchema";
import { toPrintBody } from "./toPrintBody";

interface SavePrintParams {
  /** The ETag of the print the values were made from. */
  etag: string;
  values: PrintFormValues;
}

/** The toasts of a print form replace each other: a later save replaces an error. */
export const savePrintToastId = "gallery-print-save";

/**
 * Replaces the print of the work `workId` with the values of the form, then puts the saved print
 * into the cache and marks the prints and the works outdated: a work shows its print. A failed save
 * changed nothing on the server.
 */
export function useSavePrint(workId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = galleryPrintQuery(workId);

  return useMutation({
    meta: {
      feedback: { getErrorMessage: getSavePrintErrorMessage, toastId: savePrintToastId },
    },
    mutationFn: ({ etag, values }: SavePrintParams) =>
      replaceGalleryPrint({ body: toPrintBody(values), etag, workId }),
    onSuccess: async (saved) => {
      // Marked outdated before the saved print goes in, which leaves the print itself fresh.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: galleryPrintsQueryKey, refetchType: "none" }),
        queryClient.invalidateQueries({ queryKey: galleryWorksQueryKey, refetchType: "none" }),
      ]);
      await putSavedResource(queryClient, queryKey, saved);
    },
  });
}
