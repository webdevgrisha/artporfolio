import React from "react";
import { useController, useFormContext, useFormState } from "react-hook-form";

import { maxWorkMaterials } from "@/entities/gallery";
import { MultiSelect } from "@/shared/ui/multi-select";

import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import { toTitleOptions } from "../model/workReferences";

interface WorkMaterialsFieldProps {
  isSaving: boolean;
  materials: WorkReferences["materials"];
}

/** What the work is made of, in the order the site names them under the work. */
export function WorkMaterialsField({ isSaving, materials }: WorkMaterialsFieldProps) {
  const { control } = useFormContext<WorkFormValues>();
  const { dirtyFields, errors } = useFormState({ control });
  const { field } = useController({ control, name: "materialIds" });
  const options = React.useMemo(() => toTitleOptions(materials), [materials]);

  return (
    <MultiSelect
      label="Материалы"
      hint={`До ${String(maxWorkMaterials)}`}
      placeholder="Например: масло"
      options={options}
      ordered
      value={field.value}
      disabled={isSaving}
      error={errors.materialIds?.message}
      isModified={Boolean(dirtyFields.materialIds)}
      inputRef={field.ref}
      onBlur={field.onBlur}
      onChange={field.onChange}
    />
  );
}
