import clsx from "clsx";
import { useFormContext, useWatch } from "react-hook-form";
import { Link } from "react-router";

import { type CurrencyRates, currencies, currencyLabels } from "@/entities/currency";
import type { GalleryPaper } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";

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
 * What every size of the print costs in each currency with a rate, as the site will show it,
 * folded, as they are only to check. The currencies are the rows and the sizes the columns: there
 * are a dozen currencies and a print has a few sizes, so the table fits the form.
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
      <div className={styles.root}>
        {/* The prices are computed, so a wrong one is mended where the rates are. */}
        <p className={styles.muted}>
          По курсам со страницы{" "}
          <Link className={styles.link} to={routes.currencies}>
            «Валюты»
          </Link>
        </p>
        {lines.length === 0 || shown.length === 0 ? (
          <p className={styles.muted}>Появятся, когда у размеров будет цена</p>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <td />
                  {lines.map(({ id, isFirstOfPaper, paper, size }) => (
                    <th key={id} scope="col">
                      {/* The paper reads plainly on its sizes after the first, as in the sizes. */}
                      <span className={clsx(styles.paper, !isFirstOfPaper && styles.samePaper)}>
                        {paper}
                      </span>
                      <span className={styles.size}>{size}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{workFormCurrency}</th>
                  {lines.map(({ id, typed }) => (
                    <td key={id}>
                      {formatPrice(
                        discountedAmount(typed.amount, typed.discount),
                        workFormCurrency,
                      )}
                    </td>
                  ))}
                </tr>
                {shown.map(({ currency, rate }) => (
                  <tr key={currency}>
                    <th scope="row" title={currencyLabels[currency]}>
                      {currency}
                    </th>
                    {lines.map(({ id, typed }) => (
                      <td key={id}>
                        {formatPrice(
                          discountedPriceIn(typed.amount, rate, typed.discount),
                          currency,
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </CurrencyDisclosure>
  );
}
