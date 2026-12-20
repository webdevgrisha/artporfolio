import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  deleteGalleryPrint,
  galleryPrintsQueryKey,
  galleryWorksQueryKey,
} from "@/entities/gallery";
import { usePendingIds } from "@/shared/lib/usePendingIds";

import { getDeletePrintErrorMessage } from "../lib/saveErrorMessages";
import type { PrintRow } from "./printsTableView";

const deletePrintMutationKey = [...galleryPrintsQueryKey, "delete"] as const;

/**
 * Deletes the print of a work, which stays, then loads the prints and the works again. The list
 * names the print by its work, so the deletion applies to whatever version is saved.
 */
export function useDeletePrint() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      feedback: {
        getErrorMessage: getDeletePrintErrorMessage,
        successMessage: "Принт удалён",
        toastId: "gallery-print-delete",
      },
    },
    mutationFn: ({ id }: Pick<PrintRow, "id">) => deleteGalleryPrint(id),
    mutationKey: deletePrintMutationKey,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: galleryPrintsQueryKey }),
        queryClient.invalidateQueries({ queryKey: galleryWorksQueryKey }),
      ]),
  });
}

/** The works whose prints are being deleted, so that none is deleted twice meanwhile. */
export function useDeletingPrintIds(): readonly string[] {
  return usePendingIds(deletePrintMutationKey);
}
