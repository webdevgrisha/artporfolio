import type { WorkEdition, WorkOriginal } from "@/entities/gallery";

import { formatPrice } from "../model/formatPrice";
import { workPrice } from "../model/workPrice";
import { NoValue } from "./NoValue";
import styles from "./WorksList.module.css";

interface WorkPriceCellProps {
  original: WorkOriginal | null;
  edition: WorkEdition | null;
}

/**
 * The price a visitor pays for the original, or for a copy of the edition, with the discount under
 * it, muted; then, muted, how many copies the edition has and are left. The prices of a print are
 * in the table of prints.
 */
export function WorkPriceCell({ edition, original }: WorkPriceCellProps) {
  const price = workPrice({ edition, original });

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
    </>
  );
}
