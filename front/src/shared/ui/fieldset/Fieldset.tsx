import clsx from "clsx";
import type { ReactNode } from "react";

import { FieldError, FieldHint, useFieldIds } from "@/shared/ui/field";

import styles from "./Fieldset.module.css";

interface FieldsetProps {
  /** The controls of the group. */
  children: ReactNode;
  className?: string;
  /** Disables every control inside, as a native fieldset does. */
  disabled?: boolean;
  error?: string;
  /** A short explanation of the group, where `hintPlacement` puts it. */
  hint?: string;
  /**
   * Where the hint stands. Under the controls by default, as under a field, for a group that is one
   * control, such as a framed list. Under the legend for a group of several fields, so it reads as
   * holding for all of them, not for the last one (docs/FORMS.md, rule 16).
   */
  hintPlacement?: "afterControls" | "afterLegend";
  /** Names the group, in the look of the label of a field. */
  legend: string;
}

/** A group of controls named by its legend, with its hint and error, as a Field is for one. */
export function Fieldset({
  children,
  className,
  disabled,
  error,
  hint,
  hintPlacement = "afterControls",
  legend,
}: FieldsetProps) {
  const { describedBy, errorId, hintId } = useFieldIds({ error, hint });
  const hintElement = hint ? <FieldHint id={hintId}>{hint}</FieldHint> : null;

  return (
    <fieldset
      className={clsx(styles.root, className)}
      disabled={disabled}
      aria-describedby={describedBy}
    >
      <legend className={styles.legend}>{legend}</legend>
      {hintPlacement === "afterLegend" ? hintElement : null}
      {children}
      {hintPlacement === "afterControls" ? hintElement : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </fieldset>
  );
}
