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
 * it, muted; then, muted, how many copies the edition has and are left, or what a print costs, from
 * the lowest price of its papers, and how many are left on all of them.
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

/** What a print costs, from the lowest price of its papers, and how many are left on all of them. */
function PrintSummary({ print: { papers } }: { print: WorkPrint }) {
  const cheapest = papers.reduce<WorkPrint["papers"][number] | undefined>(
    (lowest, paper) =>
      lowest === undefined || paper.price.finalAmount < lowest.price.finalAmount ? paper : lowest,
    undefined,
  );

  if (cheapest === undefined) {
    return <div className={styles.muted}>Принты: нет бумаги</div>;
  }

  const left = papers.reduce((sum, { quantity }) => sum + quantity, 0);
  const price = formatPrice(cheapest.price.finalAmount, cheapest.price.currency);

  return (
    <div className={styles.muted}>
      Принты: {papers.length === 1 ? price : `от ${price}`}, осталось {left}
    </div>
  );
}
