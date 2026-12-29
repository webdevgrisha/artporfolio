import { VisuallyHidden } from "@/shared/ui/visually-hidden";

import { formatPrice } from "../model/formatPrice";
import { discountedAmount } from "../model/workPriceAmount";
import { parseTypedPrice, workFormCurrency } from "../model/workPriceInput";
import styles from "./WorkFields.module.css";

interface FinalPriceProps {
  /** The price as typed. */
  price: string;
  /** The discount as typed. */
  discountPercent: string;
  /** The ids of the price and discount fields, which the result is computed from. */
  sourceIds: string;
}

/**
 * The price after the discount, computed as it is typed, as the server will compute it on save; a
 * dash while the price is empty or wrong. Always shown, so the form does not grow as a discount is
 * typed; with a discount the price before it follows struck out, as in the table of a print.
 */
export function FinalPrice({ discountPercent, price, sourceIds }: FinalPriceProps) {
  const typed = parseTypedPrice(price, discountPercent);

  return (
    <div className={styles.final}>
      <span className={styles.finalLabel}>Итоговая цена</span>
      <output htmlFor={sourceIds} className={styles.finalValue}>
        {typed ? (
          <>
            {formatPrice(discountedAmount(typed.amount, typed.discount), workFormCurrency)}
            {typed.discount === null ? null : (
              <s className={styles.finalBefore}>
                <VisuallyHidden>без скидки </VisuallyHidden>
                {formatPrice(typed.amount, workFormCurrency)}
              </s>
            )}
          </>
        ) : (
          "—"
        )}
      </output>
    </div>
  );
}
