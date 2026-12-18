import { useController, useFormContext, useFormState } from "react-hook-form";

import { RadioGroup } from "@/shared/ui/radio-group";

import type { WorkReferences } from "../model/useWorkReferences";
import { workFormatOptions } from "../model/workFormat";
import type { WorkFormValues } from "../model/workFormSchema";
import { WorkDateFields } from "./WorkDateFields";
import { WorkMaterialsField } from "./WorkMaterialsField";
import { WorkPlaceFields } from "./WorkPlaceFields";
import { WorkSizeFields } from "./WorkSizeFields";

interface WorkAboutFieldsProps {
  isSaving: boolean;
  materials: WorkReferences["materials"];
}

/**
 * What the work is, as the caption of a work reads on the site and on a museum label: when it was
 * made, what of, its format and size, then where; they register in this order.
 */
export function WorkAboutFields({ isSaving, materials }: WorkAboutFieldsProps) {
  const { control } = useFormContext<WorkFormValues>();
  const { dirtyFields } = useFormState({ control });
  // Radio buttons always hold a choice, so the format is never invalid and needs no ref.
  const { field: formatField } = useController({ control, name: "format" });

  return (
    <>
      <WorkDateFields isSaving={isSaving} />
      <WorkMaterialsField isSaving={isSaving} materials={materials} />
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
      <WorkPlaceFields isSaving={isSaving} />
    </>
  );
}
