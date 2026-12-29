import type { GalleryPaper } from "@/entities/gallery";
import type { TableFilter } from "@/shared/lib/tableView";

import { toTitleOptions } from "../../work/model/workReferences";
import type { PrintRow } from "./printsTableView";

/** The values of the filter by what is left, as named in the address. */
const stockOptions = [
  { label: "Есть распроданные размеры", value: "soldOut" },
  { label: "Всё в наличии", value: "inStock" },
] as const;

/** Whether a size of the print is sold out, on any paper. */
function hasSoldOutSize({ lines }: PrintRow): boolean {
  return lines.some(({ quantity }) => quantity === 0);
}

/**
 * The filters over the table of prints: by a paper the print is made on, and by whether a size of
 * it is sold out, the prints to make more of.
 */
export function createPrintFilters(papers: readonly GalleryPaper[]): TableFilter<PrintRow>[] {
  return [
    {
      id: "paper",
      label: "Бумага",
      matches: ({ print }, value) => print.papers.some(({ paperId }) => paperId === value),
      options: toTitleOptions(papers),
    },
    {
      id: "stock",
      label: "Наличие",
      matches: (row, value) => hasSoldOutSize(row) === (value === "soldOut"),
      options: stockOptions,
    },
  ];
}
