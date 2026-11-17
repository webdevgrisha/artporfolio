import { useController, useFormContext } from "react-hook-form";

import { formatWorkDate, type GalleryWorkSummary } from "@/entities/gallery";
import { Combobox } from "@/shared/ui/combobox";

import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintFields.module.css";

interface PrintWorkChoiceProps {
  isSaving: boolean;
  /** The works without a print, in the order the site shows them. */
  works: readonly GalleryWorkSummary[];
}

/**
 * The work a new print is of, found by its title: one without a print, as a work has one print at
 * most. Each is named with its date, as works of one title are told apart.
 */
export function PrintWorkChoice({ isSaving, works }: PrintWorkChoiceProps) {
  const { control } = useFormContext<PrintFormValues>();
  const { field, fieldState } = useController({ control, name: "workId" });
  const options = works.map((work) => ({
    label: `${work.title}, ${formatWorkDate(work)}`,
    value: work.id,
  }));

  return (
    <Combobox
      className={styles.workChoice}
      label="Работа"
      hint={
        works.length === 0
          ? "У всех работ уже есть принт"
          : "Только работы без принта: у работы один принт"
      }
      placeholder="Начните вводить название"
      options={options}
      disabled={isSaving || works.length === 0}
      error={fieldState.error?.message}
      isModified={fieldState.isDirty}
      inputRef={field.ref}
      value={field.value}
      onBlur={field.onBlur}
      onChange={field.onChange}
    />
  );
}
