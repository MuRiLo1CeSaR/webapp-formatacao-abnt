import { IconShield } from "./icons";
import styles from "./privacy-seal.module.css";

export interface PrivacySealProps {
  className?: string;
}

/**
 * Nota de rodapé sobre o que acontece com o arquivo. Sem selo, sem caixa:
 * é uma informação de rodapé, não um prêmio.
 */
export function PrivacySeal({ className }: PrivacySealProps) {
  const classes = [styles.seal, className ?? ""].filter(Boolean).join(" ");

  return (
    <p className={classes}>
      <span className={styles.icon} aria-hidden="true">
        <IconShield />
      </span>
      <span>
        O .docx fica no seu navegador. Só o texto extraído vai para o servidor.
      </span>
    </p>
  );
}

export default PrivacySeal;
