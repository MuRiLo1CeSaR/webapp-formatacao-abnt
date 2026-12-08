"use client";

import { useState } from "react";

import { Container, Stack } from "../components/primitives";
import { Dropzone } from "../components/ui/dropzone";
import { Footer } from "../components/ui/footer";
import { Nav } from "../components/ui/nav";
import { Sheet } from "../components/ui/sheet";
import { Field, Select } from "../components/ui";
import {
  extractDocxHtml,
  htmlToFormatRequest,
} from "../lib/mammoth-converter";
import { lintDocument, apiErrorMessage, formatDocument } from "../lib/api";
import type { FormatResponse, LintResponse, FormatRequest } from "../lib/contract";
import styles from "./page.module.css";

type WorkType = FormatRequest["document"]["metadata"]["workType"];

/**
 * Estágio 4 — página principal.
 *
 * Hero: a ficha de conferência rola à esquerda; a prova A4 fica presa ao
 * lado. Nunca hero centralizado com frase + CTA: o estado do trabalho é
 * legível de relance porque a ficha tem itens, não cards; a folha tem
 * margens, não ilustrações.
 */
export default function HomePage() {
  const [received, setReceived] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<FormatRequest["document"]["metadata"]>({
    title: "",
    author: { name: "" },
    institution: "",
    course: "",
    workType: "outro",
  });
  const [stage, setStage] = useState<"upload" | "meta" | "review" | "done">("upload");

  const [linting, setLinting] = useState(false);
  const [lintResult, setLintResult] = useState<LintResponse | null>(null);
  const [lintError, setLintError] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [formatResult, setFormatResult] = useState<FormatResponse | null>(null);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [formatting, setFormatting] = useState(false);

  async function handleLint() {
    if (!received) return;
    setLinting(true);
    setLintError(null);
    setPreviewHtml(null);
    try {
      const { html } = await extractDocxHtml(received);
      const request = htmlToFormatRequest(html, received.name);
      // Mescla os metadados preenchidos pelo usuário no contrato gerado
      request.document.metadata = { ...request.document.metadata, ...metadata };
      const result = await lintDocument(request);
      setLintResult(result);
      if (html.trim()) setPreviewHtml(html);
      setStage("review");
    } catch (err) {
      setLintError(apiErrorMessage(err));
    } finally {
      setLinting(false);
    }
  }

  async function handleFormat() {
    if (!received || !lintResult) return;
    setFormatting(true);
    setFormatError(null);
    try {
      const { html } = await extractDocxHtml(received);
      const request = htmlToFormatRequest(html, received.name);
      request.document.metadata = { ...request.document.metadata, ...metadata };
      const result = await formatDocument(request);
      setFormatResult(result);
      setStage("done");
    } catch (err) {
      setFormatError(apiErrorMessage(err));
    } finally {
      setFormatting(false);
    }
  }

  function setMetaField<K extends keyof FormatRequest["document"]["metadata"]>(
    key: K,
    value: FormatRequest["document"]["metadata"][K],
  ) {
    setMetadata((prev) => ({ ...prev, [key]: value }));
  }

  function setAuthorField<K extends keyof FormatRequest["document"]["metadata"]["author"]>(
    key: K,
    value: FormatRequest["document"]["metadata"]["author"][K],
  ) {
    setMetadata((prev) => ({
      ...prev,
      author: { ...prev.author, [key]: value },
    }));
  }

  function metadataValid(): boolean {
    return Boolean(
      metadata.title.trim() &&
        metadata.author.name.trim() &&
        metadata.institution.trim() &&
        metadata.course.trim()
    );
  }

  function metadataError(): string {
    if (metadataValid()) return "";
    const faltando: string[] = [];
    if (!metadata.title.trim()) faltando.push("título do trabalho");
    if (!metadata.author.name.trim()) faltando.push("autor");
    if (!metadata.institution.trim()) faltando.push("instituição");
    if (!metadata.course.trim()) faltando.push("curso");
    return `Preencha os campos obrigatórios: ${faltando.join(", ")}.`;
  }

  return (
    <div className={styles.shell}>
      <Nav norms="NBR 14724 · 10520 · 6027" />

      <main className={styles.main}>
        <Container size="page" className={styles.container}>
        <Stack gap={8} className={styles.stack}>
          {/* Hero: ficha + prova lado a lado (telas ≥ 980 px). */}
          <section className={styles.hero}>
            <div className={styles.ficha} aria-label="Ficha de conferência">
              <h1 className={styles.title}>Uma última revisão de banca</h1>
              <p className={styles.subtitle}>
                A ficha é o que o orientador preenche na margem: cada exigência
                da norma vira um item verificável. A folha à direita é a prova
                que a ficha acompanha — margens, entrelinha e citações no
                lugar.
              </p>
              <p className={styles.subtle}>
                Lê o <span className={styles.code}>docx</span> no seu
                navegador, lista o que está fora da norma e gera o
                <span className={styles.code}>docx</span> formatado. O arquivo
                original nunca sai do seu computador.
              </p>
              <Dropzone
                label="Envie o arquivo .docx"
                onFiles={(files) => {
                  setReceived(files[0]);
                  setStage("meta");
                }}
              />
              {stage === "meta" && received && (
                <section className={styles.metaPanel} aria-label="Metadados do trabalho">
                  <h2 className={styles.metaTitle}>Identifique o trabalho</h2>
                  <p className={styles.metaNote}>
                    Esses dados aparecem na capa e na folha de aprovação.
                    Preencha antes de conferir as normas.
                  </p>
                  <div className={styles.metaGrid}>
                    <Field
                      label="Título do trabalho"
                      defaultValue={metadata.title}
                      hint="Como aparece na capa e na folha de aprovação."
                      onChange={(e) => setMetaField("title", e.target.value)}
                    />
                    <Field
                      label="Autor"
                      defaultValue={metadata.author.name}
                      hint="Nome completo do autor."
                      onChange={(e) => setAuthorField("name", e.target.value)}
                    />
                    <Field
                      label="Instituição"
                      defaultValue={metadata.institution}
                      hint="Instituição de ensino."
                      onChange={(e) => setMetaField("institution", e.target.value)}
                    />
                    <Field
                      label="Curso"
                      defaultValue={metadata.course}
                      hint="Curso de graduação ou pós-graduação."
                      onChange={(e) => setMetaField("course", e.target.value)}
                    />
                    <Select
                      label="Tipo de trabalho"
                      defaultValue={metadata.workType}
                      hint="TCC, dissertação, tese, artigo ou outro."
                      onChange={(e) =>
                        setMetaField("workType", e.target.value as WorkType)
                      }
                    >
                      <option value="tcc">TCC</option>
                      <option value="dissertacao">Dissertação</option>
                      <option value="tese">Tese</option>
                      <option value="artigo">Artigo</option>
                      <option value="relatorio">Relatório</option>
                      <option value="outro">Outro</option>
                    </Select>
                  </div>
                  <p className={styles.metaErrors}>
                    {metadataError()}
                  </p>
                  <button
                    className={styles.metaBtn}
                    disabled={!metadataValid()}
                    onClick={handleLint}
                  >
                    Conferir normas ABNT
                  </button>
                </section>
              )}
              {linting && <p className={styles.lintStatus}>Conferindo…</p>}
              {lintError && (
                <p className={styles.lintError}>{lintError}</p>
              )}
              {lintResult && (
                <section className={styles.lintPanel} aria-label="Revisão das normas">
                  <h2 className={styles.lintTitle}>Revisão das normas</h2>
                  <p className={styles.lintSummary}>
                    {lintResult.violationCount} item{(lintResult.violationCount !== 1 ? "s" : "")} ·
                    {lintResult.errorCount} erro{(lintResult.errorCount !== 1 ? "s" : "")} ·
                    {lintResult.warningCount} aviso{(lintResult.warningCount !== 1 ? "s" : "")}
                  </p>
                  <dl className={styles.lintList}>
                    {lintResult.violations.map((v, i) => (
                      <div key={i} className={styles.lintItem}>
                        <dt className={styles.lintRule}>{v.rule}</dt>
                        <dd className={styles.lintMessage}>{v.message}</dd>
                        {v.severity === "error" && (
                          <span className={styles.lintSevError}>Erro</span>
                        )}
                        {v.severity === "warning" && (
                          <span className={styles.lintSevWarn}>Aviso</span>
                        )}
                        {v.severity === "info" && (
                          <span className={styles.lintSevInfo}>Informação</span>
                        )}
                      </div>
                    ))}
                  </dl>
                  {!lintResult.valid && (
                    <p className={styles.lintHint}>
                      Ajuste os itens acima e confira novamente.
                    </p>
                  )}
                </section>
              )}
              {previewHtml && lintResult && (
                <section className={styles.previewPanel} aria-label="Pré-visualização do documento">
                  <h2 className={styles.previewTitle}>Pré-visualização da prova</h2>
                  <div className={styles.previewBody} dangerouslySetInnerHTML={{ __html: previewHtml }} />
                  {formatResult ? (
                    formatResult.downloadUrl ? (
                      <a
                        className={styles.downloadBtn}
                        href={formatResult.downloadUrl}
                        download
                      >
                        Baixar .docx formatado
                      </a>
                    ) : (
                      <button
                        className={styles.downloadBtn}
                        disabled={
                          formatting ||
                          formatResult.status !== "done" ||
                          !formatResult.downloadUrl
                        }
                        onClick={handleFormat}
                      >
                        {formatting
                          ? "Gerando…"
                          : formatResult.status === "done"
                            ? "Gerar .docx e baixar"
                            : "Corrija os erros antes de gerar"}
                      </button>
                    )
                  ) : (
                    <button
                      className={styles.downloadBtn}
                      disabled={!lintResult.valid}
                      onClick={handleFormat}
                    >
                      {lintResult.valid ? "Gerar .docx e baixar" : "Corrija os erros antes de gerar"}
                    </button>
                  )}
                  {formatError && (
                    <p className={styles.lintError}>{formatError}</p>
                  )}
                </section>
              )}
            </div>
            <aside className={styles.prova} aria-label="Prova de saída">
              <Sheet stamped={false} />
            </aside>
          </section>
        </Stack>
      </Container>
      </main>

      <Footer note="Referência: NBR 14724 (apresentação e estrutura), NBR 10520 (citações) e NBR 6027 (sumário)." />
    </div>
  );
}
