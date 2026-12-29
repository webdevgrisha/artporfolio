import React from "react";
import { useController, useFormContext } from "react-hook-form";

import { Checkbox } from "@/shared/ui/checkbox";
import { FieldHint } from "@/shared/ui/field";
import { Frame, FrameRow, FrameRowLabel } from "@/shared/ui/frame-list";

import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintFields.module.css";

interface PrintPublishedFieldProps {
  isSaving: boolean;
}

/**
 * Whether the site offers the print, as a work is shown or hidden; it does not follow its work, so
 * a print stays shown while its work is hidden.
 */
export function PrintPublishedField({ isSaving }: PrintPublishedFieldProps) {
  const { control } = useFormContext<PrintFormValues>();
  // A checkbox always holds a value, so it is never invalid and needs no ref, as the work's.
  const { field, fieldState } = useController({ control, name: "published" });
  const id = React.useId();

  return (
    <div className={styles.status}>
      <Frame className={styles.published} isModified={fieldState.isDirty}>
        <FrameRow>
          <FrameRowLabel htmlFor={id}>Показывать на сайте</FrameRowLabel>
          <Checkbox
            className={styles.publishedCheckbox}
            id={id}
            aria-describedby={`${id}-hint`}
            checked={field.value}
            disabled={isSaving}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
        </FrameRow>
      </Frame>
      <FieldHint id={`${id}-hint`}>
        Скрытый принт остаётся здесь, его можно показать позже. Он не зависит от работы
      </FieldHint>
    </div>
  );
}
