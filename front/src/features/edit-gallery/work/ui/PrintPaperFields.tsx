import { useController, useFormContext, useFormState } from "react-hook-form";

import { maxPrintQuantity } from "@/entities/gallery";
import { TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Input } from "@/shared/ui/input";
import { Select, type SelectOption } from "@/shared/ui/select";

import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import styles from "./WorkFields.module.css";
import { WorkPriceFields } from "./WorkPriceFields";

interface PrintPaperFieldsProps {
  /** The place of the paper in the list. */
  index: number;
  isSaving: boolean;
  /** The papers it can be: every material but those the other papers are. */
  options: readonly SelectOption[];
  rates: WorkReferences["rates"];
  /** Names the removal: «Убрать бумагу «Хлопковая»». */
  removeLabel: string;
  /** Null while the prints have no other paper: they are on one at least. */
  onRemove: (() => void) | null;
}

/**
 * One paper of the prints: the material it is, how many prints on it are left, and the price of
 * each, with a button that takes it out of the list.
 */
export function PrintPaperFields({
  index,
  isSaving,
  onRemove,
  options,
  rates,
  removeLabel,
}: PrintPaperFieldsProps) {
  const { control, getFieldState, register } = useFormContext<WorkFormValues>();
  const formState = useFormState({ control });
  // A select has no input for react-hook-form to register, so a controller keeps its value.
  const { field: materialField, fieldState: materialState } = useController({
    control,
    name: `printPapers.${index}.materialId`,
  });
  const quantityField = register(`printPapers.${index}.quantity`);
  const quantityState = getFieldState(`printPapers.${index}.quantity`, formState);

  return (
    <div className={styles.paper}>
      <div className={styles.paperHead}>
        <Select
          className={styles.paperMaterial}
          label="Бумага"
          placeholder="Выберите"
          options={options}
          disabled={isSaving}
          error={materialState.error?.message}
          isModified={materialState.isDirty}
          ref={materialField.ref}
          value={materialField.value}
          onBlur={materialField.onBlur}
          onChange={materialField.onChange}
        />
        {onRemove && (
          <IconAction
            tooltipClassName={styles.paperRemove}
            label={removeLabel}
            disabled={isSaving}
            onClick={onRemove}
          >
            <TrashIcon />
          </IconAction>
        )}
      </div>
      <Input
        className={styles.count}
        label="Осталось принтов"
        hint={`От 0 до ${maxPrintQuantity.toLocaleString("ru")}; 0 — все проданы`}
        inputMode="numeric"
        autoComplete="off"
        placeholder="20"
        disabled={isSaving}
        error={quantityState.error?.message}
        isModified={quantityState.isDirty}
        {...quantityField}
      />
      <WorkPriceFields
        isSaving={isSaving}
        names={{ price: `printPapers.${index}.price`, discount: `printPapers.${index}.discount` }}
        priceHint="За один принт"
        rates={rates}
      />
    </div>
  );
}
