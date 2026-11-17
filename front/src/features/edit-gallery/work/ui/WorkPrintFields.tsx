import React from "react";
import { useFieldArray, useFormContext, useFormState, useWatch } from "react-hook-form";

import { maxPrintPapers } from "@/entities/gallery";
import { useFocusAfterUpdate } from "@/shared/lib/useFocusAfterUpdate";
import { Button } from "@/shared/ui/button";
import { Fieldset } from "@/shared/ui/fieldset";
import { Input } from "@/shared/ui/input";

import { emptyPrintPaperRow } from "../model/printPaperRow";
import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import { toTitleOptions } from "../model/workReferences";
import { PrintPaperFields } from "./PrintPaperFields";
import styles from "./WorkFields.module.css";

interface WorkPrintFieldsProps {
  isSaving: boolean;
  /** The papers to choose from: the gallery materials. */
  materials: WorkReferences["materials"];
  rates: WorkReferences["rates"];
}

/**
 * The prints of the work: their size, the same on every paper, and the papers they are on, each a
 * gallery material chosen once, with how many prints on it are left and their price. A paper is
 * added at the end and taken out by its button; the prints keep one at least.
 */
export function WorkPrintFields({ isSaving, materials, rates }: WorkPrintFieldsProps) {
  const { control, register } = useFormContext<WorkFormValues>();
  const { dirtyFields, errors } = useFormState({ control });
  // `fields` gives every paper a stable key; the values come from `papers`, which follow choosing.
  const { append, fields, remove } = useFieldArray({ control, name: "printPapers" });
  const papers = useWatch({ control, name: "printPapers" });
  const widthField = register("printWidth");
  const heightField = register("printHeight");
  const addButton = React.useRef<HTMLButtonElement>(null);
  const focusAfterUpdate = useFocusAfterUpdate();
  const options = toTitleOptions(materials);
  const titles = new Map(materials.map(({ id, title }) => [id, title]));

  return (
    <>
      <Fieldset legend="Размер принта" hint="Один на всех бумагах">
        <div className={styles.size}>
          <Input
            className={styles.side}
            label="Ширина, см"
            inputMode="decimal"
            autoComplete="off"
            placeholder="21"
            disabled={isSaving}
            error={errors.printWidth?.message}
            isModified={Boolean(dirtyFields.printWidth)}
            {...widthField}
          />
          <Input
            className={styles.side}
            label="Высота, см"
            inputMode="decimal"
            autoComplete="off"
            placeholder="29,7"
            disabled={isSaving}
            error={errors.printHeight?.message}
            isModified={Boolean(dirtyFields.printHeight)}
            {...heightField}
          />
        </div>
      </Fieldset>
      <Fieldset
        legend="Бумаги"
        hint={`${String(fields.length)} из ${String(maxPrintPapers)}. Бумага — из списка материалов`}
      >
        <div className={styles.papers}>
          {fields.map((field, index) => {
            const materialId = papers[index]?.materialId ?? field.materialId;
            const title = titles.get(materialId);
            const others = new Set(
              papers.filter((_, other) => other !== index).map((paper) => paper.materialId),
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
      </Fieldset>
      <Button
        ref={addButton}
        className={styles.addPaper}
        disabled={isSaving || fields.length >= maxPrintPapers}
        onClick={() => append(emptyPrintPaperRow)}
      >
        Добавить бумагу
      </Button>
    </>
  );
}
