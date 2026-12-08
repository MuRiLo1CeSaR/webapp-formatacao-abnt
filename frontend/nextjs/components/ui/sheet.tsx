import { cx } from "../primitives/cx";
import styles from "./sheet.module.css";

type SheetProps = {
  stamped?: boolean;
  label?: string;
  className?: string;
};

/**
 * Prova A4 de exemplo. A folha é o produto: margens de 3 cm / 2 cm,
 * corpo 12 pt, entrelinha 1,5, recuo de 1,5 cm e citação longa em 10 pt.
 * A fonte do documento é dado, não cromo da interface.
 */
export function Sheet({ stamped = false, label, className }: SheetProps) {
  return (
    <figure className={cx(styles.figure, className)}>
      <div className={styles.frame}>
        <div className={styles.sheet} data-stamped={stamped}>
          <span className={styles.guideTop} aria-hidden="true" />
          <span className={styles.guideLeft} aria-hidden="true" />
          <span className={styles.guideRight} aria-hidden="true" />
          <span className={styles.guideBottom} aria-hidden="true" />
          <span className={styles.pageNumber} aria-hidden="true">
            2
          </span>

          <div className={styles.body}>
            <h2 className={styles.sectionTitle}>1 Introdução</h2>
            <p className={styles.paragraph}>
              Este trabalho investiga como a mediação docente com ferramentas
              digitais altera a produção escrita de estudantes do ensino
              fundamental. A pesquisa acompanhou duas turmas de nono ano durante
              um semestre letivo, com observação de aulas e análise de 68 textos
              produzidos em três etapas.
            </p>
            <blockquote className={styles.citation}>
              Segundo Kenski (2012, p. 45), a tecnologia não é apenas um
              instrumento, mas um modo de organizar o pensamento e a ação
              pedagógica.
            </blockquote>
            <p className={styles.paragraph}>
              Os resultados parciais apontam que a revisão entre pares mediada
              pelo professor ampliou o repertório argumentativo dos estudantes,
              sobretudo nos textos de opinião. O recorte final discute o que essa
              mediação exige do planejamento de aula.
            </p>
            <p className={styles.paragraph}>
              A escolha do nono ano se justifica por ser o último do ensino
              fundamental, quando a escrita argumentativa já aparece nos
              currículos estaduais e os estudantes começam a produzir textos que
              circulam fora da escola. O corpus reúne 68 produções, das quais 24
              foram reescritas depois da devolutiva do professor.
            </p>
            <p className={styles.paragraph}>
              Para a análise, adotamos as categorias de revisão propostas por
              Serafini (1989) — superficial, de conteúdo e de estrutura —
              aplicadas a cada versão dos textos. As três etapas de produção
              ocorreram em março, junho e setembro, com intervalo suficiente para
              que a devolutiva fosse incorporada.
            </p>
            <p className={styles.paragraph}>
              Os registros de observação foram transcritos e codificados por dois
              pesquisadores de forma independente. Os desacordos, que não
              passaram de 9% do corpus, foram resolvidos em reunião de consenso.
            </p>
            <p className={styles.paragraph}>
              Além desta introdução, o artigo tem quatro seções. A segunda
              descreve o percurso metodológico; a terceira apresenta os
              resultados; a quarta discute as implicações para o planejamento de
              aula; e as considerações finais retomam a pergunta de pesquisa.
            </p>
          </div>

          <span className={styles.stamp} aria-hidden="true">
            Conferido
          </span>
        </div>
      </div>
      <figcaption className={styles.caption}>
        {label ??
          "Margens 3 cm (superior e esquerda) e 2 cm (inferior e direita) · corpo 12 pt · entrelinha 1,5 · citação 10 pt"}
      </figcaption>
    </figure>
  );
}
