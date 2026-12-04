"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { Dropzone } from "../components/dropzone";
import { LinterPanel } from "../components/linter-panel";
import { PrivacySeal } from "../components/privacy-seal";
import { EditorialButton } from "../components/editorial-button";
import { MetadataForm } from "../components/metadata-form";
import { DocumentPreview } from "../components/document-preview";
import { DownloadAction } from "../components/download-action";
import { ErrorBanner } from "../components/error-banner";

import {
  API_BASE,
  healthCheck,
  lintDocument,
  formatDocument,
  apiErrorMessage,
  AbntApiError,
} from "../lib/api";
import type { FormatRequest, FormatResponse, LintResponse, LinterItem } from "../lib/contract";
import { extractDocxHtml, htmlToFormatRequest } from "../lib/mammoth-converter";
import styles from "./page.module.css";

type Step = "idle" | "metadata" | "lint" | "done";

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

  // Verifica se o backend FastAPI está disponível antes de habilitar ações.
  useEffect(() => {
    healthCheck()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, []);

  const clearError = useCallback(() => setApiError(null), []);

  // Arraste/soltura do .docx: extração 100% client-side via Mammoth.js.
  // O arquivo nunca sai do navegador; somente o JSON estrutural trafega.
  const handleFile = useCallback(
    async (nextFile: File) => {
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
        setStep("idle");
      }
    },
    []
  );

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
      setApiError({ message: `Preencha os campos obrigatórios: ${missing.join(", ")}.` });
      return;
    }
    setApiError(null);
    setLinting(true);
    try {
      const result = await lintDocument(draft);
      setLintResult(result);
      setStep("lint");
    } catch (err) {
      setApiError({ message: apiErrorMessage(err), status: err instanceof AbntApiError ? err.status : undefined });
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
      setApiError({ message: apiErrorMessage(err), status: err instanceof AbntApiError ? err.status : undefined });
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

  const linterItems: LinterItem[] = (lintResult?.violations ?? []).map((v, i) => ({
    id: `${v.location ?? "root"}-${i}`,
    severity: v.severity === "warning" ? "warn" : "error",
    message: v.message,
    rule: v.rule,
  }));

  return (
    <main className={styles.root}>
      <header className={styles.masthead}>
        <Link href="/" className={styles.brand} aria-label="ABNT Editorial">
          <span className={styles.brandMark} aria-hidden="true">A.</span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>ABNT Editorial</span>
            <span className={styles.brandSub}>Formatação acadêmica</span>
          </span>
        </Link>
        <nav className={styles.nav} aria-label="Navegação principal">
          <Link href="/design-system" className={styles.navLink}>
            Sistema de design
          </Link>
        </nav>
        {apiOnline === false && (
          <span className={styles.apiOffline}>
            Backend offline ({API_BASE})
          </span>
        )}
      </header>

      <ErrorBanner message={apiError?.message ?? null} onDismiss={clearError} status={apiError?.status} />

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Envio e metadados">
          {file ? null : (
            <section className={styles.card}>
              <Dropzone accept=".docx" onFileChange={handleFile} disabled={step !== "idle"} />
              <PrivacySeal className={styles.seal} />
              <p className={styles.hint}>
                Arraste um <strong>.docx</strong> para a área ou clique para
                selecionar. A extração roda inteiramente no navegador.
              </p>
            </section>
          )}

          {draft && (
            <>
              <section className={styles.card}>
                <MetadataForm
                  document={draft!.document}
                  onChange={(doc) => setDraft({ ...draft!, document: doc })}
                />
              </section>

              <div className={styles.actions}>
                <EditorialButton
                  variant="primary"
                  fullWidth
                  onClick={handleLint}
                  disabled={linting || !apiOnline}
                >
                  {linting ? "Revisando…" : "Revisar com o linter ABNT"}
                </EditorialButton>
                <p className={styles.metaHint}>
                  Somente o JSON estrutural é enviado ao servidor.
                </p>
              </div>
            </>
          )}
        </aside>

        <section className={styles.panel} aria-label="Revisão e pré-visualização">
          {!file && !draft && (
            <div className={styles.empty}>
              <span className={styles.emptyMark} aria-hidden="true">—</span>
              <p className={styles.emptyTitle}>Aguardando documento</p>
              <p className={styles.emptyText}>
                Envie um .docx para extrair o conteúdo, revisar os metadados,
                verificar as normas ABNT e exportar o documento formatado.
              </p>
            </div>
          )}

          {step === "metadata" && (
            <div className={styles.editorialCard}>
              <h2 className={styles.sectionTitle}>Revisar metadados</h2>
              <p className={styles.sectionLead}>
                Confira título, autor, instituição e curso antes de rodar o
                linter. Estes campos são obrigatórios no contrato de
                formatação ABNT.
              </p>
            </div>
          )}

          {step === "lint" && (
            <>
              <LinterPanel
                items={linterItems}
                title={lintResult?.valid ? "Nenhuma violação encontrada" : "Avisos de formatação"}
                onClear={() => setLintResult(null)}
              />
              <DocumentPreview
                document={draft!.document}
                formatting={draft!.document.formatting}
              />
              <div className={styles.actions}>
                <EditorialButton
                  variant="secondary"
                  onClick={() => setStep("metadata")}
                >
                  Ajustar metadados
                </EditorialButton>
                <EditorialButton
                  variant="primary"
                  onClick={handleFormat}
                  disabled={formatting || !apiOnline}
                >
                  {formatting ? "Gerando…" : "Gerar .docx e baixar"}
                </EditorialButton>
              </div>
            </>
          )}

          {step === "done" && (
            <>
              <h2 className={styles.sectionTitle}>Documento gerado</h2>
              <DownloadAction
                fileName={formatResult?.documentName ?? null}
                base64={formatResult?.docxBase64 ?? null}
                downloadUrl={formatResult?.downloadUrl ?? null}
              />
              <p className={styles.hint}>
                {formatResult?.warnings?.length
                  ? `O linter apontou ${formatResult.warnings.length} aviso(s). Verifique antes de entregar à banca.`
                  : "Sem avisos do linter no documento gerado."}
              </p>
              <div className={styles.actions}>
                <EditorialButton variant="ghost" onClick={handleReset} fullWidth>
                  Nova revisão
                </EditorialButton>
              </div>
            </>
          )}
        </section>
      </div>

      <footer className={styles.footer}>
        <span className={styles.footerCopy}>
          ABNT Editorial · processamento local via Mammoth.js · normas NBR
          14724 / 10520 / 6023
        </span>
        <Link href="/design-system" className={styles.footerLink}>
          Documentação visual
        </Link>
      </footer>
    </main>
  );
}
