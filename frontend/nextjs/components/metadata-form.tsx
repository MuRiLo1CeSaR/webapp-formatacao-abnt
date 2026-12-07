"use client";

import { useCallback, useId, type ReactNode } from "react";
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

/** Atualiza só o caminho alterado; não clona o documento inteiro. */
function setIn<T>(source: T, path: string[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  const node = source as Record<string, unknown>;
  const copy: Record<string, unknown> = Array.isArray(node)
    ? ([...(node as unknown as unknown[])] as unknown as Record<string, unknown>)
    : { ...node };
  copy[head] = setIn(node[head], rest, value);
  return copy as T;
}

function Field({
  label,
  htmlFor,
  span = 2,
  required = false,
  children,
}: {
  label: string;
  htmlFor: string;
  span?: 2 | 3 | 4 | 6;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={styles.field} data-span={span}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
    </div>
  );
}

export function MetadataForm({ document, onChange }: MetadataFormProps) {
  const meta: DocumentMetadata = document.metadata;
  const fmt = document.formatting;
  const uid = useId().replace(/[:]/g, "");

  const setField = useCallback(
    (path: string[], value: unknown) => {
      onChange(setIn(document, path, value));
    },
    [document, onChange],
  );

  return (
    <section className={styles.form} aria-labelledby={`${uid}-title`}>
      <header className={styles.header}>
        <h2 className={styles.title} id={`${uid}-title`}>
          Dados da capa
        </h2>
        <p className={styles.lead}>
          Estes campos alimentam a capa e a folha de rosto. O que você digita
          aparece na folha ao lado.
        </p>
      </header>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Identificação</h3>
        <div className={styles.grid}>
          <Field label="Título" htmlFor={`${uid}-title-field`} span={6} required>
            <textarea
              id={`${uid}-title-field`}
              className={styles.textarea}
              rows={2}
              value={meta.title ?? ""}
              onChange={(e) => setField(["metadata", "title"], e.target.value)}
              placeholder="Ex: Inteligência artificial aplicada ao ensino"
              required
            />
          </Field>

          <Field label="Subtítulo" htmlFor={`${uid}-subtitle`} span={6}>
            <input
              id={`${uid}-subtitle`}
              className={styles.input}
              value={meta.subtitle ?? ""}
              onChange={(e) => setField(["metadata", "subtitle"], e.target.value)}
              placeholder="Ex: Um estudo sobre modelos generativos"
            />
          </Field>
        </div>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Autoria</h3>
        <div className={styles.grid}>
          <Field label="Autor" htmlFor={`${uid}-author`} span={3} required>
            <input
              id={`${uid}-author`}
              className={styles.input}
              value={meta.author.name}
              onChange={(e) =>
                setField(["metadata", "author", "name"], e.target.value)
              }
              placeholder="Ex: Maria da Silva"
              autoComplete="name"
              required
            />
          </Field>

          <Field label="Matrícula" htmlFor={`${uid}-registration`} span={3}>
            <input
              id={`${uid}-registration`}
              className={styles.input}
              value={meta.author.registration ?? ""}
              onChange={(e) =>
                setField(["metadata", "author", "registration"], e.target.value)
              }
              inputMode="numeric"
            />
          </Field>

          <Field label="E-mail do autor" htmlFor={`${uid}-email`} span={6}>
            <input
              id={`${uid}-email`}
              className={styles.input}
              type="email"
              value={meta.author.email ?? ""}
              onChange={(e) =>
                setField(["metadata", "author", "email"], e.target.value)
              }
              autoComplete="email"
              placeholder="Opcional, para contato"
            />
          </Field>
        </div>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Instituição</h3>
        <div className={styles.grid}>
          <Field
            label="Instituição"
            htmlFor={`${uid}-institution`}
            span={3}
            required
          >
            <input
              id={`${uid}-institution`}
              className={styles.input}
              value={meta.institution}
              onChange={(e) =>
                setField(["metadata", "institution"], e.target.value)
              }
              placeholder="Ex: Universidade Federal"
              autoComplete="organization"
              required
            />
          </Field>

          <Field label="Curso" htmlFor={`${uid}-course`} span={3} required>
            <input
              id={`${uid}-course`}
              className={styles.input}
              value={meta.course}
              onChange={(e) => setField(["metadata", "course"], e.target.value)}
              placeholder="Ex: Engenharia de Computação"
              required
            />
          </Field>

          <Field label="Grau" htmlFor={`${uid}-degree`} span={3}>
            <input
              id={`${uid}-degree`}
              className={styles.input}
              value={meta.degree ?? ""}
              onChange={(e) => setField(["metadata", "degree"], e.target.value)}
              placeholder="Ex: Graduação"
            />
          </Field>

          <Field
            label="Tipo de trabalho"
            htmlFor={`${uid}-work-type`}
            span={3}
            required
          >
            <select
              id={`${uid}-work-type`}
              className={styles.select}
              value={meta.workType}
              onChange={(e) =>
                setField(["metadata", "workType"], e.target.value as WorkType)
              }
              required
            >
              {Object.entries(WORK_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Publicação</h3>
        <div className={styles.grid}>
          <Field label="Cidade" htmlFor={`${uid}-city`} span={3}>
            <input
              id={`${uid}-city`}
              className={styles.input}
              value={meta.city ?? ""}
              onChange={(e) => setField(["metadata", "city"], e.target.value)}
              placeholder="Ex: São Paulo"
              autoComplete="address-level2"
            />
          </Field>

          <Field label="Ano" htmlFor={`${uid}-year`} span={3}>
            <input
              id={`${uid}-year`}
              className={styles.input}
              type="number"
              min={1900}
              max={2100}
              value={meta.year ?? ""}
              onChange={(e) =>
                setField(
                  ["metadata", "year"],
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
              placeholder="2026"
            />
          </Field>
        </div>
      </section>

      <section className={styles.formatting} aria-labelledby={`${uid}-fmt`}>
        <h3 className={styles.formattingTitle} id={`${uid}-fmt`}>
          Normas de composição
        </h3>

        <div className={styles.grid}>
          <Field label="Fonte" htmlFor={`${uid}-font`} span={3}>
            <select
              id={`${uid}-font`}
              className={styles.select}
              value={fmt.font.family}
              onChange={(e) =>
                setField(
                  ["formatting", "font", "family"],
                  e.target.value,
                )
              }
            >
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Calibri">Calibri</option>
              <option value="Verdana">Verdana</option>
            </select>
          </Field>

          <Field label="Tamanho (pt)" htmlFor={`${uid}-size`} span={3}>
            <input
              id={`${uid}-size`}
              className={styles.input}
              type="number"
              min={8}
              max={72}
              value={fmt.font.size}
              onChange={(e) =>
                setField(
                  ["formatting", "font", "size"],
                  Number(e.target.value) || 12,
                )
              }
            />
          </Field>

          <Field label="Entrelinha" htmlFor={`${uid}-spacing`} span={3}>
            <select
              id={`${uid}-spacing`}
              className={styles.select}
              value={String(fmt.lineSpacing)}
              onChange={(e) =>
                setField(
                  ["formatting", "lineSpacing"],
                  Number(e.target.value),
                )
              }
            >
              <option value="1">1,0</option>
              <option value="1.5">1,5 (ABNT)</option>
              <option value="2">2,0</option>
              <option value="3">3,0</option>
            </select>
          </Field>

          <Field label="Alinhamento" htmlFor={`${uid}-align`} span={3}>
            <select
              id={`${uid}-align`}
              className={styles.select}
              value={fmt.textAlignment}
              onChange={(e) =>
                setField(
                  ["formatting", "textAlignment"],
                  e.target.value,
                )
              }
            >
              <option value="justified">Justificado (ABNT)</option>
              <option value="left">Esquerda</option>
              <option value="center">Centro</option>
              <option value="right">Direita</option>
            </select>
          </Field>

          <Field label="Recuo da 1ª linha (cm)" htmlFor={`${uid}-indent`} span={2}>
            <input
              id={`${uid}-indent`}
              className={styles.input}
              type="number"
              step="0.5"
              min={0}
              value={fmt.paragraphIndent}
              onChange={(e) =>
                setField(
                  ["formatting", "paragraphIndent"],
                  Number(e.target.value) || 1.5,
                )
              }
            />
          </Field>

          <p className={styles.marginNote} data-span={4}>
            Margens da NBR 14724: 3 cm na superior e na esquerda, 2 cm na
            inferior e na direita. O recuo padrão é de 1,5 cm.
          </p>
        </div>
      </section>
    </section>
  );
}

export default MetadataForm;
