import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { FormProvider, useForm } from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import type { GalleryPaper, GalleryWorkSummary } from "@/entities/gallery";
import { galleryPrintPath } from "@/shared/config/routes";
import { EditForm, useCreateForm } from "@/shared/ui/edit-form";

import { type PrintFormValues, printFormSchema } from "../model/printFormSchema";
import { emptyPrintFormValues } from "../model/printFormValues";
import { useCreatePrint } from "../model/useCreatePrint";
import { PrintFields } from "./PrintFields";
import { PrintWorkChoice } from "./PrintWorkChoice";

interface CreatePrintFormProps {
  className?: string;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
  rates: CurrencyRates["rates"];
  /** The works without a print, in the order the site shows them. */
  works: readonly GalleryWorkSummary[];
  /** The work chosen when the form opens, from the form of that work; one of `works`. */
  workId?: string;
}

/**
 * A new print of a work chosen in the form; once it is created, its edit page opens in place of
 * this one. The print is named by its work, so a retry never makes a second one.
 */
export function CreatePrintForm({ className, papers, rates, workId, works }: CreatePrintFormProps) {
  // Made once: a new size gets an id of its own.
  const [defaultValues] = React.useState(() => emptyPrintFormValues(workId));
  const form = useForm<PrintFormValues>({ defaultValues, resolver: zodResolver(printFormSchema) });
  const editForm = useCreateForm({
    form,
    idOf: ({ workId }) => workId,
    mutation: useCreatePrint(),
    toPath: galleryPrintPath,
  });

  return (
    // The fields read the form from the context.
    <FormProvider {...form}>
      <EditForm className={className} fieldsWidth="full" {...editForm}>
        <PrintFields
          isSaving={editForm.isSaving}
          papers={papers}
          rates={rates}
          work={<PrintWorkChoice isSaving={editForm.isSaving} works={works} />}
        />
      </EditForm>
    </FormProvider>
  );
}
