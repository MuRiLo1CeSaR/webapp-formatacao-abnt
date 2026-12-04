"use client";

import { useCallback, useState } from "react";
import { EditorialButton } from "../components/editorial-button";
import styles from "./metadata-form.module.css";
import type { AbntDocument, DocumentMetadata, WorkType } from "../lib/contract";

export interface MetadataFormProps {
  document: AbntDocument;
  onChange: (document: AbntDocument) => void;
}

const WORK_TYPE_LABELS: Record<WorkType, string> = {
  monografia: "Monografia",
  dissertacao: "Dissertação",
  tese: "Tese",
  artigo: "Artigo",
  relatorio: "Relatório",
  outro: "Outro",
};

function setNested(obj: unknown, path: string[], value: unknown): void {
  let current = obj as Record<string, unknown>;
  for (let i = 0; i < path.length - 1; i++) {
    current[path[i]] = current[path[i]] ?? {};
    current = current[path[i]] as Record<string, unknown>;
  }
  current[path[path.length - 1]] = value;
}

export function MetadataForm({ document, onChange }: MetadataFormProps) {
  const meta = document.metadata;
  const fmt = document.formatting;
  const [expanded, setExpanded] = useState(true);

  const setField = useCallback(
    (path: string[], value: unknown) => {
      const next = JSON.parse(JSON.stringify(document)) as AbntDocument;
      setNested(next, path, value);
      onChange(next);
    },
    [document, onChange],
  );

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setExpanded((x) => !x)}
          aria-expanded={expanded}
        >
          <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
          Metadados do trabalho
        </button>
      </header>

      {expanded && (
        <div className={styles.body}>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Título <span className={styles.req}>*</span></label>
              <input
                className={styles.input}
                value={meta.title ?? ""}
                onChange={(e) => setField(["metadata", "title"], e.target.value)}
                placeholder="Ex: Inteligência artificial aplicada ao ensino"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Subtítulo</label>
              <input
                className={styles.input}
                value={meta.subtitle ?? ""}
                onChange={(e) => setField(["metadata", "subtitle"], e.target.value)}
                placeholder="Ex: Um estudo sobre modelos generativos"
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Autor <span className={styles.req}>*</span></label>
              <input
                className={styles.input}
                value={meta.author.name}
                onChange={(e) => setField(["metadata", "author", "name"], e.target.value)}
                placeholder="Ex: Maria da Silva"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Matrícula</label>
              <input
                className={styles.input}
                value={meta.author.registration ?? ""}
                onChange={(e) => setField(["metadata", "author", "registration"], e.target.value)}
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>E-mail do autor</label>
              <input
                className={styles.input}
                type="email"
                value={meta.author.email ?? ""}
                onChange={(e) => setField(["metadata", "author", "email"], e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Curso do autor</label>
              <input
                className={styles.input}
                value={meta.author.course ?? ""}
                onChange={(e) => setField(["metadata", "author", "course"], e.target.value)}
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Instituição <span className={styles.req}>*</span></label>
              <input
                className={styles.input}
                value={meta.institution}
                onChange={(e) => setField(["metadata", "institution"], e.target.value)}
                placeholder="Ex: Universidade Federal"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Curso <span className={styles.req}>*</span></label>
              <input
                className={styles.input}
                value={meta.course}
                onChange={(e) => setField(["metadata", "course"], e.target.value)}
                placeholder="Ex: Licenciatura em Computação"
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Grau</label>
              <input
                className={styles.input}
                value={meta.degree ?? ""}
                onChange={(e) => setField(["metadata", "degree"], e.target.value)}
                placeholder="Ex: Graduação / Mestrado"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Tipo de trabalho <span className={styles.req}>*</span></label>
              <select
                className={styles.select}
                value={meta.workType}
                onChange={(e) => setField(["metadata", "workType"], (e.target as HTMLSelectElement).value as WorkType)}
              >
                {Object.entries(WORK_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Cidade</label>
              <input
                className={styles.input}
                value={meta.city ?? ""}
                onChange={(e) => setField(["metadata", "city"], e.target.value)}
                placeholder="Ex: São Paulo"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Ano</label>
              <input
                className={styles.input}
                type="number"
                min={1900}
                max={2100}
                value={meta.year ?? ""}
                onChange={(e) => setField(["metadata", "year"], e.target.value === "" ? undefined : Number(e.target.value))}
              />
            </div>
          </div>

          <div className={styles.formatting}>
            <h3 className={styles.formattingTitle}>Formatação ABNT (NBR 14724)</h3>
            <div className={styles.formattingGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Fonte</label>
                <select
                  className={styles.select}
                  value={fmt.font.family}
                  onChange={(e) =>
                    setField(["document", "formatting", "font", "family"], (e.target as HTMLSelectElement).value)
                  }
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Calibri">Calibri</option>
                  <option value="Verdana">Verdana</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Tamanho (pt)</label>
                <input
                  className={styles.input}
                  type="number"
                  min={8}
                  max={72}
                  value={fmt.font.size}
                  onChange={(e) => setField(["document", "formatting", "font", "size"], Number(e.target.value) || 12)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Espaçamento entre linhas</label>
                <select
                  className={styles.select}
                  value={String(fmt.lineSpacing)}
                  onChange={(e) => setField(["document", "formatting", "lineSpacing"], Number(e.target.value))}
                >
                  <option value="1">1,0</option>
                  <option value="1.5">1,5 (ABNT)</option>
                  <option value="2">2,0</option>
                  <option value="3">3,0</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Alinhamento</label>
                <select
                  className={styles.select}
                  value={fmt.textAlignment}
                  onChange={(e) => setField(["document", "formatting", "textAlignment"], (e.target as HTMLSelectElement).value)}
                >
                  <option value="justified">Justificado (ABNT)</option>
                  <option value="left">Esquerda</option>
                  <option value="center">Centro</option>
                  <option value="right">Direita</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Recuo primeira linha (cm)</label>
                <input
                  className={styles.input}
                  type="number"
                  step="0.5"
                  min={0}
                  value={fmt.paragraphIndent}
                  onChange={(e) => setField(["document", "formatting", "paragraphIndent"], Number(e.target.value) || 1.5)}
                />
              </div>
            </div>
            <div className={styles.note}>
              Margens padrão ABNT: superior 3 cm · inferior 2 cm · esquerda 3 cm ·
              direita 2 cm.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default MetadataForm;
