import type { GalleryWork } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DeletePanel, useDeleteAndLeave } from "@/shared/ui/delete-panel";

import { useDeleteWork, useDeletingWorkIds } from "../model/useDeleteWork";
import { describeWorkDeletion } from "../model/workDeletion";

interface DeleteWorkPanelProps {
  /** The work as saved: its print, if any, goes with it. */
  work: GalleryWork;
}

/** The deletion of a work from its page, after the question the list of works asks too. */
export function DeleteWorkPanel({ work }: DeleteWorkPanelProps) {
  const { mutate: deleteWork } = useDeleteWork();
  const isDeleting = useDeletingWorkIds().includes(work.id);
  const confirmation = useDeleteAndLeave(deleteWork, routes.galleryWorks);
  const description = describeWorkDeletion(work.print !== null);

  return (
    <>
      <DeletePanel
        buttonLabel="Удалить работу"
        description={description}
        disabled={isDeleting}
        onDelete={() => confirmation.ask(work)}
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить работу «${work.title}»?`}
        description={description}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
