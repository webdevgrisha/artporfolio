import type { WorkEdition, WorkOriginal, WorkPrint } from "@/entities/gallery";

import { formatPrice } from "../model/formatPrice";
import { NoValue } from "./NoValue";
import styles from "./WorksList.module.css";

interface WorkPriceCellProps {
  original: WorkOriginal | null;
  edition: WorkEdition | null;
  print: WorkPrint | null;
}

/**
 * The price a visitor pays for the original, or for a copy of the edition, with the discount under
 * it, muted; then, muted, how many copies the edition has and are left, or the price of a print and
 * how many are left.
 */
export function WorkPriceCell({ edition, original, print }: WorkPriceCellProps) {
  const price = edition?.price ?? original?.price ?? null;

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
      {edition === null ? null : (
        <div className={styles.muted}>
          Тираж {edition.copies}, осталось {edition.quantity}
        </div>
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
