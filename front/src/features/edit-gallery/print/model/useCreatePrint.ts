import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createGalleryPrint,
  type GalleryPrint,
  galleryPrintsQueryKey,
  galleryWorksQueryKey,
} from "@/entities/gallery";

import { getCreatePrintErrorMessage } from "../lib/saveErrorMessages";
import type { PrintFormValues } from "./printFormSchema";
import { toPrintBody } from "./toPrintBody";
import { savePrintToastId } from "./useSavePrint";

interface CreatePrintParams {
  /** The work the print is of, which names it. */
  id: string;
  values: PrintFormValues;
}

/**
 * Creates the print of the work the form chose. A retry never doubles it: the server refuses a
 * second print of a work with 412, and the form opens the saved one.
 */
export function useCreatePrint() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: {
      feedback: {
        getErrorMessage: getCreatePrintErrorMessage,
        successMessage: "Принт создан",
        toastId: savePrintToastId,
      },
    },
    mutationFn: async ({ id, values }: CreatePrintParams): Promise<GalleryPrint> =>
      (await createGalleryPrint({ body: toPrintBody(values), id })).data,
    // The work shows its print, and the papers count the works printed on them.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: galleryPrintsQueryKey }),
        queryClient.invalidateQueries({ queryKey: galleryWorksQueryKey }),
      ]),
  });
}
