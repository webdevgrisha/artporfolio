import type { GalleryPaper } from "@/entities/gallery";
import { galleryPrintPath } from "@/shared/config/routes";
import { compareText } from "@/shared/lib/compareText";
import {
  actionsColumn,
  type DataTableColumn,
  positionColumn,
  RowActions,
} from "@/shared/ui/data-table";
import { PhotoThumbnail } from "@/shared/ui/media-preview";

import { formatWorkSize } from "../../work/model/workSize";
import { formatPrintPrices, lowestPrintPrice, printsLeft } from "../model/printSummary";
import type { PrintRow } from "../model/printsTableView";
import styles from "./PrintsList.module.css";

interface PrintsColumnsParams {
  /** The works whose prints are being deleted, by id. */
  deletingIds: readonly string[];
  onDelete: (row: PrintRow) => void;
  /** The papers of the gallery, to name the papers of each print. */
  papers: readonly GalleryPaper[];
}

/** The columns of the table of prints. */
export function printsColumns({
  deletingIds,
  onDelete,
  papers,
}: PrintsColumnsParams): DataTableColumn<PrintRow>[] {
  const titles = new Map(papers.map(({ id, title }) => [id, title]));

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
    },
    {
      id: "papers",
      header: "Бумага и размеры",
      meta: { hiddenOnPhone: true },
      enableSorting: false,
      cell: ({ row: { original } }) => (
        <ul className={styles.papers}>
          {original.item.print.papers.map(({ paperId, sizes }) => (
            <li key={paperId}>
              {titles.get(paperId) ?? "Бумага"}
              <div className={styles.muted}>
                {sizes.map(({ size }) => formatWorkSize(size)).join(", ")}
              </div>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "price",
      header: "Цена",
      meta: { className: styles.priceColumn },
      // By the lowest price, as the site sorts; a print without a size stays last.
      accessorFn: (row) => lowestPrintPrice(row.item.print),
      sortFn: "basic",
      sortUndefined: "last",
      cell: ({ row: { original } }) => formatPrintPrices(original.item.print),
    },
    {
      id: "left",
      header: "Осталось",
      meta: { className: styles.countColumn, hiddenOnPhone: true },
      // The fewest first: a print to make more of.
      accessorFn: (row) => printsLeft(row.item.print),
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
