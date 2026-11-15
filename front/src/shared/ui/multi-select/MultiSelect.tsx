import clsx from "clsx";
import { useCombobox, useMultipleSelection } from "downshift";
import React from "react";

import { containsText } from "@/shared/lib/containsText";
import { useDropdownPosition } from "@/shared/lib/useDropdownPosition";
import { DropdownList } from "@/shared/ui/dropdown-list";
import { Field, useFieldIds } from "@/shared/ui/field";
import { CloseIcon } from "@/shared/ui/icon";

import styles from "./MultiSelect.module.css";

export interface MultiSelectOption {
  /** What the list and the chip show, such as «Живопись › Пейзаж». */
  label: string;
  value: string;
  /** Shown before the label in the list and the chip, such as a color swatch; only decoration. */
  icon?: React.ReactNode;
}

interface MultiSelectProps {
  className?: string;
  disabled?: boolean;
  error?: string;
  /** A short explanation under the control. */
  hint?: string;
  /** The text field of the list, which a form focuses to show an error. */
  inputRef?: React.Ref<HTMLInputElement>;
  /** Highlights a choice that differs from the saved one. An error takes precedence. */
  isModified?: boolean;
  label: string;
  /** Shown in the list when nothing matches what was typed. */
  noMatchesText?: string;
  onBlur?: () => void;
  /** Gets the chosen values. */
  onChange: (values: string[]) => void;
  /** Every choice, in the order of the list. */
  options: readonly MultiSelectOption[];
  /**
   * Whether the order of the chosen values means something, as of the materials a label names:
   * the chips then stand in the order of `value` and a new choice goes last. Otherwise they stand
   * in the order of the options.
   */
  ordered?: boolean;
  placeholder?: string;
  /** The chosen values; a value with no option, such as a deleted section, is not shown. */
  value: readonly string[];
}

function matches(option: MultiSelectOption, query: string): boolean {
  return containsText(option.label, query);
}

/**
 * Several choices from a list, such as the sections of a work: the chosen ones stand as chips in
 * the field, and typing narrows the list. It follows the WAI-ARIA combobox pattern through
 * Downshift: the arrows move in the list, Enter chooses, Backspace in the empty field removes the
 * last chip, and the left arrow moves to the chips.
 */
export function MultiSelect({
  className,
  disabled = false,
  error,
  hint,
  inputRef,
  isModified = false,
  label,
  noMatchesText = "Ничего не найдено",
  onBlur,
  onChange,
  options,
  ordered = false,
  placeholder,
  value,
}: MultiSelectProps) {
  const [query, setQuery] = React.useState("");
  const { controlId, describedBy, errorId, hintId } = useFieldIds({ error, hint });
  const labelId = `${controlId}-label`;
  const selectedOptions = React.useMemo(() => {
    if (!ordered) return options.filter((option) => value.includes(option.value));

    const optionByValue = new Map(options.map((option) => [option.value, option]));
    return value.flatMap((chosen) => optionByValue.get(chosen) ?? []);
  }, [options, ordered, value]);
  const items = React.useMemo(
    () => options.filter((option) => !value.includes(option.value) && matches(option, query)),
    [options, query, value],
  );

  function choose(next: readonly MultiSelectOption[]) {
    onChange(next.map((option) => option.value));
  }

  const { getDropdownProps, getSelectedItemProps, removeSelectedItem } =
    useMultipleSelection<MultiSelectOption>({
      itemToKey: (option) => option?.value,
      onSelectedItemsChange: ({ selectedItems }) => choose(selectedItems),
      selectedItems: selectedOptions,
    });
  const { getInputProps, getItemProps, getMenuProps, highlightedIndex, isOpen } =
    useCombobox<MultiSelectOption>({
      defaultHighlightedIndex: 0,
      inputId: controlId,
      inputValue: query,
      items,
      itemToKey: (option) => option?.value,
      itemToString: (option) => option?.label ?? "",
      labelId,
      onInputValueChange: ({ inputValue, type }) => {
        if (type === useCombobox.stateChangeTypes.InputChange) setQuery(inputValue);
      },
      onSelectedItemChange: ({ selectedItem }) => {
        if (!selectedItem) return;

        choose([...selectedOptions, selectedItem]);
        setQuery("");
      },
      // Nothing stays chosen in the combobox itself: a choice becomes a chip.
      selectedItem: null,
      // After a choice the list stays open on the same place, for the next one; a blur only
      // closes the list, it never chooses.
      stateReducer: (state, { changes, type }) => {
        switch (type) {
          case useCombobox.stateChangeTypes.InputKeyDownEnter:
          case useCombobox.stateChangeTypes.ItemClick:
            return { ...changes, highlightedIndex: state.highlightedIndex, isOpen: true };
          case useCombobox.stateChangeTypes.InputBlur:
            return { ...changes, selectedItem: null };
          default:
            return changes;
        }
      },
    });

  const { floatingStyles, setField, setList } = useDropdownPosition(isOpen);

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
        <div
          className={clsx(
            styles.control,
            isModified && styles.controlModified,
            error && styles.controlInvalid,
            disabled && styles.controlDisabled,
          )}
        >
          {selectedOptions.map((option, index) => (
            <span
              key={option.value}
              className={styles.chip}
              {...getSelectedItemProps({ index, selectedItem: option })}
            >
              {option.icon}
              {option.label}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Убрать ${option.label}`}
                disabled={disabled}
                // The chip, not the button, takes the focus: the keyboard removes it with Delete.
                tabIndex={-1}
                onClick={(event) => {
                  event.stopPropagation();
                  removeSelectedItem(option);
                }}
              >
                <CloseIcon className={styles.chipRemoveIcon} />
              </button>
            </span>
          ))}
          <input
            className={styles.input}
            placeholder={selectedOptions.length === 0 ? placeholder : undefined}
            disabled={disabled}
            {...getInputProps({
              // Downshift merges its own ref with this one.
              ...getDropdownProps({ preventKeyAction: isOpen, ref: inputRef }),
              "aria-describedby": describedBy,
              "aria-invalid": Boolean(error),
              onBlur,
            })}
          />
        </div>
        <DropdownList
          getItemProps={getItemProps}
          highlightedIndex={highlightedIndex}
          isOpen={isOpen}
          items={items}
          menuProps={getMenuProps({ ref: setList, style: floatingStyles })}
          noMatchesText={noMatchesText}
          renderItem={(option) => (
            <>
              {option.icon}
              {option.label}
            </>
          )}
        />
      </div>
    </Field>
  );
}
