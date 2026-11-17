import clsx from "clsx";
import type { ReactNode } from "react";

import type { PrintLine } from "../model/printLines";
import styles from "./PrintsList.module.css";

interface PrintLinesCellProps {
  lines: readonly PrintLine[];
  /** What the column shows of a line; nothing keeps the line, so the next ones stay level. */
  render: (line: PrintLine) => ReactNode;
}

/**
 * One column of the sizes of a print, a line for each, level with the same line of the other
 * columns; the sizes of a paper start a little lower than those of the paper before. A size on
 * sale is two lines tall in every column, as its price has its discount under it.
 */
export function PrintLinesCell({ lines, render }: PrintLinesCellProps) {
  return (
    <ul className={styles.lines}>
      {lines.map((line) => (
        <li
          key={line.id}
          className={clsx(
            styles.line,
            line.paperTitle !== null && styles.paperStart,
            line.price.discountPercent !== null && styles.discounted,
          )}
        >
          {render(line)}
        </li>
      ))}
    </ul>
  );
}
