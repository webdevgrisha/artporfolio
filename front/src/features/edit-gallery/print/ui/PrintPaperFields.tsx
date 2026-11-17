import React from "react";
import { useController, useFieldArray, useFormContext, useWatch } from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import { maxPrintSizes } from "@/entities/gallery";
import { useFocusAfterUpdate } from "@/shared/lib/useFocusAfterUpdate";
import { Button } from "@/shared/ui/button";
import { TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Select, type SelectOption } from "@/shared/ui/select";

import type { PrintFormValues } from "../model/printFormSchema";
import { emptyPrintSizeRow } from "../model/printRows";
import styles from "./PrintFields.module.css";
import { PrintSizeFields } from "./PrintSizeFields";

interface PrintPaperFieldsProps {
  /** The place of the paper in the list. */
  index: number;
  isSaving: boolean;
  /** The papers it can be: every gallery paper but those the other papers of the print are. */
  options: readonly SelectOption[];
  rates: CurrencyRates["rates"];
  /** Names the removal: «Убрать бумагу «Хлопковая»». */
  removeLabel: string;
  /** Null while the print has no other paper: it is on one at least. */
  onRemove: (() => void) | null;
}

/**
 * One paper of the print, in a frame: which gallery paper it is, with a button that takes it out,
 * and the sizes the print is made in on it, added at the end and taken out one by one; the paper
 * keeps one at least.
 */
export function PrintPaperFields({
  index,
  isSaving,
  onRemove,
  options,
  rates,
  removeLabel,
}: PrintPaperFieldsProps) {
  const { control } = useFormContext<PrintFormValues>();
  // A select has no input for react-hook-form to register, so a controller keeps its value. The
  // papers are checked against each other, so a choice checks them all again.
  const { field: paperField, fieldState: paperState } = useController({
    control,
    name: `papers.${index}.paperId`,
    rules: { deps: ["papers"] },
  });
  // `fields` gives every size a stable key; the values come from `sizes`, which follow typing.
  const { append, fields, remove } = useFieldArray({ control, name: `papers.${index}.sizes` });
  const sizes = useWatch({ control, name: `papers.${index}.sizes` });
  const addButton = React.useRef<HTMLButtonElement>(null);
  const focusAfterUpdate = useFocusAfterUpdate();

  return (
    <div className={styles.paper}>
      <div className={styles.head}>
        <Select
          className={styles.paperChoice}
          label="Бумага"
          placeholder="Выберите"
          options={options}
          disabled={isSaving}
          error={paperState.error?.message}
          isModified={paperState.isDirty}
          ref={paperField.ref}
          value={paperField.value}
          onBlur={paperField.onBlur}
          onChange={paperField.onChange}
        />
        {onRemove && (
          <IconAction
            tooltipClassName={styles.remove}
            label={removeLabel}
            disabled={isSaving}
            onClick={onRemove}
          >
            <TrashIcon />
          </IconAction>
        )}
      </div>
      <div className={styles.sizes}>
        {fields.map((field, sizeIndex) => {
          const size = sizes[sizeIndex] ?? field;
          const typed = size.width.trim() !== "" && size.height.trim() !== "";

          return (
            <PrintSizeFields
              key={field.id}
              isSaving={isSaving}
              paperIndex={index}
              rates={rates}
              removeLabel={
                typed ? `Убрать размер ${size.width} × ${size.height}` : "Убрать этот размер"
              }
              sizeIndex={sizeIndex}
              onRemove={
                fields.length === 1
                  ? null
                  : () => {
                      remove(sizeIndex);
                      // The size and its button are gone; the next one is added below.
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
        disabled={isSaving || fields.length >= maxPrintSizes}
        onClick={() => append(emptyPrintSizeRow())}
      >
        Добавить размер
      </Button>
    </div>
  );
}
