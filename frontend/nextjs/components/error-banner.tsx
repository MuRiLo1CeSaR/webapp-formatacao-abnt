"use client";

import { IconX } from "./icons";
import styles from "./error-banner.module.css";

export interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
  status?: number;
}

function variantOf(status?: number): "error" | "validation" | "critical" {
  if (status === 500) return "critical";
  if (status === 422) return "validation";
  return "error";
}

const VARIANT_LABEL: Record<"error" | "validation" | "critical", string> = {
  error: "Não foi possível concluir",
  validation: "Revise os dados",
  critical: "O servidor falhou",
};

export function ErrorBanner({ message, onDismiss, status }: ErrorBannerProps) {
  if (!message) return null;
  const variant = variantOf(status);

  return (
    <div
      className={[styles.banner, styles[variant]].filter(Boolean).join(" ")}
      role="alert"
    >
      <span className={styles.label}>{VARIANT_LABEL[variant]}</span>
      <span className={styles.body}>{message}</span>
      <button
        type="button"
        className={styles.dismiss}
        onClick={onDismiss}
        aria-label="Fechar aviso"
      >
        <IconX />
      </button>
    </div>
  );
}

export default ErrorBanner;
