import React from "react";

import type { GalleryPaper, GalleryPrint, GalleryWorkSummary } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";
import { useConfirmation } from "@/shared/lib/useConfirmation";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DataTable } from "@/shared/ui/data-table";

import { printDeletionDescription } from "../model/printDeletion";
import { createPrintFilters } from "../model/printFilters";
import {
  matchesPrintQuery,
  type PrintRow,
  printsSortableColumns,
  toPrintRows,
} from "../model/printsTableView";
import { useDeletePrint, useDeletingPrintIds } from "../model/useDeletePrint";
import styles from "./PrintsList.module.css";
import { printsColumns } from "./printsColumns";

interface PrintsListProps {
  className?: string;
  /** The papers of the gallery, to name the papers of each print. */
  papers: readonly GalleryPaper[];
  /** The print of every work that has one. */
  prints: readonly GalleryPrint[];
  /** Every work, in the order the site shows them: the prints come in the order of their works. */
  works: readonly GalleryWorkSummary[];
}

/**
 * The print of every work that has one, in a table, filtered by its papers and by what is left of
 * it; a print opens by the pencil and is deleted
 * after a confirmation, its work staying.
 */
export function PrintsList({ className, papers, prints, works }: PrintsListProps) {
  const { mutate: deletePrint } = useDeletePrint();
  const deletingIds = useDeletingPrintIds();
  // Named, as the deletion needs only the id, and the question shows the rest.
  const confirmation = useConfirmation<PrintRow>(deletePrint);
  const { ask } = confirmation;
  const rows = React.useMemo(() => toPrintRows(prints, works, papers), [papers, prints, works]);
  const filters = React.useMemo(() => createPrintFilters(papers), [papers]);
  const columns = React.useMemo(
    () => printsColumns({ deletingIds, onDelete: ask }),
    [ask, deletingIds],
  );

  return (
    <>
      <DataTable
        className={className}
        tableClassName={styles.table}
        caption="Принты"
        columns={columns}
        items={rows}
        filters={filters}
        getId={(row) => row.id}
        matches={matchesPrintQuery}
        sortableColumns={printsSortableColumns}
        searchLabel="Поиск по названию работы"
        addLink={{ label: "Добавить принт", to: routes.galleryPrintNew }}
        emptyText="Принтов пока нет"
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить принт работы «${confirmation.pending?.title ?? ""}»?`}
        description={printDeletionDescription}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
