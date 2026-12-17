import {
  type FieldPath,
  type FieldPathByValue,
  useController,
  useFormContext,
} from "react-hook-form";

import { Input } from "@/shared/ui/input";

import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintSizesTable.module.css";

interface PrintCellInputProps {
  disabled: boolean;
  inputMode: "decimal" | "numeric";
  /** Read by a screen reader; the heading of its column shows it to the eye, a phone above it. */
  label: string;
  name: FieldPathByValue<PrintFormValues, string>;
  placeholder?: string;
  /** Fields checked again when this one changes, such as the other sizes of the paper. */
  deps?: FieldPath<PrintFormValues>[];
}

/** A field of a size on a line of the table of sizes; its error shows under it, as any field's. */
export function PrintCellInput({
  deps,
  disabled,
  inputMode,
  label,
  name,
  placeholder,
}: PrintCellInputProps) {
  const { control } = useFormContext<PrintFormValues>();
  // Controlled, as a line moves to the sizes of another paper and its fields change their names.
  const { field, fieldState } = useController({ control, name, rules: { deps } });

  return (
    <Input
      className={styles.field}
      label={label}
      inputMode={inputMode}
      autoComplete="off"
      placeholder={placeholder}
      disabled={disabled}
      error={fieldState.error?.message}
      isModified={fieldState.isDirty}
      ref={field.ref}
      name={field.name}
      value={field.value}
      onBlur={field.onBlur}
      onChange={field.onChange}
    />
  );
}
