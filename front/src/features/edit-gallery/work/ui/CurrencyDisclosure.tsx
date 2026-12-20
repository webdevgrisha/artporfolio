import type React from "react";

import { ChevronRightIcon } from "@/shared/ui/icon";

import styles from "./CurrencyDisclosure.module.css";

interface CurrencyDisclosureProps {
  children: React.ReactNode;
}

/**
 * The prices in other currencies, folded until asked for, as they take much room and are only to be
 * checked: in a frame as the fields of the admin, opened by its heading as tall as a field, its
 * chevron turning as a select's. Used for the price of a work and for the sizes of a print.
 */
export function CurrencyDisclosure({ children }: CurrencyDisclosureProps) {
  return (
    <details className={styles.root}>
      <summary className={styles.summary}>
        <span className={styles.label}>
          <span>Цены в валютах</span>
          <span className={styles.hint}>со скидкой, как на сайте</span>
        </span>
        <ChevronRightIcon className={styles.chevron} />
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
