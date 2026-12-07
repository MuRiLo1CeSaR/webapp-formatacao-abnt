"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Dropzone } from "../components/dropzone";
import {
  DocumentBar,
  type DocumentBarStatus,
} from "../components/document-bar";
import { LinterPanel } from "../components/linter-panel";
import { PrivacySeal } from "../components/privacy-seal";
import { EditorialButton } from "../components/editorial-button";
import { MetadataForm } from "../components/metadata-form";
import { DocumentPreview } from "../components/document-preview";
import { DownloadAction } from "../components/download-action";
import { ErrorBanner } from "../components/error-banner";
import { SpecimenSheet } from "../components/specimen-sheet";
import { BrandMark } from "../components/icons";

import {
  healthCheck,
  lintDocument,
  formatDocument,
  apiErrorMessage,
  AbntApiError,
} from "../lib/api";
import type {
  AbntDocument,
  FormatRequest,
  FormatResponse,
  LintResponse,
  LinterItem,
} from "../lib/contract";
import { extractDocxHtml, htmlToFormatRequest } from "../lib/mammoth-converter";
import styles from "./page.module.css";

type Step = "idle" | "metadata" | "lint" | "done";

const STEPS = ["Documento", "Dados", "Revisão", "Baixar"] as const;

function stepIndex(step: Step): number {
  if (step === "metadata") return 1;
  if (step === "lint") return 2;
  if (step === "done") return 3;
  return 0;
}

