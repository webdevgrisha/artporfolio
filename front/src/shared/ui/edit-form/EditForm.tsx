import clsx from "clsx";
import type { FormEventHandler, ReactNode } from "react";

import { FormActions } from "@/shared/ui/form-actions";
import { useReportUnsavedChanges } from "@/shared/ui/unsaved-changes";

import styles from "./EditForm.module.css";

export interface EditFormProps {
  /** The fields. */
  children: ReactNode;
  className?: string;
  /**
   * How wide the fields run, for the buttons to end where they do: the readable column of most
   * forms, a list, or the whole form, as a wide table.
   */
  fieldsWidth?: "column" | "list" | "full";
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  /** Brings back the saved values. */
  onRevert: () => void;
  /** Usually react-hook-form's `handleSubmit`; the schema validates, not the browser. */
  onSubmit: FormEventHandler<HTMLFormElement>;
}

/**
 * A form that edits saved data: the fields, then the revert and save buttons at the bottom.
 * Leaving the page with unsaved changes asks first; a page may have several such forms. Its props,
 * but the fields, come from `useSavedForm`.
 */
export function EditForm({
  children,
  className,
  fieldsWidth = "column",
  hasUnsavedChanges,
  isSaving,
  onRevert,
  onSubmit,
}: EditFormProps) {
  useReportUnsavedChanges(hasUnsavedChanges);

  return (
    <form
      className={clsx(
        styles.root,
        fieldsWidth === "list" && styles.listWidth,
        fieldsWidth === "full" && styles.fullWidth,
        className,
      )}
      noValidate
      onSubmit={onSubmit}
    >
      {children}
      <FormActions
        className={styles.actions}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        onRevert={onRevert}
      />
    </form>
  );
}
