import type { WorkOriginal, WorkPrint } from "@/entities/gallery";

import { formatPrice } from "../model/formatPrice";
import { NoValue } from "./NoValue";
import styles from "./WorksList.module.css";

interface WorkPriceCellProps {
  original: WorkOriginal | null;
  print: WorkPrint | null;
}

/**
 * The price a visitor pays for the original, with the discount under it, muted; then, muted, the
 * price of a print and how many are left.
 */
export function WorkPriceCell({ original, print }: WorkPriceCellProps) {
  const price = original?.price ?? null;

  return (
    <>
      {price === null ? (
        <NoValue label="Без цены" />
      ) : (
        <>
          {formatPrice(price.finalAmount, price.currency)}
          {price.discountPercent === null ? null : (
            <div className={styles.muted}>
              −{price.discountPercent}% от {formatPrice(price.amount, price.currency)}
            </div>
          )}
        </>
      )}
      {print === null ? null : (
        <div className={styles.muted}>
          Копии: {formatPrice(print.price.finalAmount, print.price.currency)}, осталось{" "}
          {print.quantity}
        </div>
      )}
    </>
  );
}
