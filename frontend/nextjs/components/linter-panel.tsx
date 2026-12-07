"use client";

import { useId, useState } from "react";
import { IconCheck, IconX } from "./icons";
import styles from "./linter-panel.module.css";

export type LinterSeverity = "error" | "warn" | "info";

export interface LinterItem {
  id: string;
  severity: LinterSeverity;
  message: string;
  /** Referência da norma, ex.: "NBR 14724". */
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
  info: "Observação",
};

function pluralize(count: number) {
  return count === 1 ? "1 apontamento" : `${count} apontamentos`;
}

export function LinterPanel({
  items = [],
  title = "Revisão das normas",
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
        <div className={styles.heading}>
          <h2 className={styles.title} id={titleId}>
            {title}
          </h2>
          {visibleItems.length > 0 ? (
            <p className={styles.count} data-numeric>
              {pluralize(visibleItems.length)}
            </p>
          ) : null}
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            className={styles.clearButton}
            onClick={clearAll}
            disabled={visibleItems.length === 0}
          >
            Dispensar todos
          </button>
        ) : null}
      </header>

      <div className={styles.body} aria-live="polite">
        {visibleItems.length === 0 ? (
          <p className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <IconCheck />
            </span>
            Nada fora da norma nas regras verificadas.
          </p>
        ) : (
          <ul className={styles.list}>
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={styles.item}
                data-severity={item.severity}
                data-rule={item.rule ? "true" : "false"}
              >
                {item.rule ? <span className={styles.rule}>{item.rule}</span> : null}

                <div className={styles.content}>
                  <p className={styles.message}>{item.message}</p>
                  <p className={styles.meta}>
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.severity}>
                      {SEVERITY_LABEL[item.severity]}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  className={styles.dismissButton}
                  onClick={() => dismiss(item)}
                  aria-label={`Dispensar: ${item.message}`}
                >
                  <IconX />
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
