import { useFormContext, useFormState } from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import { maxPrintQuantity } from "@/entities/gallery";
import { TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Input } from "@/shared/ui/input";

import { WorkPriceFields } from "../../work/ui/WorkPriceFields";
import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintFields.module.css";

interface PrintSizeFieldsProps {
  isSaving: boolean;
  /** The place of the paper in the list. */
  paperIndex: number;
  rates: CurrencyRates["rates"];
  /** Names the removal: «Убрать размер 30 × 40». */
  removeLabel: string;
  /** The place of the size among the sizes of its paper. */
  sizeIndex: number;
  /** Null while the paper has no other size: it has one at least. */
  onRemove: (() => void) | null;
}

/**
 * One size of a print on a paper: its sides in centimetres, how many prints of it are left, and the
 * price of each, with a button that takes it out of the paper.
 */
export function PrintSizeFields({
  isSaving,
  onRemove,
  paperIndex,
  rates,
  removeLabel,
  sizeIndex,
}: PrintSizeFieldsProps) {
  const { control, getFieldState, register } = useFormContext<PrintFormValues>();
  const formState = useFormState({ control });
  const name = `papers.${paperIndex}.sizes.${sizeIndex}` as const;
  // A size is checked against the other sizes of its paper, so each side checks them again.
  const widthField = register(`${name}.width`, { deps: [`papers.${paperIndex}.sizes`] });
  const heightField = register(`${name}.height`, { deps: [`papers.${paperIndex}.sizes`] });
  const quantityField = register(`${name}.quantity`);
  const widthState = getFieldState(`${name}.width`, formState);
  const heightState = getFieldState(`${name}.height`, formState);
  const quantityState = getFieldState(`${name}.quantity`, formState);

  return (
    <div className={styles.size}>
      <div className={styles.head}>
        <div className={styles.sides}>
          <Input
            className={styles.side}
            label="Ширина, см"
            inputMode="decimal"
            autoComplete="off"
            placeholder="21"
            disabled={isSaving}
            error={widthState.error?.message}
            isModified={widthState.isDirty}
            {...widthField}
          />
          <Input
            className={styles.side}
            label="Высота, см"
            inputMode="decimal"
            autoComplete="off"
            placeholder="29,7"
            disabled={isSaving}
            error={heightState.error?.message}
            isModified={heightState.isDirty}
            {...heightField}
          />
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
        </div>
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
      <WorkPriceFields<PrintFormValues>
        isSaving={isSaving}
        names={{ price: `${name}.price`, discount: `${name}.discount` }}
        priceHint="За один принт"
        rates={rates}
      />
    </div>
  );
}
