import { useController, useFormContext, useFormState } from "react-hook-form";

import { RadioGroup } from "@/shared/ui/radio-group";

import { workFormatOptions } from "../model/workFormat";
import type { WorkFormValues } from "../model/workFormSchema";
import { WorkDateFields } from "./WorkDateFields";
import { WorkPlaceFields } from "./WorkPlaceFields";
import { WorkSizeFields } from "./WorkSizeFields";

interface WorkFormatFieldsProps {
  isSaving: boolean;
}

/** What the work is made up of, its size, and when and where it was made; they register in order. */
export function WorkFormatFields({ isSaving }: WorkFormatFieldsProps) {
  const { control } = useFormContext<WorkFormValues>();
  const { dirtyFields } = useFormState({ control });
  // Radio buttons always hold a choice, so the format is never invalid and needs no ref.
  const { field: formatField } = useController({ control, name: "format" });

  return (
    <>
      <RadioGroup
        label="Формат"
        name={formatField.name}
        options={workFormatOptions}
        value={formatField.value}
        disabled={isSaving}
        isModified={Boolean(dirtyFields.format)}
        onChange={formatField.onChange}
      />
      <WorkSizeFields isSaving={isSaving} />
      <WorkDateFields isSaving={isSaving} />
      <WorkPlaceFields isSaving={isSaving} />
    </>
  );
}
