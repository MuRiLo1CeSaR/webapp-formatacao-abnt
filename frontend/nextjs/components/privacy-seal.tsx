import styles from "./privacy-seal.module.css";

export interface PrivacySealProps {
  className?: string;
}

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M12 3.25 5.25 6v5.4c0 4.1 2.7 7.35 6.75 9.35 4.05-2 6.75-5.25 6.75-9.35V6L12 3.25Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="m8.75 11.9 2.15 2.15 4.35-4.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PrivacySeal({ className }: PrivacySealProps) {
  const classes = [styles.seal, className ?? ""].filter(Boolean).join(" ");

  return (
    <aside
      className={classes}
      role="note"
      aria-label="Selo de privacidade"
    >
      <span className={styles.iconWrap} aria-hidden="true">
        <ShieldCheckIcon />
      </span>
      <span className={styles.copy}>
        <span className={styles.label}>arquivo nunca sai do navegador</span>
        <span className={styles.detail}>
          processamento 100% client-side via Mammoth.js
        </span>
      </span>
    </aside>
  );
}

export default PrivacySeal;
