import type { ReactNode } from "react";

import { cx } from "../primitives/cx";
import styles from "./nav.module.css";

type NavProps = {
  norms?: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Cabeçalho do produto. Sem links de marketing e sem link morto para a
 * própria página: a marca é texto, não âncora.
 */
export function Nav({ norms, children, className }: NavProps) {
  return (
    <header className={cx(styles.nav, className)}>
      <div className={styles.brand}>
        <img
          src="/brand-mark.svg"
          alt=""
          width={20}
          height={20}
          className={styles.mark}
        />
        <span className={styles.brandName}>ABNT Editorial</span>
      </div>
      <div className={styles.meta}>
        {norms ? <span className={styles.norms}>{norms}</span> : null}
        {children}
      </div>
    </header>
  );
}
