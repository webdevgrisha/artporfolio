import type { ReactNode } from "react";

import styles from "./PhoneDetails.module.css";

interface PhoneDetailsProps {
  children: ReactNode;
}

/**
 * A line under the title of a row, on a phone only, with what its row is opened for, such as the
 * status and the price: a phone hides the columns that show them, see `hiddenOnPhone`. A wider
 * screen hides the line instead, so neither the eye nor a screen reader meets the same thing twice.
 */
export function PhoneDetails({ children }: PhoneDetailsProps) {
  return <div className={styles.root}>{children}</div>;
}
