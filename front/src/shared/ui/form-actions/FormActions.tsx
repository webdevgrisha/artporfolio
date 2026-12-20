import clsx from "clsx";
import React from "react";

import { Button } from "@/shared/ui/button";
import { ArrowLeftIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Spinner } from "@/shared/ui/spinner";
import { VisuallyHidden } from "@/shared/ui/visually-hidden";

import styles from "./FormActions.module.css";

const revertLabel = "Отменить изменения";

interface FormActionsProps {
  className?: string;
  /** Shows the revert button. */
  hasUnsavedChanges: boolean;
  /** Disables the buttons and shows a spinner in the save button. */
  isSaving: boolean;
  /** Brings back the saved values. */
  onRevert: () => void;
}

/**
 * The revert and save buttons of an edit form, in a bar that stays at the bottom of the screen while
 * the form is in view. The save button submits the form around it; it keeps its place at the end,
 * and the revert arrow comes before it with the changes, pointing back, so it never moves it.
 */
export function FormActions({
  className,
  hasUnsavedChanges,
  isSaving,
  onRevert,
}: FormActionsProps) {
  const saveButtonRef = React.useRef<HTMLButtonElement>(null);

  function revert() {
    onRevert();
    // The revert button disappears together with the changes, so the focus moves to its neighbour.
    saveButtonRef.current?.focus();
  }

  return (
    // Marked for the room the page keeps above the bar when it scrolls to a field (globals.css).
    <div className={clsx(styles.root, className)} data-form-actions>
      {hasUnsavedChanges ? (
        <IconAction label={revertLabel} disabled={isSaving} onClick={revert}>
          <ArrowLeftIcon />
        </IconAction>
      ) : null}
      <Button
        ref={saveButtonRef}
        className={styles.saveButton}
        type="submit"
        variant="filled"
        disabled={isSaving}
        aria-busy={isSaving}
      >
        {isSaving ? (
          <>
            <Spinner />
            <VisuallyHidden>Сохранение</VisuallyHidden>
          </>
        ) : (
          "Сохранить"
        )}
      </Button>
    </div>
  );
}
