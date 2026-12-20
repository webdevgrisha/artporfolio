import { useNavigate } from "react-router";

import { useConfirmation } from "@/shared/lib/useConfirmation";
import { useAllowNextNavigation } from "@/shared/ui/unsaved-changes";

/**
 * A deletion from the page of the thing deleted, after a question: once confirmed, the deletion
 * starts and its list opens at once, where the line shows it under way and a toast tells how it
 * went. The page leaves first, so it never loads the thing again as it goes; unsaved changes of it
 * are not asked about, as they go with it.
 */
export function useDeleteAndLeave<TSubject>(remove: (subject: TSubject) => void, listPath: string) {
  const navigate = useNavigate();
  const allowNextNavigation = useAllowNextNavigation();

  return useConfirmation<TSubject>((subject) => {
    remove(subject);
    allowNextNavigation(listPath);
    // Back from the list does not lead to the page of what is gone.
    void navigate(listPath, { replace: true });
  });
}
