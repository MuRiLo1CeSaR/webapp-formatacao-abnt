"use client";

import { useId, useState } from "react";
import styles from "./linter-panel.module.css";

export type LinterSeverity = "error" | "warn" | "info";

export interface LinterItem {
  id: string;
  severity: LinterSeverity;
  message: string;
  /** Optional norm reference, e.g. "NBR 14724". */
  rule?: string;
}

export interface LinterPanelProps {
  items?: LinterItem[];
  title?: string;
  onDismiss?: (item: LinterItem) => void;
  onClear?: () => void;
}

const SEVERITY_LABEL: Record<LinterSeverity, string> = {
  error: "Erro",
  warn: "Aviso",
  info: "Informação",
};

function DismissIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path
        d="m4 4 8 8m0-8-8 8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CleanIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="m5 12.5 4.25 4.25L19 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LinterPanel({
  items = [],
  title = "Avisos de formatação",
  onDismiss,
  onClear,
}: LinterPanelProps) {
  const [dismissedIds, setDismissedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const titleId = useId();

  const visibleItems = items.filter((item) => !dismissedIds.has(item.id));

  function dismiss(item: LinterItem) {
    setDismissedIds((current) => {
      const next = new Set(current);
      next.add(item.id);
      return next;
    });
    onDismiss?.(item);
  }

  function clearAll() {
    setDismissedIds(new Set(items.map((item) => item.id)));
    onClear?.();
  }

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.headingGroup}>
          <p className={styles.eyebrow}>Revisão ABNT</p>
          <div className={styles.titleRow}>
            <h2 className={styles.title} id={titleId}>
              {title}
            </h2>
            <span
              className={styles.count}
              aria-label={`${visibleItems.length} avisos`}
            >
              {String(visibleItems.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={styles.clearButton}
          onClick={clearAll}
          disabled={visibleItems.length === 0}
        >
          Limpar todos
        </button>
      </header>

      <div className={styles.body} aria-live="polite">
        {visibleItems.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <CleanIcon />
            </span>
            <p className={styles.emptyTitle}>Nenhum aviso no momento</p>
            <p className={styles.emptyText}>
              A formatação está de acordo com as normas verificadas.
            </p>
          </div>
        ) : (
          <ul className={styles.list} role="list">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={styles.item}
                data-severity={item.severity}
              >
                <span className={styles.dot} aria-hidden="true" />
                <div className={styles.content}>
                  <p className={styles.message}>{item.message}</p>
                  <p className={styles.meta}>
                    <span className={styles.severityLabel}>
                      {SEVERITY_LABEL[item.severity]}
                    </span>
                    {item.rule ? (
                      <>
                        <span className={styles.separator} aria-hidden="true">
                          ·
                        </span>
                        <span className={styles.rule}>{item.rule}</span>
                      </>
                    ) : null}
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.dismissButton}
                  onClick={() => dismiss(item)}
                  aria-label={`Dispensar aviso: ${item.message}`}
                >
                  <DismissIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default LinterPanel;
