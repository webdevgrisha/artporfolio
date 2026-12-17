import clsx from "clsx";
import React, { type ReactNode } from "react";

import styles from "./WorkFields.module.css";

interface WorkFieldGroupProps {
  /** The fields. */
  children: ReactNode;
  /** Changes the group's own room, such as a table across the whole form. */
  className?: string;
  title: string;
}

/** Fields of a work form under their heading. */
export function WorkFieldGroup({ children, className, title }: WorkFieldGroupProps) {
  const headingId = React.useId();

  return (
    <section className={clsx(styles.group, className)} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {title}
      </h2>
      {children}
    </section>
  );
}
