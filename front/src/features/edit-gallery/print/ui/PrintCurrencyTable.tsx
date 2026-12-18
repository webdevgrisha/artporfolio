import clsx from "clsx";
import { useFormContext, useWatch } from "react-hook-form";

import { type CurrencyRates, currencies, currencyLabels } from "@/entities/currency";
import type { GalleryPaper } from "@/entities/gallery";

import { formatPrice } from "../../work/model/formatPrice";
import { discountedAmount, discountedPriceIn } from "../../work/model/workPriceAmount";
import { parseTypedPrice, workFormCurrency } from "../../work/model/workPriceInput";
import { CurrencyDisclosure } from "../../work/ui/CurrencyDisclosure";
import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintCurrencyTable.module.css";

interface PrintCurrencyTableProps {
  papers: readonly GalleryPaper[];
  rates: CurrencyRates["rates"];
}

/**
 * What every size of the print costs in each currency with a rate, as the site will show it, once
 * for the whole form and folded, instead of under each price.
 */
export function PrintCurrencyTable({ papers: galleryPapers, rates }: PrintCurrencyTableProps) {
  const { control } = useFormContext<PrintFormValues>();
  const papers = useWatch({ control, name: "papers" });
  const titles = new Map(galleryPapers.map(({ id, title }) => [id, title]));
  const shown = currencies.flatMap((currency) => {
    const rate = rates[currency];

    return rate === undefined ? [] : [{ currency, rate }];
  });
  const lines = papers.flatMap(({ paperId, sizes }) =>
    sizes.flatMap(({ discount, height, id, price, width }, sizeIndex) => {
      const typed = parseTypedPrice(price, discount);

      return typed === null
        ? []
        : [
            {
              id,
              isFirstOfPaper: sizeIndex === 0,
              paper: titles.get(paperId) ?? "Бумага не выбрана",
              size: `${width} × ${height}`,
              typed,
            },
          ];
    }),
  );

  return (
    <CurrencyDisclosure>
      {lines.length === 0 || shown.length === 0 ? (
        <p className={styles.muted}>Появятся, когда у размеров будет цена</p>
      ) : (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col" className={styles.text}>
                  Бумага
                </th>
                <th scope="col" className={styles.text}>
                  Размер, см
                </th>
                <th scope="col">USD</th>
                {shown.map(({ currency }) => (
                  <th key={currency} scope="col" title={currencyLabels[currency]}>
                    {currency}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map(({ id, isFirstOfPaper, paper, size, typed }) => (
                <tr key={id}>
                  {/* The paper reads plainly on its lines after the first, as in the sizes. */}
                  <th scope="row" className={clsx(!isFirstOfPaper && styles.samePaper)}>
                    {paper}
                  </th>
                  <td className={styles.text}>{size}</td>
                  <td>
                    {formatPrice(discountedAmount(typed.amount, typed.discount), workFormCurrency)}
                  </td>
                  {shown.map(({ currency, rate }) => (
                    <td key={currency}>
                      {formatPrice(discountedPriceIn(typed.amount, rate, typed.discount), currency)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </CurrencyDisclosure>
  );
}
