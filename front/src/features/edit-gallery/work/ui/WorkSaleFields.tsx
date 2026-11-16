import React from "react";
import { useController, useFormContext, useFormState, useWatch } from "react-hook-form";

import { maxPrintQuantity } from "@/entities/gallery";
import { Checkbox } from "@/shared/ui/checkbox";
import { FieldHint } from "@/shared/ui/field";
import { Frame, FrameRow, FrameRowLabel } from "@/shared/ui/frame-list";
import { Input } from "@/shared/ui/input";
import { RadioGroup } from "@/shared/ui/radio-group";

import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import { originalStatusOptions } from "../model/workOriginalStatus";
import styles from "./WorkFields.module.css";
import { WorkPriceFields } from "./WorkPriceFields";

interface WorkSaleFieldsProps {
  isSaving: boolean;
  rates: WorkReferences["rates"];
}

/**
 * What a visitor can buy of the work: the original, by its status and price, and prints of it on a
 * sheet, by how many are left and the price of each. Fields that do not apply are hidden, keeping
 * what was typed in them.
 */
export function WorkSaleFields({ isSaving, rates }: WorkSaleFieldsProps) {
  const { control, register } = useFormContext<WorkFormValues>();
  const { dirtyFields, errors } = useFormState({ control });
  // Radio buttons and a checkbox always hold a value, so they need no ref, as the format. Each
  // checks again the fields it shows or hides.
  const { field: originalStatusField } = useController({
    control,
    name: "originalStatus",
    rules: { deps: ["originalPrice", "originalDiscount"] },
  });
  const { field: hasPrintField } = useController({
    control,
    name: "hasPrint",
    rules: { deps: ["printQuantity", "printPrice", "printDiscount"] },
  });
  const printQuantityField = register("printQuantity");
  const originalStatus = useWatch({ control, name: "originalStatus" });
  const hasPrintId = React.useId();

  return (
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
      {originalStatus !== "notForSale" && (
        <WorkPriceFields
          isSaving={isSaving}
          names={{ price: "originalPrice", discount: "originalDiscount" }}
          priceHint="Необязательно: без цены — продажа по запросу"
          rates={rates}
        />
      )}
      <div>
        <Frame className={styles.published} isModified={Boolean(dirtyFields.hasPrint)}>
          <FrameRow>
            <FrameRowLabel htmlFor={hasPrintId}>Продаются копии</FrameRowLabel>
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
        <FieldHint id={`${hasPrintId}-hint`}>Работа, напечатанная на листе</FieldHint>
      </div>
      {hasPrintField.value && (
        <>
          <Input
            className={styles.count}
            label="Осталось копий"
            hint={`От 0 до ${maxPrintQuantity.toLocaleString("ru")}; 0 — все проданы`}
            inputMode="numeric"
            autoComplete="off"
            placeholder="20"
            disabled={isSaving}
            error={errors.printQuantity?.message}
            isModified={Boolean(dirtyFields.printQuantity)}
            {...printQuantityField}
          />
          <WorkPriceFields
            isSaving={isSaving}
            names={{ price: "printPrice", discount: "printDiscount" }}
            rates={rates}
          />
        </>
      )}
    </>
  );
}
