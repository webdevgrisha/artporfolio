import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import type { GalleryPaper, GalleryPrint, GalleryWorkSummary } from "@/entities/gallery";
import type { Tagged } from "@/shared/api/http";
import { EditForm, useSavedForm } from "@/shared/ui/edit-form";

import { type PrintFormValues, printFormSchema } from "../model/printFormSchema";
import { toPrintFormValues } from "../model/printFormValues";
import { savePrintToastId, useSavePrint } from "../model/useSavePrint";
import { DeletePrintPanel } from "./DeletePrintPanel";
import { PrintFields } from "./PrintFields";
import { PrintWorkSummary } from "./PrintWorkSummary";

interface EditPrintFormProps {
  className?: string;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
  /** The print as stored on the server when the form opens, with its ETag. */
  print: Tagged<GalleryPrint>;
  rates: CurrencyRates["rates"];
  /** The work the print is of. */
  work: GalleryWorkSummary;
}

export function EditPrintForm({ className, papers, print, rates, work }: EditPrintFormProps) {
  const form = useForm<PrintFormValues>({
    defaultValues: toPrintFormValues(print.data),
    resolver: zodResolver(printFormSchema),
  });
  const savePrint = useSavePrint(print.data.workId);
  const { editForm } = useSavedForm({
    form,
    initial: print,
    // The server replaces the whole print, all its papers and sizes, at once.
    save: (values, etag) => savePrint.mutateAsync({ etag, values }),
    toValues: toPrintFormValues,
    toastId: savePrintToastId,
  });

  return (
    // One block, as the forms beside their translations, so the deletion keeps the same room.
    <div className={className}>
      {/* The fields read the form from the context. */}
      <FormProvider {...form}>
        <EditForm {...editForm}>
          <PrintFields
            isSaving={editForm.isSaving}
            papers={papers}
            rates={rates}
            work={<PrintWorkSummary work={work} />}
          />
        </EditForm>
      </FormProvider>
      <DeletePrintPanel work={work} />
    </div>
  );
}
