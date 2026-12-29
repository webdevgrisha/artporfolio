import type { GalleryCollection } from "@/entities/gallery";
import { routes } from "@/shared/config/routes";
import { ConfirmDeleteDialog } from "@/shared/ui/confirm-dialog";
import { DeletePanel, useDeleteAndLeave } from "@/shared/ui/delete-panel";

import { describeCollectionDeletion } from "../model/collectionDeletion";
import { useDeleteCollection, useDeletingCollectionIds } from "../model/useDeleteCollection";

interface DeleteCollectionPanelProps {
  /** The collection as saved: its works stay in the gallery. */
  collection: GalleryCollection;
}

/** The deletion of a collection from its page, after the question its list asks too. */
export function DeleteCollectionPanel({ collection }: DeleteCollectionPanelProps) {
  const { mutate: deleteCollection } = useDeleteCollection();
  const isDeleting = useDeletingCollectionIds().includes(collection.id);
  const confirmation = useDeleteAndLeave(deleteCollection, routes.galleryCollections);
  const description = describeCollectionDeletion(collection.workIds.length);

  return (
    <>
      <DeletePanel
        buttonLabel="Удалить коллекцию"
        description={description}
        disabled={isDeleting}
        onDelete={() => confirmation.ask(collection)}
      />
      <ConfirmDeleteDialog
        isOpen={confirmation.pending !== undefined}
        title={`Удалить коллекцию «${collection.title}»?`}
        description={description}
        onCancel={confirmation.cancel}
        onConfirm={confirmation.confirm}
      />
    </>
  );
}
