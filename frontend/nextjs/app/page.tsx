import Link from "next/link";
import type { Metadata } from "next";
import { PrivacySeal } from "../components/privacy-seal";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Formatação acadêmica com rigor editorial",
  description:
    "Envie seu documento .docx e revise a formatação ABNT com avisos precisos, pré-visualização editorial e privacidade total.",
};

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.masthead}>
        <Link href="/" className={styles.brand} aria-label="ABNT Editorial">
          <span className={styles.brandMark} aria-hidden="true">
            A.
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>ABNT Editorial</span>
            <span className={styles.brandSub}>Formatação acadêmica</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Navegação principal">
          <a href="#como-funciona" className={styles.navLink}>
            Como funciona
          </a>
          <Link href="/design-system" className={styles.navCta}>
            Sistema de design
            <ArrowIcon />
          </Link>
        </nav>
      </header>

      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>
            <span>Padrão ABNT</span>
            <span className={styles.kickerDivider} aria-hidden="true" />
            Editor acadêmico
          </p>

          <h1 className={styles.heroTitle} id="home-title">
            Formatação ABNT com o rigor de uma casa editorial.
          </h1>

          <p className={styles.heroLead}>
            Envie o seu <strong>.docx</strong> e revise margens, citações,
            sumário e referências com a precisão de quem trata o texto como
            matéria de livro — não como formulário.
          </p>

          <div className={styles.heroActions}>
            <Link href="/design-system" className={styles.primaryCta}>
              Explorar o sistema
              <ArrowIcon />
            </Link>
            <a href="#como-funciona" className={styles.secondaryCta}>
              Ver como funciona
            </a>
          </div>

          <PrivacySeal className={styles.seal} />

          <ul className={styles.trustRow} aria-label="Normas cobertas">
            <li>NBR 14724</li>
            <li>NBR 6023</li>
            <li>NBR 6028</li>
            <li>NBR 10520</li>
          </ul>
        </div>

        <div className={styles.previewWrap} aria-hidden="true">
          <div className={styles.previewFrame}>
            <div className={styles.frameTop}>
              <span className={styles.frameLabel}>DOCX</span>
              <span className={styles.frameMeta}>pré-visualização</span>
            </div>

            <div className={styles.sheet}>
              <span className={styles.marginNoteLeft}>3 cm</span>
              <span className={styles.marginNoteRight}>2 cm</span>

              <div className={styles.sheetInner}>
                <p className={styles.sheetInstitution}>
                  Universidade Federal · Programa de Pós-Graduação
                </p>

                <h2 className={styles.sheetTitle}>
                  A formação do romance brasileiro
                </h2>
                <p className={styles.sheetSubtitle}>
                  Literatura, circulação e crítica · 1930–1960
                </p>

                <span className={styles.sheetRule} />

                <p className={styles.sheetByline}>Marina Andrade</p>

                <div className={styles.sheetLines}>
                  <span className={`${styles.line} ${styles.lineFull}`} />
                  <span className={`${styles.line} ${styles.lineWide}`} />
                  <span className={`${styles.line} ${styles.lineMid}`} />
                  <span className={`${styles.line} ${styles.lineFull}`} />
                  <span className={`${styles.line} ${styles.lineShort}`} />
                  <span className={`${styles.line} ${styles.lineWide}`} />
                  <span className={`${styles.line} ${styles.lineFull}`} />
                  <span className={`${styles.line} ${styles.lineMid}`} />
                  <span className={`${styles.line} ${styles.lineShort}`} />
                </div>

                <p className={styles.sheetFootnote}>
                  1 · Cf. CANDIDO, Antonio. Formação da literatura brasileira.
                  Belo Horizonte: Itatiaia, 2000. p. 34.
                </p>
              </div>
            </div>

            <div className={styles.frameBottom}>
              <span>ABNT / NBR 14724</span>
              <span>12 pt · entrelinha 1,5</span>
            </div>
          </div>

          <div className={styles.previewCaption}>
            <span className={styles.captionDot} />
            Diagramação fiel ao padrão
          </div>
        </div>
      </section>

      <section
        className={styles.process}
        id="como-funciona"
        aria-labelledby="process-title"
      >
        <header className={styles.processHead}>
          <p className={styles.eyebrow}>Da submissão à defesa</p>
          <h2 className={styles.processTitle} id="process-title">
            Três gestos, nenhuma fricção.
          </h2>
        </header>

        <div className={styles.steps}>
          <article className={styles.step}>
            <span className={styles.stepNumber}>01</span>
            <h3 className={styles.stepTitle}>Envie o documento</h3>
            <p className={styles.stepText}>
              Arraste o .docx para a área de envio. O arquivo é lido localmente,
              sem sair do navegador.
            </p>
            <span className={styles.stepDetail}>DOCX · sem upload</span>
          </article>

          <article className={styles.step}>
            <span className={styles.stepNumber}>02</span>
            <h3 className={styles.stepTitle}>Revise os avisos</h3>
            <p className={styles.stepText}>
              O linter aponta margens, fontes, citações e referências com
              gravidade e norma de referência.
            </p>
            <span className={styles.stepDetail}>erro · aviso · informação</span>
          </article>

          <article className={styles.step}>
            <span className={styles.stepNumber}>03</span>
            <h3 className={styles.stepTitle}>Exporte com confiança</h3>
            <p className={styles.stepText}>
              Corrija o que importa e gere um documento pronto para a banca,
              com a página no centro.
            </p>
            <span className={styles.stepDetail}>PDF · DOCX</span>
          </article>
        </div>
      </section>

      <section className={styles.closing} aria-label="Sistema de design">
        <p className={styles.closingQuote}>
          “O texto acadêmico merece a mesma atenção tipográfica de um livro.”
        </p>
        <Link href="/design-system" className={styles.closingLink}>
          Conhecer o sistema de design
          <ArrowIcon />
        </Link>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <span className={styles.brandMarkSmall} aria-hidden="true">
            A.
          </span>
          <span className={styles.footerCopy}>
            ABNT Editorial
            <span className={styles.footerSub}>
              Processamento local · Mammoth.js · normas ABNT
            </span>
          </span>
        </div>
        <Link href="/design-system" className={styles.footerLink}>
          Documentação visual
        </Link>
      </footer>
    </main>
  );
}
