import React, { type ReactNode } from "react";
import { useController, useFormContext } from "react-hook-form";

import { Checkbox } from "@/shared/ui/checkbox";
import { FieldHint } from "@/shared/ui/field";
import { Frame, FrameRow, FrameRowLabel } from "@/shared/ui/frame-list";

import type { WorkFormValues } from "../model/workFormSchema";
import styles from "./WorkFields.module.css";

interface WorkPublishedFieldProps {
  /** At the end of the row of the switch, such as the page of the work on the site. */
  aside?: ReactNode;
  isSaving: boolean;
}

/** Whether the site shows the work: the switch of the work, at the top of its form. */
export function WorkPublishedField({ aside, isSaving }: WorkPublishedFieldProps) {
  const { control } = useFormContext<WorkFormValues>();
  // A checkbox always holds a value, so it is never invalid and needs no ref, as the format.
  const { field, fieldState } = useController({ control, name: "published" });
  const id = React.useId();

  return (
    <div className={styles.status}>
      <div className={styles.statusRow}>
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
        {aside}
      </div>
      <FieldHint id={`${id}-hint`}>
        Скрытая работа остаётся здесь, её можно показать позже
      </FieldHint>
    </div>
  );
}
