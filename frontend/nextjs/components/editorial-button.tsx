"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import styles from "./editorial-button.module.css";

export type EditorialButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger";

export type EditorialButtonSize = "sm" | "md" | "lg";

export interface EditorialButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: EditorialButtonVariant;
  size?: EditorialButtonSize;
  fullWidth?: boolean;
}

export const EditorialButton = forwardRef<
  HTMLButtonElement,
  EditorialButtonProps
>(function EditorialButton(
  {
    variant = "primary",
    size = "md",
    fullWidth = false,
    className,
    type = "button",
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button ref={ref} type={type} className={classes} {...rest}>
      <span className={styles.label}>{children}</span>
    </button>
  );
});

EditorialButton.displayName = "EditorialButton";

export default EditorialButton;
