import { useFormContext, useFormState } from "react-hook-form";

import type { PrintFormValues } from "../model/printFormSchema";
import styles from "./PrintSizesTable.module.css";

interface PrintLineErrorsProps {
  /** The columns of the table, so the line takes its whole width. */
  columnCount: number;
  isFirstOfPaper: boolean;
  paperIndex: number;
  sizeIndex: number;
}

/** The fields of a line in the order of its columns, named as their headings. */
const lineFields = [
  ["width", "Ширина"],
  ["height", "Высота"],
  ["quantity", "Осталось"],
  ["price", "Цена"],
  ["discount", "Скидка"],
] as const;

/**
 * The errors of a line of sizes in one line under it, each after the name of its field, where the
 * narrow cells would break their words; the cells keep their red frame. The fields themselves keep
 * their errors for a screen reader, so this line is for the eye only, and a phone, where each line
 * is a card with its errors under its fields, does without it.
 */
export function PrintLineErrors({
  columnCount,
  isFirstOfPaper,
  paperIndex,
  sizeIndex,
}: PrintLineErrorsProps) {
  const { control, getFieldState } = useFormContext<PrintFormValues>();
  const formState = useFormState({ control });
  const name = `papers.${paperIndex}.sizes.${sizeIndex}` as const;
  const paperError = isFirstOfPaper
    ? getFieldState(`papers.${paperIndex}.paperId`, formState).error?.message
    : undefined;
  const messages = [
    ...(paperError === undefined ? [] : [["Бумага", paperError] as const]),
    ...lineFields.flatMap(([field, title]) => {
      const message = getFieldState(`${name}.${field}`, formState).error?.message;

      return message === undefined ? [] : [[title, message] as const];
    }),
  ];

  if (messages.length === 0) return null;

  return (
    <tr className={styles.errorLine}>
      <td colSpan={columnCount}>
        <span className={styles.errorText} aria-hidden="true">
          {messages.map(([title, message]) => (
            <span key={title} className={styles.errorItem}>
              {`${title}: ${message.charAt(0).toLowerCase()}${message.slice(1)}`}
            </span>
          ))}
        </span>
      </td>
    </tr>
  );
}