export default function EditorPage() {
  const [step, setStep] = useState<Step>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [draft, setDraft] = useState<FormatRequest | null>(null);
  const [lintResult, setLintResult] = useState<LintResponse | null>(null);
  const [formatResult, setFormatResult] = useState<FormatResponse | null>(null);
  const [apiError, setApiError] = useState<{ message: string; status?: number } | null>(null);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [linting, setLinting] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const deskRef = useRef<HTMLElement>(null);

  const checkApi = useCallback(() => {
    setApiOnline(null);
    healthCheck()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    checkApi();
  }, [checkApi]);

  // Ao terminar a revisão ou a geração, o resultado pode ficar abaixo da
  // dobra: leva o foco para a mesa de trabalho.
  useEffect(() => {
    if (step === "lint" || step === "done") {
      deskRef.current?.focus({ preventScroll: true });
      deskRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [step]);

  const clearError = useCallback(() => setApiError(null), []);

  // O .docx é extraído no navegador (Mammoth.js); só o texto estruturado sai.
  const handleFile = useCallback(async (nextFile: File) => {
    setFile(nextFile);
    setDraft(null);
    setLintResult(null);
    setFormatResult(null);
    setApiError(null);
    setStep("metadata");
    try {
      const { html } = await extractDocxHtml(nextFile);
      setDraft(htmlToFormatRequest(html, nextFile.name));
    } catch (err) {
      setApiError({ message: apiErrorMessage(err) });
      setFile(null);
      setStep("idle");
    }
  }, []);

  const requiredMissing = useCallback((): string[] => {
    if (!draft) return ["documento"];
    const m = draft.document.metadata;
    const missing: string[] = [];
    if (!m.title) missing.push("título");
    if (!m.author?.name) missing.push("autor");
    if (!m.institution) missing.push("instituição");
    if (!m.course) missing.push("curso");
    return missing;
  }, [draft]);

  const handleLint = useCallback(async () => {
    if (!draft) return;
    const missing = requiredMissing();
    if (missing.length > 0) {
      setApiError({
        message: `Faltam dados da capa: ${missing.join(", ")}. Preencha e confira de novo.`,
        status: 422,
      });
      return;
    }
    setApiError(null);
    setLinting(true);
    try {
      const result = await lintDocument(draft);
      setLintResult(result);
      setStep("lint");
    } catch (err) {
      setApiError({
        message: apiErrorMessage(err),
        status: err instanceof AbntApiError ? err.status : undefined,
      });
    } finally {
      setLinting(false);
    }
  }, [draft, requiredMissing]);

  const handleFormat = useCallback(async () => {
    if (!draft) return;
    setApiError(null);
    setFormatting(true);
    try {
      const result = await formatDocument(draft);
      setFormatResult(result);
      setStep("done");
    } catch (err) {
      setApiError({
        message: apiErrorMessage(err),
        status: err instanceof AbntApiError ? err.status : undefined,
      });
    } finally {
      setFormatting(false);
    }
  }, [draft]);

  const handleReset = useCallback(() => {
    setStep("idle");
    setFile(null);
    setDraft(null);
    setLintResult(null);
    setFormatResult(null);
    setApiError(null);
  }, []);

  const handleDocumentChange = useCallback((document: AbntDocument) => {
    setDraft((current) => (current ? { ...current, document } : current));
  }, []);

  const linterItems: LinterItem[] = (lintResult?.violations ?? []).map((v, i) => ({
    id: `${v.location ?? "root"}-${i}`,
    severity: v.severity === "warning" ? "warn" : "error",
    message: v.message,
    rule: v.rule,
  }));

  const clean = Boolean(lintResult?.valid) && linterItems.length === 0;
  const current = stepIndex(step);

  const documentStatus: DocumentBarStatus =
    step === "lint"
      ? clean
        ? { label: "Conferido", tone: "success" }
        : { label: "Revisão pendente", tone: "warn" }
      : step === "done"
        ? { label: "Pronto", tone: "success" }
        : { label: "Rascunho", tone: "accent" };

  return (
    <main className={styles.root}>
      <h1 className="visually-hidden">Formatar documento pelas normas ABNT</h1>

      <header className={styles.masthead}>
        <div className={styles.brand}>
          <BrandMark className={styles.brandMark} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>ABNT Editorial</span>
            <span className={styles.brandSub}>TCC, dissertação e artigo</span>
          </span>
        </div>
        <p className={styles.norms}>Normas NBR 14724 · 10520 · 6027</p>
      </header>

      {file ? (
        <div className={styles.documentBarWrap}>
          <DocumentBar
            fileName={file.name}
            fileSize={file.size}
            status={documentStatus}
            onReplace={handleFile}
            onRemove={handleReset}
          />
        </div>
      ) : null}

      <ErrorBanner
        message={apiError?.message ?? null}
        onDismiss={clearError}
        status={apiError?.status}
      />

      <div
        className={`${styles.workspace}${file ? ` ${styles.workspaceWithBar}` : ""}`}
      >
        <aside className={styles.controls} aria-label="Documento e dados">
          <ol className={styles.steps} aria-label="Etapas">
            {STEPS.map((label, index) => (
              <li
                key={label}
                className={styles.step}
                aria-current={index === current ? "step" : undefined}
                data-state={
                  index < current ? "done" : index === current ? "current" : "next"
                }
              >
                <span className={styles.stepNumber} aria-hidden="true">
                  {index + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>

          {!file ? (
            <Dropzone
              accept=".docx"
              onFileChange={handleFile}
              disabled={linting || formatting}
            />
          ) : null}

          {!file ? (
            <>
              <PrivacySeal />
              <div className={styles.scope}>
                <h2 className={styles.scopeTitle}>O que a revisão confere</h2>
                <dl className={styles.scopeList}>
                  <div className={styles.scopeRow}>
                    <dt>Apresentação</dt>
                    <dd>margens, fonte, entrelinha e recuo · NBR 14724</dd>
                  </div>
                  <div className={styles.scopeRow}>
                    <dt>Citações</dt>
                    <dd>recuo e formato no corpo do texto · NBR 10520</dd>
                  </div>
                  <div className={styles.scopeRow}>
                    <dt>Estrutura</dt>
                    <dd>ordem das seções preliminares</dd>
                  </div>
                </dl>
              </div>
            </>
          ) : null}

          {draft ? (
            <MetadataForm
              document={draft.document}
              onChange={handleDocumentChange}
            />
          ) : null}

          {draft ? (
            <div className={styles.actions}>
              <EditorialButton
                variant="primary"
                fullWidth
                onClick={handleLint}
                disabled={linting || apiOnline !== true}
              >
                {linting ? "Conferindo…" : "Conferir normas ABNT"}
              </EditorialButton>

              {apiOnline === false ? (
                <p className={styles.actionHint}>
                  O servidor de revisão não respondeu. Inicie o backend e{" "}
                  <button
                    type="button"
                    className={styles.inlineButton}
                    onClick={checkApi}
                  >
                    verifique de novo
                  </button>
                  .
                </p>
              ) : (
                <p className={styles.actionHint}>
                  A revisão não altera o arquivo. Ela lista o que está fora da
                  norma para você decidir o que corrigir.
                </p>
              )}
            </div>
          ) : null}
        </aside>

        <section
          className={styles.desk}
          aria-label="Documento"
          ref={deskRef}
          tabIndex={-1}
        >
          {step === "idle" ? (
            <div className={styles.specimen}>
              <div className={styles.caption}>
                <p className={styles.captionTitle}>Amostra de saída</p>
                <p className={styles.captionText}>
                  Página no padrão NBR 14724: 3 cm nas margens superior e
                  esquerda, 2 cm na inferior e na direita, entrelinha 1,5,
                  corpo de 12 pt e recuo de 1,5 cm. Envie seu .docx para ver a
                  sua folha aqui.
                </p>
              </div>
              <div className={styles.specimenFigure}>
                <SpecimenSheet />
              </div>
            </div>
          ) : null}

          {step === "metadata" && draft ? (
            <DocumentPreview
              document={draft.document}
              formatting={draft.document.formatting}
            />
          ) : null}

          {step === "lint" && draft ? (
            <>
              <LinterPanel items={linterItems} />
              <DocumentPreview
                document={draft.document}
                formatting={draft.document.formatting}
                stamped={clean}
              />
              <div className={styles.deskActions}>
                <EditorialButton
                  variant="secondary"
                  onClick={() => setStep("metadata")}
                >
                  Ajustar dados
                </EditorialButton>
                <EditorialButton
                  variant="primary"
                  onClick={handleFormat}
                  disabled={formatting || apiOnline !== true}
                >
                  {formatting ? "Gerando…" : "Gerar .docx e baixar"}
                </EditorialButton>
              </div>
            </>
          ) : null}

          {step === "done" ? (
            <>
              <div className={styles.doneHead}>
                <h2 className={styles.doneTitle}>Arquivo pronto</h2>
                <p className={styles.doneLead}>
                  {formatResult?.warnings?.length
                    ? `O gerador registrou ${formatResult.warnings.length} aviso(s). Leia antes de entregar à banca.`
                    : "Sem avisos na geração. O arquivo segue as normas conferidas."}
                </p>
              </div>

              <DownloadAction
                fileName={formatResult?.documentName ?? null}
                base64={formatResult?.docxBase64 ?? null}
                downloadUrl={formatResult?.downloadUrl ?? null}
              />

              <div className={styles.deskActions}>
                <EditorialButton variant="ghost" onClick={handleReset}>
                  Nova revisão
                </EditorialButton>
              </div>

              {draft ? (
                <DocumentPreview
                  document={draft.document}
                  formatting={draft.document.formatting}
                  label="Documento gerado"
                />
              ) : null}
            </>
          ) : null}
        </section>
      </div>

      <footer className={styles.footer}>
        <span>ABNT Editorial</span>
        <span className={styles.footerNote}>
          Referência: NBR 14724 (apresentação e estrutura), NBR 10520 (citações)
          e NBR 6027 (sumário).
        </span>
      </footer>
    </main>
  );
}
