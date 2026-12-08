import type { HTMLAttributes, ReactNode } from "react";

import { cx } from "../primitives/cx";
import styles from "./card.module.css";

type CardProps = HTMLAttributes<HTMLElement> & {
  title?: string;
  meta?: string;
  children?: ReactNode;
};

/**
 * Uma única camada de contenção: borda, sem sombra.
 * Não use Card dentro de Card.
 */
export function Card({ title, meta, className, children, ...rest }: CardProps) {
  return (
    <section className={cx(styles.card, className)} {...rest}>
      {title || meta ? (
        <div className={styles.header}>
          {title ? <p className={styles.title}>{title}</p> : null}
          {meta ? <span className={styles.meta}>{meta}</span> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
