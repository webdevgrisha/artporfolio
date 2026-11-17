import { Link } from "react-router";

import { galleryPrintPath, galleryWorkPath } from "@/shared/config/routes";
import { compareText } from "@/shared/lib/compareText";
import {
  actionsColumn,
  type DataTableColumn,
  positionColumn,
  RowActions,
} from "@/shared/ui/data-table";
import { PhotoThumbnail } from "@/shared/ui/media-preview";

import { formatPrice } from "../../work/model/formatPrice";
import { formatWorkSize } from "../../work/model/workSize";
import { fewestPrintsLeft, lowestPrintPrice } from "../model/printSummary";
import type { PrintRow } from "../model/printsTableView";
import { PrintLinesCell } from "./PrintLinesCell";
import styles from "./PrintsList.module.css";

interface PrintsColumnsParams {
  /** The works whose prints are being deleted, by id. */
  deletingIds: readonly string[];
  onDelete: (row: PrintRow) => void;
}

/**
 * The columns of the table of prints: a row for each print, and in it a line for each size on each
 * paper, read across «Бумага», «Размер», «Осталось» and «Цена».
 */
export function printsColumns({
  deletingIds,
  onDelete,
}: PrintsColumnsParams): DataTableColumn<PrintRow>[] {
  return [
    positionColumn({ isSortable: true }),
    {
      id: "photo",
      header: "Фото",
      meta: { className: styles.photoColumn },
      enableSorting: false,
      cell: ({ row: { original } }) => <PhotoThumbnail image={original.item.work.photo} />,
    },
    {
      id: "title",
      header: "Работа",
      accessorFn: (row) => row.item.title,
      sortFn: (a, b) => compareText(a.original.item.title, b.original.item.title),
      // The work the print is of opens by its title; the print opens by the pencil. A print of a
      // hidden work is not on the site either, which the muted line under the title tells.
      cell: ({ row: { original } }) => (
        <>
          <Link className={styles.workLink} to={galleryWorkPath(original.item.id)}>
            {original.item.title}
          </Link>
          {original.item.work.published ? null : <div className={styles.muted}>работа скрыта</div>}
        </>
      ),
    },
    {
      id: "paper",
      header: "Бумага",
      meta: { className: styles.paperColumn, hiddenOnPhone: true },
      enableSorting: false,
      cell: ({ row: { original } }) => (
        <PrintLinesCell lines={original.item.lines} render={({ paperTitle }) => paperTitle} />
      ),
    },
    {
      id: "size",
      header: "Размер",
      meta: { className: styles.sizeColumn, hiddenOnPhone: true },
      enableSorting: false,
      cell: ({ row: { original } }) => (
        <PrintLinesCell lines={original.item.lines} render={({ size }) => formatWorkSize(size)} />
      ),
    },
    {
      id: "left",
      header: "Осталось",
      meta: { className: styles.countColumn, hiddenOnPhone: true },
      // By the size with the fewest, so a print with a size sold out comes first.
      accessorFn: (row) => fewestPrintsLeft(row.item.print),
      sortFn: "basic",
      sortUndefined: "last",
      cell: ({ row: { original } }) => (
        <PrintLinesCell
          lines={original.item.lines}
          render={({ quantity }) => (
            <span className={quantity === 0 ? styles.soldOut : undefined}>{quantity}</span>
          )}
        />
      ),
    },
    {
      id: "price",
      header: "Цена",
      meta: { className: styles.priceColumn, hiddenOnPhone: true },
      // By the lowest price, as the site sorts; a print without a size stays last.
      accessorFn: (row) => lowestPrintPrice(row.item.print),
      sortFn: "basic",
      sortUndefined: "last",
      // What a visitor pays, with the discount under it, muted, as the table of works shows it.
      cell: ({ row: { original } }) => (
        <PrintLinesCell
          lines={original.item.lines}
          render={({ price }) => (
            <>
              {formatPrice(price.finalAmount, price.currency)}
              {price.discountPercent === null ? null : (
                <div className={styles.muted}>
                  −{price.discountPercent}% от {formatPrice(price.amount, price.currency)}
                </div>
              )}
            </>
          )}
        />
      ),
    },
    actionsColumn((row) => (
      <RowActions
        title={`принт «${row.title}»`}
        editTo={galleryPrintPath(row.id)}
        isDeleting={deletingIds.includes(row.id)}
        onDelete={() => onDelete(row)}
      />
    )),
  ];
}
