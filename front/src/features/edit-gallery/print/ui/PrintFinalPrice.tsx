import { useFormContext, useWatch } from "react-hook-form";

import { formatPrice } from "../../work/model/formatPrice";
import { discountedAmount } from "../../work/model/workPriceAmount";
import { parseTypedPrice, workFormCurrency } from "../../work/model/workPriceInput";
import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintFinalPrice.module.css";

interface PrintFinalPriceProps {
  paperIndex: number;
  sizeIndex: number;
}

/** What a print of a size costs after its discount, as typed; a dash while the price is wrong. */
export function PrintFinalPrice({ paperIndex, sizeIndex }: PrintFinalPriceProps) {
  const { control } = useFormContext<PrintFormValues>();
  const name = `papers.${paperIndex}.sizes.${sizeIndex}` as const;
  const [price, discount] = useWatch({ control, name: [`${name}.price`, `${name}.discount`] });
  const typed = parseTypedPrice(price ?? "", discount ?? "");

  return (
    <output className={styles.final}>
      {typed ? formatPrice(discountedAmount(typed.amount, typed.discount), workFormCurrency) : "—"}
    </output>
  );
}
