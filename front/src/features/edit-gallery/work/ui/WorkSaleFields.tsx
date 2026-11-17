import React from "react";
import { useController, useFormContext, useFormState, useWatch } from "react-hook-form";

import { maxEditionCopies, minEditionCopies } from "@/entities/gallery";
import { Checkbox } from "@/shared/ui/checkbox";
import { FieldHint } from "@/shared/ui/field";
import { Frame, FrameRow, FrameRowLabel } from "@/shared/ui/frame-list";
import { Input } from "@/shared/ui/input";
import { RadioGroup } from "@/shared/ui/radio-group";

import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import { originalStatusOptions } from "../model/workOriginalStatus";
import { workSaleKindOptions } from "../model/workSaleKind";
import styles from "./WorkFields.module.css";
import { WorkPriceFields } from "./WorkPriceFields";
import { WorkPrintFields } from "./WorkPrintFields";

interface WorkSaleFieldsProps {
  isSaving: boolean;
  /** The papers prints can be on: the gallery materials. */
  materials: WorkReferences["materials"];
  rates: WorkReferences["rates"];
}

/**
 * What a visitor can buy of the work: the work itself, as its original, by its status and price, or
 * as an edition, by its copies, those left and the price of each; and prints of it, by their size
 * and their papers, which an edition has none of. Fields that do not apply are hidden, keeping what
 * was typed in them.
 */
export function WorkSaleFields({ isSaving, materials, rates }: WorkSaleFieldsProps) {
  const { control, register } = useFormContext<WorkFormValues>();
  const { dirtyFields, errors } = useFormState({ control });
  // Radio buttons and a checkbox always hold a value, so they need no ref, as the format. Each
  // checks again the fields it shows or hides.
  const { field: saleKindField } = useController({
    control,
    name: "saleKind",
    rules: {
      deps: [
        "originalPrice",
        "originalDiscount",
        "editionCopies",
        "editionQuantity",
        "editionPrice",
        "editionDiscount",
        "printWidth",
        "printHeight",
        "printPapers",
      ],
    },
  });
  const { field: originalStatusField } = useController({ control, name: "originalStatus" });
  const { field: hasPrintField } = useController({
    control,
    name: "hasPrint",
    rules: { deps: ["printWidth", "printHeight", "printPapers"] },
  });
  // The copies left are checked against the copies, so typing the copies checks them again.
  const editionCopiesField = register("editionCopies", { deps: ["editionQuantity"] });
  const editionQuantityField = register("editionQuantity");
  const saleKind = useWatch({ control, name: "saleKind" });
  const hasPrintId = React.useId();

  return (
    <>
      <RadioGroup
        label="Что продаётся"
        name={saleKindField.name}
        options={workSaleKindOptions}
        value={saleKindField.value}
        disabled={isSaving}
        isModified={Boolean(dirtyFields.saleKind)}
        onChange={saleKindField.onChange}
      />
      {saleKind === "original" && (
        <>
          <RadioGroup
            label="Оригинал"
            name={originalStatusField.name}
            options={originalStatusOptions}
            value={originalStatusField.value}
            disabled={isSaving}
            isModified={Boolean(dirtyFields.originalStatus)}
            onChange={originalStatusField.onChange}
          />
          <WorkPriceFields
            isSaving={isSaving}
            names={{ price: "originalPrice", discount: "originalDiscount" }}
            priceHint="Необязательно: без цены — продажа по запросу"
            rates={rates}
          />
        </>
      )}
      {saleKind === "edition" && (
        <>
          <Input
            className={styles.count}
            label="Тираж"
            hint={`Сколько оттисков напечатано, от ${String(minEditionCopies)} до ${maxEditionCopies.toLocaleString("ru")}`}
            inputMode="numeric"
            autoComplete="off"
            placeholder="30"
            disabled={isSaving}
            error={errors.editionCopies?.message}
            isModified={Boolean(dirtyFields.editionCopies)}
            {...editionCopiesField}
          />
          <Input
            className={styles.count}
            label="Осталось оттисков"
            hint="Не больше тиража; 0 — все проданы"
            inputMode="numeric"
            autoComplete="off"
            placeholder="12"
            disabled={isSaving}
            error={errors.editionQuantity?.message}
            isModified={Boolean(dirtyFields.editionQuantity)}
            {...editionQuantityField}
          />
          <WorkPriceFields
            isSaving={isSaving}
            names={{ price: "editionPrice", discount: "editionDiscount" }}
            priceHint="За один оттиск"
            rates={rates}
          />
        </>
      )}
      {saleKind !== "edition" && (
        <>
          <div>
            <Frame className={styles.published} isModified={Boolean(dirtyFields.hasPrint)}>
              <FrameRow>
                <FrameRowLabel htmlFor={hasPrintId}>Продаются принты</FrameRowLabel>
                <Checkbox
                  className={styles.publishedCheckbox}
                  id={hasPrintId}
                  aria-describedby={`${hasPrintId}-hint`}
                  checked={hasPrintField.value}
                  disabled={isSaving}
                  onBlur={hasPrintField.onBlur}
                  onChange={hasPrintField.onChange}
                />
              </FrameRow>
            </Frame>
            <FieldHint id={`${hasPrintId}-hint`}>Работа, напечатанная на бумаге</FieldHint>
          </div>
          {hasPrintField.value && (
            <WorkPrintFields isSaving={isSaving} materials={materials} rates={rates} />
          )}
        </>
      )}
    </>
  );
}
