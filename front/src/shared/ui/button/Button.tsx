import clsx from "clsx";
import type { ComponentPropsWithRef } from "react";

import styles from "./Button.module.css";

interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /**
   * `filled` is the main action of a screen, one look across the admin, such as saving a form;
   * `outlined` a secondary one; `text` drops the border and the minimum width, for a minor one.
   */
  variant?: "filled" | "outlined" | "text";
  /** `danger` marks an action that discards or destroys data. */
  tone?: "default" | "danger";
}

export function Button({
  children,
  className,
  ref,
  tone = "default",
  type = "button",
  variant = "outlined",
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      ref={ref}
      className={clsx(
        styles.root,
        variant === "filled" && styles.filled,
        variant === "text" && styles.text,
        tone === "danger" && styles.danger,
        className,
      )}
      type={type}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
