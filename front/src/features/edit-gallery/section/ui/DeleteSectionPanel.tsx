import type { GallerySection, WorkUsages } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DeletePanel, useDeleteAndLeave } from "@/shared/ui/delete-panel";

import { usageOf } from "../../model/workUsage";
import { describeSectionDeletion } from "../model/sectionDeletion";
import { useDeleteSection, useDeletingSectionIds } from "../model/useDeleteSection";

interface DeleteSectionPanelProps {
  /** The section as saved, with its subsections. */
  section: GallerySection;
  /** How many works each section has, to tell what the deletion leaves them. */
  usages: WorkUsages;
}

/** The deletion of a section from its page, after the question the list of sections asks too. */
export function DeleteSectionPanel({ section, usages }: DeleteSectionPanelProps) {
  const { mutate: deleteSection } = useDeleteSection();
  const isDeleting = useDeletingSectionIds().includes(section.id);
  const confirmation = useDeleteAndLeave(deleteSection, routes.gallerySections);
  const description = describeSectionDeletion(section, usageOf(usages, section.id));

  return (
    <>
      <DeletePanel
        buttonLabel="Удалить раздел"
        description={description}
        disabled={isDeleting}
        onDelete={() => confirmation.ask(section)}
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить раздел «${section.title}»?`}
        description={description}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
