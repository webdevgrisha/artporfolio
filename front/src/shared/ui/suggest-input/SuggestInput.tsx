import clsx from "clsx";
import { useCombobox } from "downshift";
import React from "react";

import { containsText } from "@/shared/lib/containsText";
import { useDropdownPosition } from "@/shared/lib/useDropdownPosition";
import { DropdownList } from "@/shared/ui/dropdown-list";
import { Field, getFieldControlClassName, useFieldIds } from "@/shared/ui/field";
import { ChevronRightIcon } from "@/shared/ui/icon";

import styles from "./SuggestInput.module.css";

interface SuggestInputProps {
  /** Positions the field: the label, the control, the hint and the error. */
  className?: string;
  disabled?: boolean;
  error?: string;
  /** A short explanation under the control. */
  hint?: string;
  /** The text field, which a form focuses to show an error. */
  inputRef?: React.Ref<HTMLInputElement>;
  /** Highlights a value that differs from the saved one. An error takes precedence. */
  isModified?: boolean;
  label: string;
  onBlur?: () => void;
  onChange: (value: string) => void;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** What is likely to be typed, in the order of the list. */
  suggestions: readonly string[];
  value: string;
}

/** A suggestion as the list of the field shows it. */
interface Suggestion {
  value: string;
}

/**
 * Free text with suggestions, such as a city: the value is what was typed, and the list under the
 * field only helps to type it alike. Typing narrows the list; the arrows move in it and Enter puts
 * the highlighted one in the field. Nothing is highlighted until an arrow is pressed, so Enter after
 * a new word keeps it, and a suggestion that only contains it never replaces it. It follows the
 * WAI-ARIA combobox pattern through Downshift, as Combobox, which chooses only from its list.
 */
export function SuggestInput({
  className,
  disabled = false,
  error,
  hint,
  inputRef,
  isModified = false,
  label,
  onBlur,
  onChange,
  placeholder,
  suggestions,
  value,
}: SuggestInputProps) {
  // What was typed since the list opened; the whole list while nothing was, as from the chevron.
  const [query, setQuery] = React.useState("");
  const { controlId, describedBy, errorId, hintId } = useFieldIds({ error, hint });
  const labelId = `${controlId}-label`;
  const items = React.useMemo(
    () =>
      suggestions
        .filter((suggestion) => query === "" || containsText(suggestion, query))
        .map((suggestion) => ({ value: suggestion })),
    [suggestions, query],
  );
  const {
    getInputProps,
    getItemProps,
    getMenuProps,
    getToggleButtonProps,
    highlightedIndex,
    isOpen,
  } = useCombobox<Suggestion>({
    inputId: controlId,
    inputValue: value,
    items,
    itemToKey: (item) => item?.value,
    itemToString: (item) => item?.value ?? "",
    labelId,
    onInputValueChange: ({ inputValue, type }) => {
      if (type === useCombobox.stateChangeTypes.InputChange) setQuery(inputValue);
      onChange(inputValue);
    },
    onIsOpenChange: ({ isOpen: opened }) => {
      if (!opened) setQuery("");
    },
    // The field holds text, not a choice: nothing stays selected.
    selectedItem: null,
    // Leaving the field or Escape only closes the list and keeps what was typed: a blur never puts
    // a suggestion in, and Escape never empties the field. Nor does the selection, held empty, set
    // the text back to nothing once a suggestion is put in it.
    stateReducer: (state, { changes, type }) => {
      switch (type) {
        case useCombobox.stateChangeTypes.InputBlur:
        case useCombobox.stateChangeTypes.InputKeyDownEscape:
        case useCombobox.stateChangeTypes.ControlledPropUpdatedSelectedItem:
          return { ...changes, inputValue: state.inputValue };
        default:
          return changes;
      }
    },
  });
  // A list with nothing in it stays closed: a new word is welcome, not a miss.
  const isShown = isOpen && items.length > 0;
  const { floatingStyles, setField, setList } = useDropdownPosition(isShown);

  return (
    <Field
      className={className}
      controlId={controlId}
      error={error}
      errorId={errorId}
      hint={hint}
      hintId={hintId}
      label={label}
      labelId={labelId}
    >
      <div ref={setField} className={styles.controlWrapper}>
        <input
          className={clsx(getFieldControlClassName(isModified), styles.control)}
          placeholder={placeholder}
          disabled={disabled}
          {...getInputProps({
            // Downshift merges its own ref with this one.
            ref: inputRef,
            "aria-describedby": describedBy,
            "aria-invalid": Boolean(error),
            onBlur,
          })}
        />
        {suggestions.length > 0 ? (
          <button
            type="button"
            className={styles.toggle}
            aria-label={isShown ? "Закрыть подсказки" : "Показать подсказки"}
            disabled={disabled}
            {...getToggleButtonProps()}
          >
            <ChevronRightIcon className={clsx(styles.chevron, isShown && styles.chevronOpen)} />
          </button>
        ) : null}
        <DropdownList
          getItemProps={getItemProps}
          highlightedIndex={highlightedIndex}
          isOpen={isShown}
          items={items}
          menuProps={getMenuProps({ ref: setList, style: floatingStyles })}
          renderItem={(item) => item.value}
        />
      </div>
    </Field>
  );
}
