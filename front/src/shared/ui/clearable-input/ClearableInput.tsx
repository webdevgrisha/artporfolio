import { CloseIcon, TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Input, type InputProps } from "@/shared/ui/input";

import styles from "./ClearableInput.module.css";

interface ClearableInputProps extends Omit<InputProps, "endAdornment"> {
  /**
   * What the button does: `clear` empties the text, a cross, as the search fields; `remove` takes
   * out what the field is of, as a row of a list, a trash, as everywhere a thing is deleted.
   */
  action?: "clear" | "remove";
  clearLabel: string;
  /** Whether the input has a value; the clear button is shown only then. */
  hasValue: boolean;
  /**
   * Empties the value. The caller owns the value, so it also moves the focus back to the input:
   * the button disappears together with the value.
   */
  onClear: () => void;
}

export function ClearableInput({
  action = "clear",
  clearLabel,
  disabled,
  hasValue,
  onClear,
  ...inputProps
}: ClearableInputProps) {
  return (
    <Input
      {...inputProps}
      disabled={disabled}
      endAdornment={
        hasValue ? (
          <IconAction
            tooltipClassName={styles.clearTooltip}
            className={styles.clearButton}
            label={clearLabel}
            disabled={disabled}
            onClick={onClear}
          >
            {action === "remove" ? (
              <TrashIcon className={styles.removeIcon} />
            ) : (
              <CloseIcon className={styles.clearIcon} />
            )}
          </IconAction>
        ) : null
      }
    />
  );
}
