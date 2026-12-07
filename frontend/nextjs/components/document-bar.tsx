"use client";

import { useRef, type ChangeEvent } from "react";
import { IconDocument } from "./icons";
import { formatBytes } from "../lib/format-bytes";
import styles from "./document-bar.module.css";

export type DocumentBarTone = "accent" | "warn" | "success";

export interface DocumentBarStatus {
  label: string;
  tone: DocumentBarTone;
}

export interface DocumentBarProps {
  fileName: string;
  fileSize: number;
  status: DocumentBarStatus;
  onReplace: (file: File) => void;
  onRemove: () => void;
}

export function DocumentBar({
  fileName,
  fileSize,
  status,
  onReplace,
  onRemove,
}: DocumentBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0];
    if (nextFile) onReplace(nextFile);
    event.target.value = "";
  }

  return (
    <div className={styles.documentBar}>
      <div className={styles.fileGroup}>
        <IconDocument className={styles.icon} />
        <span className={styles.fileText}>
          <span className={styles.fileName} title={fileName}>
            {fileName}
          </span>
          <span className={styles.fileMeta} data-numeric>
            DOCX · {formatBytes(fileSize)}
          </span>
        </span>
      </div>

      <span className={styles.status} data-tone={status.tone}>
        <span className={styles.statusDot} aria-hidden="true" />
        <span className={styles.statusLabel}>{status.label}</span>
      </span>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => inputRef.current?.click()}
        >
          Trocar
        </button>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onRemove}
        >
          Remover
        </button>
      </div>

      <input
        ref={inputRef}
        className={styles.input}
        type="file"
        accept=".docx"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleInputChange}
      />
    </div>
  );
}

export default DocumentBar;
