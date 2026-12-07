import styles from "./sheet.module.css";

/**
 * Amostra de saída: uma página real no padrão NBR 14724, com as guias de
 * margem visíveis. É o "hero" do produto — mostra o resultado, não um slogan.
 */
export function SpecimenSheet() {
  return (
    <div className={styles.frame}>
      <div className={`${styles.sheet} ${styles.guides}`}>
        <span className={styles.guideLabel} aria-hidden="true">
          margem 3 cm
        </span>

        <span className={styles.folio} aria-hidden="true" data-numeric>
          12
        </span>

        <h3 className={styles.sectionTitle}>1 Introdução</h3>

        <p className={styles.bodyText}>
          Redes de distribuição de água perdem, em média, entre 30% e 40% do
          volume tratado antes que ele chegue às residências (SNIS, 2024).
          Localizar esses vazamentos com sensores de pressão de baixo custo é o
          problema tratado neste trabalho.
        </p>
        <p className={styles.bodyText}>
          O método combina medições de pressão em cinco pontos da rede com um
          modelo hidráulico simplificado. A calibração foi feita em uma rede
          piloto de 2,4 km no bairro Saco Grande, em Florianópolis, durante
          quatro semanas.
        </p>
        <p className={styles.bodyText}>
          Os resultados indicam que dois sensores adicionais reduzem o erro de
          localização de 180 m para 45 m, sem alterar a vazão de operação da
          rede.
        </p>
      </div>
    </div>
  );
}

export default SpecimenSheet;
