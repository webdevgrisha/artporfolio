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

/**
 * What a print of a size costs after its discount, as typed, a dash while the price is wrong, and
 * that it is sold out once none are left.
 */
export function PrintFinalPrice({ paperIndex, sizeIndex }: PrintFinalPriceProps) {
  const { control } = useFormContext<PrintFormValues>();
  const name = `papers.${paperIndex}.sizes.${sizeIndex}` as const;
  const [price, discount, quantity] = useWatch({
    control,
    name: [`${name}.price`, `${name}.discount`, `${name}.quantity`],
  });
  const typed = parseTypedPrice(price ?? "", discount ?? "");

  return (
    <div className={styles.root}>
      <output className={styles.final}>
        {typed
          ? formatPrice(discountedAmount(typed.amount, typed.discount), workFormCurrency)
          : "—"}
      </output>
      {/* As the table of prints marks a size none are left of. */}
      {quantity?.trim() === "0" && <span className={styles.soldOut}>распродан</span>}
    </div>
  );
}
