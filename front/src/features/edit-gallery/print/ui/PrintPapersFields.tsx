import React from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import { type GalleryPaper, maxPrintPapers } from "@/entities/gallery";
import { useFocusAfterUpdate } from "@/shared/lib/useFocusAfterUpdate";
import { Button } from "@/shared/ui/button";

import { toTitleOptions } from "../../work/model/workReferences";
import type { PrintFormValues } from "../model/printFormSchema";
import { emptyPrintPaperRow } from "../model/printRows";
import styles from "./PrintFields.module.css";
import { PrintPaperFields } from "./PrintPaperFields";

interface PrintPapersFieldsProps {
  isSaving: boolean;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
  rates: CurrencyRates["rates"];
}

/**
 * The papers the print is made on, each a gallery paper chosen once, with its sizes. A paper is
 * added at the end and taken out by its button; the print keeps one at least.
 */
export function PrintPapersFields({
  isSaving,
  papers: galleryPapers,
  rates,
}: PrintPapersFieldsProps) {
  const { control } = useFormContext<PrintFormValues>();
  // `fields` gives every paper a stable key; the values come from `papers`, which follow choosing.
  const { append, fields, remove } = useFieldArray({ control, name: "papers" });
  const papers = useWatch({ control, name: "papers" });
  const addButton = React.useRef<HTMLButtonElement>(null);
  const focusAfterUpdate = useFocusAfterUpdate();
  const options = toTitleOptions(galleryPapers);
  const titles = new Map(galleryPapers.map(({ id, title }) => [id, title]));

  return (
    <>
      <div className={styles.papers}>
        {fields.map((field, index) => {
          const title = titles.get(papers[index]?.paperId ?? field.paperId);
          const others = new Set(
            papers.filter((_, other) => other !== index).map((paper) => paper.paperId),
          );

          return (
            <PrintPaperFields
              key={field.id}
              index={index}
              isSaving={isSaving}
              options={options.filter(({ value }) => !others.has(value))}
              rates={rates}
              removeLabel={title === undefined ? "Убрать эту бумагу" : `Убрать бумагу «${title}»`}
              onRemove={
                fields.length === 1
                  ? null
                  : () => {
                      remove(index);
                      // The paper and its button are gone; the next one is added below.
                      focusAfterUpdate(() => addButton.current?.focus());
                    }
              }
            />
          );
        })}
      </div>
      <Button
        ref={addButton}
        className={styles.add}
        disabled={isSaving || fields.length >= maxPrintPapers}
        onClick={() => append(emptyPrintPaperRow())}
      >
        Добавить бумагу
      </Button>
    </>
  );
}
