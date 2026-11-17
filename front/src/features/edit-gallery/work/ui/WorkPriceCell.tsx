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
 * it, muted; then, muted, how many copies the edition has and are left, and what a print costs, from
 * the lowest price of its sizes, and how many are left of all of them.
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
      {print === null ? null : <PrintSummary print={print} />}
    </>
  );
}

/**
 * What a print costs, from the lowest price of its sizes on all papers, and how many are left of
 * all of them. A print shown by its work has a size at least.
 */
function PrintSummary({ print: { papers } }: { print: WorkPrint }) {
  const sizes = papers.flatMap((paper) => paper.sizes);
  const [first, ...others] = sizes;

  if (first === undefined) {
    return null;
  }

  const cheapest = others.reduce(
    (lowest, size) => (size.price.finalAmount < lowest.price.finalAmount ? size : lowest),
    first,
  );
  const left = sizes.reduce((sum, { quantity }) => sum + quantity, 0);
  const price = formatPrice(cheapest.price.finalAmount, cheapest.price.currency);

  return (
    <div className={styles.muted}>
      Принт: {sizes.length === 1 ? price : `от ${price}`}, осталось {left}
    </div>
  );
}
