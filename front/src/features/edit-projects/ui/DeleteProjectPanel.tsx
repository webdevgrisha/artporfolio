import type { Project } from "@/entities/project";
import { routes } from "@/shared/config/routes";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DeletePanel, useDeleteAndLeave } from "@/shared/ui/delete-panel";

import { projectDeletionDescription } from "../model/projectDeletion";
import { useDeleteProject, useDeletingProjectIds } from "../model/useDeleteProject";

interface DeleteProjectPanelProps {
  /** The project as saved. */
  project: Project;
}

/** The deletion of a project from its page, after the question the list of projects asks too. */
export function DeleteProjectPanel({ project }: DeleteProjectPanelProps) {
  const { mutate: deleteProject } = useDeleteProject();
  const isDeleting = useDeletingProjectIds().includes(project.id);
  const confirmation = useDeleteAndLeave(deleteProject, routes.projectsAll);

  return (
    <>
      <DeletePanel
        buttonLabel="Удалить проект"
        description={projectDeletionDescription}
        disabled={isDeleting}
        onDelete={() => confirmation.ask(project)}
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить проект «${project.title}»?`}
        description={projectDeletionDescription}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
