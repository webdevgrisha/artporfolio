import { Link } from "react-router";

import { galleryWorkPath } from "@/shared/config/routes";
import { PhoneDetails } from "@/shared/ui/data-table";

import { formatPrice } from "../../work/model/formatPrice";
import { fewestPrintsLeft, lowestPrintPrice, printsLeft } from "../model/printSummary";
import type { PrintRow } from "../model/printsTableView";
import styles from "./PrintsList.module.css";

interface PrintTitleCellProps {
  row: PrintRow;
}

/**
 * The title of the work the print is of, which opens the work; the print opens by the pencil. On a
 * phone, under it, the lowest price and how many prints are left in all, red when a size is sold
 * out, which the columns show size by size on a wider screen. A hidden print says so under them,
 * muted, as a hidden work in the table of works.
 */
export function PrintTitleCell({ row }: PrintTitleCellProps) {
  const lowestPrice = lowestPrintPrice(row.print);

  return (
    <>
      <Link className={styles.workLink} to={galleryWorkPath(row.id)}>
        {row.title}
      </Link>
      {lowestPrice === undefined ? null : (
        <PhoneDetails>
          от {formatPrice(lowestPrice.finalAmount, lowestPrice.currency)} · осталось{" "}
          <span className={fewestPrintsLeft(row.print) === 0 ? styles.soldOut : undefined}>
            {printsLeft(row.print)}
          </span>
        </PhoneDetails>
      )}
      {row.print.published ? null : <div className={styles.muted}>скрыт</div>}
    </>
  );
}
