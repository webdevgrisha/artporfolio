import type { GalleryWorkSummary } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DeletePanel, useDeleteAndLeave } from "@/shared/ui/delete-panel";

import { printDeletionDescription } from "../model/printDeletion";
import { useDeletePrint, useDeletingPrintIds } from "../model/useDeletePrint";

interface DeletePrintPanelProps {
  /** The work the print is of, which names it. */
  work: GalleryWorkSummary;
}

/** The deletion of a print from its page, after the question the list of prints asks too. */
export function DeletePrintPanel({ work }: DeletePrintPanelProps) {
  const { mutate: deletePrint } = useDeletePrint();
  const isDeleting = useDeletingPrintIds().includes(work.id);
  const confirmation = useDeleteAndLeave(deletePrint, routes.galleryPrints);

  return (
    <>
      <DeletePanel
        buttonLabel="Удалить принт"
        description={printDeletionDescription}
        disabled={isDeleting}
        onDelete={() => confirmation.ask({ id: work.id })}
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить принт работы «${work.title}»?`}
        description={printDeletionDescription}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
