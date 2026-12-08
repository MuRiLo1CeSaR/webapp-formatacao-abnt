"use client";

import { useState, type DragEvent, type ReactNode } from "react";

import { cx } from "../primitives/cx";
import styles from "./dropzone.module.css";

type DropzoneProps = {
  accept?: string;
  label?: string;
  onFiles: (files: FileList) => void;
  disabled?: boolean;
};

/**
 * Zona de upload de arquivo. O input nativo fica oculto sob o dropzone:
 * teclado e leitor de tela continuam funcionando; só o visual é próprio.
 */
export function Dropzone({
  accept = ".docx",
  label = "Envie o arquivo .docx",
  onFiles,
  disabled = false,
}: DropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = e.dataTransfer?.files;
    if (files?.length) onFiles(files);
  };

  return (
    <div className={cx(styles.root, disabled && styles.disabled)}>
      <label className={cx(styles.label, dragging && styles.dragging)}>
        <span className={styles.body}>
          <span className={styles.kicker}>{label}</span>
          <span className={styles.hint}>
            .docx · o arquivo é lido no seu navegador. Só o texto extraído vai
            para o servidor.
          </span>
        </span>
        <input
          type="file"
          accept={accept}
          className={styles.input}
          aria-label={label}
          disabled={disabled}
          onChange={(e) => {
            const files = e.target.files;
            if (files) onFiles(files);
          }}
        />
      </label>
      <span
        aria-hidden="true"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      />
    </div>
  );
}
