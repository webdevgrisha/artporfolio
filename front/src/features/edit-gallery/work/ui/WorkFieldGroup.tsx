import clsx from "clsx";
import React, { type ReactNode } from "react";

import styles from "./WorkFields.module.css";

interface WorkFieldGroupProps {
  /** The fields. */
  children: ReactNode;
  /** Changes the group's own room, such as a table across the whole form. */
  className?: string;
  /** What holds for the whole group, read with its heading, close under it (docs/FORMS.md, rule 16). */
  hint?: string;
  /**
   * Leaves the heading out where the fields name the group themselves, such as a frame that opens
   * by its name; the section keeps the title for screen readers.
   */
  isTitleHidden?: boolean;
  title: string;
}

/** Fields of a work form under their heading. */
export function WorkFieldGroup({
  children,
  className,
  hint,
  isTitleHidden = false,
  title,
}: WorkFieldGroupProps) {
  const headingId = React.useId();

  return (
    <section
      className={clsx(styles.group, className)}
      aria-label={isTitleHidden ? title : undefined}
      aria-labelledby={isTitleHidden ? undefined : headingId}
    >
      {isTitleHidden ? null : (
        <div className={styles.head}>
          <h2 id={headingId} className={styles.heading}>
            {title}
          </h2>
          {hint ? <p className={styles.groupHint}>{hint}</p> : null}
        </div>
      )}
      {children}
    </section>
  );
}
