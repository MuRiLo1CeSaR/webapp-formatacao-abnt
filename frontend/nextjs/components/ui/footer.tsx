import { cx } from "../primitives/cx";
import styles from "./footer.module.css";

type FooterProps = {
  note?: string;
  className?: string;
};

export function Footer({ note, className }: FooterProps) {
  return (
    <footer className={cx(styles.footer, className)}>
      <span className={styles.brand}>ABNT Editorial</span>
      <p className={styles.note}>
        {note ??
          "Referência: NBR 14724 (apresentação e estrutura), NBR 10520 (citações) e NBR 6027 (sumário)."}
      </p>
    </footer>
  );
}
