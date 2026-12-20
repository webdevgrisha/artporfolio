import React from "react";

import { Button } from "@/shared/ui/button";

import styles from "./DeletePanel.module.css";

interface DeletePanelProps {
  /** What the button does, naming the thing: «Удалить работу». */
  buttonLabel: string;
  /** What is lost, the words of the question that follows. */
  description: string;
  /** While the thing is being deleted. */
  disabled?: boolean;
  /** Asks first; deleting is never one click. */
  onDelete: () => void;
}

/**
 * The deletion of what a page edits, at its very end after its form, under a line: rare and for
 * good, so far from the save bar and the switches used often, and with room to say what is lost
 * before the question.
 */
export function DeletePanel({ buttonLabel, description, disabled, onDelete }: DeletePanelProps) {
  const headingId = React.useId();

  return (
    <section className={styles.root} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        Удаление
      </h2>
      <p className={styles.description}>{description}</p>
      <Button tone="danger" disabled={disabled} onClick={onDelete}>
        {buttonLabel}
      </Button>
    </section>
  );
}
