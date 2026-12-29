import clsx from "clsx";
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
  /** A look of its own, such as the 0 of a size sold out. */
  className?: string;
  disabled: boolean;
  inputMode: "decimal" | "numeric";
  /** Read by a screen reader; the heading of its column shows it to the eye, a phone above it. */
  label: string;
  name: FieldPathByValue<PrintFormValues, string>;
  placeholder?: string;
  /** Fields checked again when this one changes, such as the other sizes of the paper. */
  deps?: FieldPath<PrintFormValues>[];
  /** What the text becomes once the field is left, such as a price split into thousands. */
  tidy?: (text: string) => string;
}

/** A field of a size on a line of the table of sizes; its error shows under it, as any field's. */
export function PrintCellInput({
  className,
  deps,
  disabled,
  inputMode,
  label,
  name,
  placeholder,
  tidy,
}: PrintCellInputProps) {
  const { control, setValue } = useFormContext<PrintFormValues>();
  // Controlled, as a line moves to the sizes of another paper and its fields change their names.
  const { field, fieldState } = useController({ control, name, rules: { deps } });

  return (
    <Input
      className={clsx(styles.field, className)}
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
      onBlur={(event) => {
        // Through the form, so an unchanged value is not marked.
        if (tidy) setValue(name, tidy(event.target.value), { shouldDirty: true });
        field.onBlur();
      }}
      onChange={field.onChange}
    />
  );
}
