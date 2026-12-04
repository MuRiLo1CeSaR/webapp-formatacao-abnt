"use client";

import Link from "next/link";
import { useState } from "react";
import { Dropzone } from "./dropzone";
import { EditorialButton } from "./editorial-button";
import { LinterPanel, type LinterItem } from "./linter-panel";
import { PrivacySeal } from "./privacy-seal";
import styles from "./design-system-preview.module.css";

const SAMPLE_ITEMS: LinterItem[] = [
  {
    id: "margin-left",
    severity: "error",
    message: "A margem esquerda deve ter 3 cm em todas as páginas.",
    rule: "NBR 14724",
  },
  {
    id: "section-title",
    severity: "warn",
    message:
      "O título da seção primária deve estar em caixa alta e negrito.",
    rule: "NBR 14724",
  },
  {
    id: "body-size",
    severity: "error",
    message: "O corpo do texto deve ser composto em 12 pt com entrelinha 1,5.",
    rule: "NBR 14724",
  },
  {
    id: "references",
    severity: "info",
    message: "Referências citadas no texto: 12 de 14 identificadas.",
    rule: "NBR 6023",
  },
];

const EMPTY_ITEMS: LinterItem[] = [];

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

export function DesignSystemPreview() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <main className={styles.preview}>
      <header className={styles.masthead}>
        <Link href="/" className={styles.brand} aria-label="Voltar ao início">
          <span className={styles.brandMark} aria-hidden="true">
            A.
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>ABNT Editorial</span>
            <span className={styles.brandSub}>Sistema de design</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Seções do sistema de design">
          <a href="#tokens">Tokens</a>
          <a href="#tipografia">Tipografia</a>
          <a href="#componentes">Componentes</a>
          <a href="#acessibilidade">Acessibilidade</a>
        </nav>

        <Link href="/" className={styles.backLink}>
          Início
          <ArrowIcon />
        </Link>
      </header>

      <section className={styles.hero} aria-labelledby="design-system-title">
        <div className={styles.heroMain}>
          <p className={styles.kicker}>Sistema de design · v1.0</p>
          <h1 className={styles.heroTitle} id="design-system-title">
            Um sistema editorial para dar autoridade ao texto acadêmico.
          </h1>
          <p className={styles.heroLead}>
            Tipografia serifada, papel quente e uma interface discreta. O
            sistema organiza a revisão ABNT sem transformar o documento em
            planilha: cada cor, margem e filete existe para sustentar a leitura.
          </p>

          <div className={styles.heroActions}>
            <a href="#componentes" className={styles.primaryLink}>
              Explorar componentes
              <ArrowIcon />
            </a>
            <a href="#tokens" className={styles.secondaryLink}>
              Ver tokens
            </a>
          </div>
        </div>

        <aside className={styles.specCard} aria-label="Ficha técnica">
          <p className={styles.specEyebrow}>Ficha técnica</p>
          <dl className={styles.specList}>
            <div className={styles.specRow}>
              <dt>Display</dt>
              <dd>Crimson Text</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Texto</dt>
              <dd>IBM Plex Sans</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Base</dt>
              <dd>Grade de 4 px</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Raios</dt>
              <dd>2 px — 4 px</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Fundo</dt>
              <dd>
                <span className={styles.specSwatch} aria-hidden="true" />
                #F7F5F0
              </dd>
            </div>
            <div className={styles.specRow}>
              <dt>Acento</dt>
              <dd>
                <span
                  className={`${styles.specSwatch} ${styles.specSwatchAccent}`}
                  aria-hidden="true"
                />
                #6B3A2A
              </dd>
            </div>
          </dl>
          <p className={styles.specNote}>
            Sem branco puro, sem azul de sistema, sem sombras pesadas.
          </p>
        </aside>
      </section>

      <section className={styles.section} id="tokens" aria-labelledby="tokens-title">
        <header className={styles.sectionHead}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionNumber}>01</span>
            <span>Fundamentos</span>
          </div>
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionTitle} id="tokens-title">
              Cor, tipografia, espaço e matéria.
            </h2>
            <p className={styles.sectionNote}>
              A paleta parte do papel: off-whites quentes, tinta quase preta e
              um sépia de impressão. O acento é usado com parcimônia; estados
              semânticos têm pesos próprios.
            </p>
          </div>
        </header>

        <div className={styles.block}>
          <div className={styles.blockHead}>
            <h3 className={styles.blockTitle}>Paleta editorial</h3>
            <span className={styles.blockTag}>15 amostras</span>
          </div>

          <div className={styles.swatchGrid}>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchBg}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>background</span>
                <span className={styles.swatchValue}>#F7F5F0</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchSurface}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>surface</span>
                <span className={styles.swatchValue}>#FCFAF5</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span
                className={`${styles.swatchChip} ${styles.swatchSurfaceSunken}`}
              />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>surface-sunken</span>
                <span className={styles.swatchValue}>#F1EDE4</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchInk}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>ink</span>
                <span className={styles.swatchValue}>#1A1816</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchText}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>text</span>
                <span className={styles.swatchValue}>#3A342E</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchMuted}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>muted</span>
                <span className={styles.swatchValue}>#6E655B</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchAccent}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>accent</span>
                <span className={styles.swatchValue}>#6B3A2A</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span
                className={`${styles.swatchChip} ${styles.swatchAccentHover}`}
              />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>accent-hover</span>
                <span className={styles.swatchValue}>#4E2A1E</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span
                className={`${styles.swatchChip} ${styles.swatchAccentSoft}`}
              />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>accent-soft</span>
                <span className={styles.swatchValue}>#EADFD3</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchLine}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>line</span>
                <span className={styles.swatchValue}>#D8D1C4</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchFocus}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>focus</span>
                <span className={styles.swatchValue}>#A85D24</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchSuccess}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>success</span>
                <span className={styles.swatchValue}>#3F6B4A</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchWarn}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>warn</span>
                <span className={styles.swatchValue}>#8A611F</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span className={`${styles.swatchChip} ${styles.swatchError}`} />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>error</span>
                <span className={styles.swatchValue}>#8C2F2A</span>
              </div>
            </div>
            <div className={styles.swatch}>
              <span
                className={`${styles.swatchChip} ${styles.swatchInfoColor}`}
              />
              <div className={styles.swatchInfo}>
                <span className={styles.swatchName}>info</span>
                <span className={styles.swatchValue}>#3A5566</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.block} id="tipografia">
          <div className={styles.blockHead}>
            <h3 className={styles.blockTitle}>Escala tipográfica</h3>
            <span className={styles.blockTag}>Crimson Text / IBM Plex Sans</span>
          </div>

          <div className={styles.typeTable}>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>4xl · 52 / 1.08</span>
              <span
                className={`${styles.typeSample} ${styles.typeSerif} ${styles.type4xl}`}
              >
                Editorial ABNT
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>3xl · 40 / 1.08</span>
              <span
                className={`${styles.typeSample} ${styles.typeSerif} ${styles.type3xl}`}
              >
                Rigor e clareza
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>2xl · 32 / 1.22</span>
              <span
                className={`${styles.typeSample} ${styles.typeSerif} ${styles.type2xl}`}
              >
                A página como argumento
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>xl · 26 / 1.22</span>
              <span
                className={`${styles.typeSample} ${styles.typeSerif} ${styles.typeXl}`}
              >
                Notas de rodapé e citações
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>lg · 21 / 1.22</span>
              <span
                className={`${styles.typeSample} ${styles.typeSerif} ${styles.typeLg}`}
              >
                Sumário, resumo e epígrafe
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>md · 18 / 1.55</span>
              <span
                className={`${styles.typeSample} ${styles.typeSans} ${styles.typeMd}`}
              >
                A leitura começa antes do primeiro parágrafo: no ritmo da mancha.
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>base · 16 / 1.55</span>
              <span
                className={`${styles.typeSample} ${styles.typeSans} ${styles.typeBase}`}
              >
                O corpo do texto respira em entrelinha 1,5 e margens generosas.
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>sm · 14 / 1.55</span>
              <span
                className={`${styles.typeSample} ${styles.typeSans} ${styles.typeSm}`}
              >
                Avisos, legendas e metadados usam a sans com discrição.
              </span>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>xs · 12 / 1.55</span>
              <span
                className={`${styles.typeSample} ${styles.typeSans} ${styles.typeXs}`}
              >
                NBR 14724 · Informação e documentação
              </span>
            </div>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <div className={styles.foundationCard}>
            <div className={styles.blockHead}>
              <h3 className={styles.blockTitle}>Espaçamento</h3>
              <span className={styles.blockTag}>1 — 12</span>
            </div>
            <div className={styles.spacingList}>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-1</span>
                <span className={`${styles.spaceBar} ${styles.space1}`} />
                <span className={styles.spaceValue}>4</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-2</span>
                <span className={`${styles.spaceBar} ${styles.space2}`} />
                <span className={styles.spaceValue}>8</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-3</span>
                <span className={`${styles.spaceBar} ${styles.space3}`} />
                <span className={styles.spaceValue}>12</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-4</span>
                <span className={`${styles.spaceBar} ${styles.space4}`} />
                <span className={styles.spaceValue}>16</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-5</span>
                <span className={`${styles.spaceBar} ${styles.space5}`} />
                <span className={styles.spaceValue}>20</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-6</span>
                <span className={`${styles.spaceBar} ${styles.space6}`} />
                <span className={styles.spaceValue}>24</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-7</span>
                <span className={`${styles.spaceBar} ${styles.space7}`} />
                <span className={styles.spaceValue}>32</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-8</span>
                <span className={`${styles.spaceBar} ${styles.space8}`} />
                <span className={styles.spaceValue}>40</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-9</span>
                <span className={`${styles.spaceBar} ${styles.space9}`} />
                <span className={styles.spaceValue}>48</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-10</span>
                <span className={`${styles.spaceBar} ${styles.space10}`} />
                <span className={styles.spaceValue}>64</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-11</span>
                <span className={`${styles.spaceBar} ${styles.space11}`} />
                <span className={styles.spaceValue}>80</span>
              </div>
              <div className={styles.spacingRow}>
                <span className={styles.spaceName}>space-12</span>
                <span className={`${styles.spaceBar} ${styles.space12}`} />
                <span className={styles.spaceValue}>96</span>
              </div>
            </div>
          </div>

          <div className={styles.foundationStack}>
            <div className={styles.foundationCard}>
              <div className={styles.blockHead}>
                <h3 className={styles.blockTitle}>Raios</h3>
                <span className={styles.blockTag}>2 — 4 px</span>
              </div>
              <div className={styles.radiusRow}>
                <div className={styles.radiusItem}>
                  <span
                    className={`${styles.radiusDemo} ${styles.radiusXs}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>xs · 2 px</span>
                </div>
                <div className={styles.radiusItem}>
                  <span
                    className={`${styles.radiusDemo} ${styles.radiusSm}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>sm · 3 px</span>
                </div>
                <div className={styles.radiusItem}>
                  <span
                    className={`${styles.radiusDemo} ${styles.radiusMd}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>md · 4 px</span>
                </div>
              </div>
            </div>

            <div className={styles.foundationCard}>
              <div className={styles.blockHead}>
                <h3 className={styles.blockTitle}>Sombras</h3>
                <span className={styles.blockTag}>Suaves</span>
              </div>
              <div className={styles.shadowRow}>
                <div className={styles.shadowItem}>
                  <span
                    className={`${styles.shadowDemo} ${styles.shadowXs}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>xs</span>
                </div>
                <div className={styles.shadowItem}>
                  <span
                    className={`${styles.shadowDemo} ${styles.shadowSm}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>sm</span>
                </div>
                <div className={styles.shadowItem}>
                  <span
                    className={`${styles.shadowDemo} ${styles.shadowMd}`}
                    aria-hidden="true"
                  />
                  <span className={styles.demoLabel}>md</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={styles.section}
        id="componentes"
        aria-labelledby="components-title"
      >
        <header className={styles.sectionHead}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionNumber}>02</span>
            <span>Componentes</span>
          </div>
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionTitle} id="components-title">
              Peças de interface com voz própria.
            </h2>
            <p className={styles.sectionNote}>
              Cada componente nasce dos tokens e carrega os mesmos gestos:
              bordas finas, raios curtos, foco visível e transições contidas.
            </p>
          </div>
        </header>

        <article className={styles.component}>
          <header className={styles.componentHeader}>
            <span className={styles.componentIndex}>01</span>
            <div className={styles.componentHeading}>
              <h3 className={styles.componentTitle}>Dropzone</h3>
              <p className={styles.componentDescription}>
                Área de envio desenhada do zero. Arraste um .docx ou clique para
                abrir o seletor; o input nativo permanece oculto.
              </p>
            </div>
            <span className={styles.componentTag}>Interativo</span>
          </header>

          <div className={`${styles.componentStage} ${styles.dropzoneStage}`}>
            <div className={styles.dropzoneColumn}>
              <Dropzone
                accept=".docx"
                onFileChange={setSelectedFile}
                onClear={() => setSelectedFile(null)}
              />
            </div>

            <aside className={styles.componentAside} aria-label="Especificação">
              <p className={styles.asideEyebrow}>Estados</p>
              <ul className={styles.stateList}>
                <li>
                  <span className={styles.stateDotIdle} aria-hidden="true" />
                  Ocioso
                </li>
                <li>
                  <span className={styles.stateDotHover} aria-hidden="true" />
                  Hover
                </li>
                <li>
                  <span className={styles.stateDotDrag} aria-hidden="true" />
                  Arrastando
                </li>
                <li>
                  <span className={styles.stateDotReject} aria-hidden="true" />
                  Formato inválido
                </li>
              </ul>

              <p className={styles.asideEyebrow}>Retorno</p>
              <p className={styles.callbackValue}>
                {selectedFile ? selectedFile.name : "aguardando arquivo"}
              </p>

              <p className={styles.asideNote}>
                Aceita teclado, valida extensão e MIME, e anuncia o resultado
                para leitores de tela.
              </p>
            </aside>
          </div>
        </article>

        <article className={styles.component}>
          <header className={styles.componentHeader}>
            <span className={styles.componentIndex}>02</span>
            <div className={styles.componentHeading}>
              <h3 className={styles.componentTitle}>Botões editoriais</h3>
              <p className={styles.componentDescription}>
                Quatro variantes e três tamanhos. Raio de 2 px, sombra apenas no
                hover e pressão física no clique.
              </p>
            </div>
            <span className={styles.componentTag}>4 variantes</span>
          </header>

          <div className={styles.componentStage}>
            <div className={styles.buttonLayout}>
              <div className={styles.buttonGroup}>
                <p className={styles.asideEyebrow}>Variantes</p>
                <div className={styles.buttonRow}>
                  <EditorialButton variant="primary">
                    Gerar documento
                  </EditorialButton>
                  <EditorialButton variant="secondary">
                    Pré-visualizar
                  </EditorialButton>
                  <EditorialButton variant="ghost">Cancelar</EditorialButton>
                  <EditorialButton variant="danger">
                    Remover arquivo
                  </EditorialButton>
                </div>
              </div>

              <div className={styles.buttonGroup}>
                <p className={styles.asideEyebrow}>Tamanhos</p>
                <div className={styles.buttonRow}>
                  <EditorialButton size="sm">Pequeno</EditorialButton>
                  <EditorialButton size="md">Médio</EditorialButton>
                  <EditorialButton size="lg">Grande</EditorialButton>
                </div>
              </div>

              <div className={styles.buttonGroupNarrow}>
                <p className={styles.asideEyebrow}>Largura total</p>
                <EditorialButton fullWidth>Exportar em PDF</EditorialButton>
                <EditorialButton variant="secondary" fullWidth disabled>
                  Aguardando documento
                </EditorialButton>
              </div>
            </div>
          </div>
        </article>

        <article className={styles.component}>
          <header className={styles.componentHeader}>
            <span className={styles.componentIndex}>03</span>
            <div className={styles.componentHeading}>
              <h3 className={styles.componentTitle}>Painel de avisos</h3>
              <p className={styles.componentDescription}>
                Erros, avisos e informações com acento lateral próprio. Itens
                podem ser dispensados individualmente ou em conjunto.
              </p>
            </div>
            <span className={styles.componentTag}>Linter</span>
          </header>

          <div className={styles.componentStage}>
            <div className={styles.linterGrid}>
              <div className={styles.linterColumn}>
                <p className={styles.demoCaption}>Com avisos</p>
                <LinterPanel items={SAMPLE_ITEMS} />
              </div>
              <div className={styles.linterColumn}>
                <p className={styles.demoCaption}>Estado limpo</p>
                <LinterPanel items={EMPTY_ITEMS} />
              </div>
            </div>
          </div>
        </article>

        <article className={styles.component}>
          <header className={styles.componentHeader}>
            <span className={styles.componentIndex}>04</span>
            <div className={styles.componentHeading}>
              <h3 className={styles.componentTitle}>Selo de privacidade</h3>
              <p className={styles.componentDescription}>
                Um compromisso visível: o arquivo é processado no navegador, sem
                upload para servidores.
              </p>
            </div>
            <span className={styles.componentTag}>Confiança</span>
          </header>

          <div className={`${styles.componentStage} ${styles.sealStage}`}>
            <PrivacySeal />
            <p className={styles.sealNote}>
              O selo usa caixa alta com tracking amplo e microcopy em itálico
              serifado — linguagem de colofão, não de banner de marketing.
            </p>
          </div>
        </article>
      </section>

      <section
        className={styles.section}
        id="acessibilidade"
        aria-labelledby="a11y-title"
      >
        <header className={styles.sectionHead}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionNumber}>03</span>
            <span>Acessibilidade</span>
          </div>
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionTitle} id="a11y-title">
              O detalhe que sustenta a elegância.
            </h2>
            <p className={styles.sectionNote}>
              Contraste, foco e semântica não são camadas extras: fazem parte do
              desenho editorial.
            </p>
          </div>
        </header>

        <div className={styles.a11yGrid}>
          <div className={styles.a11yItem}>
            <span className={styles.a11yNumber}>01</span>
            <h3 className={styles.a11yTitle}>Foco visível</h3>
            <p className={styles.a11yText}>
              Anel de 2 px em âmbar queimado, com offset de 3 px em todos os
              controles.
            </p>
          </div>
          <div className={styles.a11yItem}>
            <span className={styles.a11yNumber}>02</span>
            <h3 className={styles.a11yTitle}>Teclado</h3>
            <p className={styles.a11yText}>
              A dropzone responde a Enter e Espaço e mantém a ordem de tabulação
              previsível.
            </p>
          </div>
          <div className={styles.a11yItem}>
            <span className={styles.a11yNumber}>03</span>
            <h3 className={styles.a11yTitle}>Contraste</h3>
            <p className={styles.a11yText}>
              Tinta sobre papel quente mantém relação superior a 4,5:1 para
              texto corrente.
            </p>
          </div>
          <div className={styles.a11yItem}>
            <span className={styles.a11yNumber}>04</span>
            <h3 className={styles.a11yTitle}>Anúncio de estado</h3>
            <p className={styles.a11yText}>
              Seleção e rejeição de arquivos são transmitidas por região
              aria-live.
            </p>
          </div>
        </div>

        <div className={styles.closing}>
          <p className={styles.closingQuote}>
            “A forma não decora o conteúdo — ela o torna legível.”
          </p>
          <Link href="/" className={styles.closingLink}>
            Voltar à apresentação
            <ArrowIcon />
          </Link>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <span className={styles.brandMarkSmall} aria-hidden="true">
            A.
          </span>
          <span>
            ABNT Editorial · Sistema de design
            <span className={styles.footerSub}>
              Crimson Text + IBM Plex Sans · tokens em app/design-tokens.css
            </span>
          </span>
        </div>
        <span className={styles.footerNote}>Documentação em docs/design-system.md</span>
      </footer>
    </main>
  );
}

export default DesignSystemPreview;
