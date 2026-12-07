"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { IconUpload } from "./icons";
import styles from "./dropzone.module.css";

type DropzoneState = "idle" | "hover" | "drag" | "reject";

export interface DropzoneProps {
  accept?: string;
  /** Quando informado, o componente fica controlado pelo pai. */
  file?: File | null;
  onFileChange: (file: File) => void;
  onClear?: () => void;
  disabled?: boolean;
  multiple?: boolean;
  id?: string;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".odt": "application/vnd.oasis.opendocument.text",
  ".pdf": "application/pdf",
  ".rtf": "application/rtf",
  ".txt": "text/plain",
};

function acceptTokens(accept: string): string[] {
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
}

function mimeIsAccepted(mime: string, tokens: string[]): boolean {
  if (!mime) return true;
  return tokens.some((token) => {
    if (token.startsWith(".")) return MIME_BY_EXTENSION[token] === mime;
    if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
    return token === mime;
  });
}

function fileIsAccepted(file: File, accept: string): boolean {
  const tokens = acceptTokens(accept);
  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) {
      if (name.endsWith(token)) return true;
      return Boolean(mime) && MIME_BY_EXTENSION[token] === mime;
    }
    if (token.endsWith("/*")) {
      return Boolean(mime) && mime.startsWith(token.slice(0, -1));
    }
    return Boolean(mime) && token === mime;
  });
}

function dragMayContainValidFile(
  transfer: DataTransfer,
  accept: string,
): boolean {
  const items = Array.from(transfer.items ?? []).filter(
    (item) => item.kind === "file",
  );
  if (items.length === 0) return false;

  const tokens = acceptTokens(accept);
  if (tokens.length === 0) return true;

  return items.some((item) => {
    const file = item.getAsFile();
    if (file) return fileIsAccepted(file, accept);
    const mime = (item.type || "").toLowerCase();
    // Alguns navegadores escondem o tipo até o drop: seja otimista.
    if (!mime) return true;
    return mimeIsAccepted(mime, tokens);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(value)} ${units[unit]}`;
}

function acceptLabel(accept: string): string {
  const labels = acceptTokens(accept)
    .filter((token) => token.startsWith("."))
    .map((token) => token.slice(1).toUpperCase());
  return labels.length > 0 ? labels.join(" ou ") : "arquivo";
}

export function Dropzone({
  accept = ".docx",
  file,
  onFileChange,
  onClear,
  disabled = false,
  multiple = false,
  id,
}: DropzoneProps) {
  const [state, setState] = useState<DropzoneState>("idle");
  const [innerFile, setInnerFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const rejectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintId = useId();

  const current = file !== undefined ? file : innerFile;
  const hasFile = current !== null;

  useEffect(() => {
    return () => {
      if (rejectTimer.current) clearTimeout(rejectTimer.current);
    };
  }, []);

  function armRejectState() {
    setState("reject");
    if (rejectTimer.current) clearTimeout(rejectTimer.current);
    rejectTimer.current = setTimeout(() => {
      setState("idle");
      rejectTimer.current = null;
    }, 2400);
  }

  function commitFile(nextFile: File) {
    if (rejectTimer.current) {
      clearTimeout(rejectTimer.current);
      rejectTimer.current = null;
    }
    setInnerFile(nextFile);
    setState("idle");
    onFileChange(nextFile);
  }

  function handleFiles(files: FileList | File[] | null) {
    const incoming = Array.from(files ?? []);
    if (incoming.length === 0) return;
    const firstValid = incoming.find((candidate) =>
      fileIsAccepted(candidate, accept),
    );
    if (firstValid) commitFile(firstValid);
    else armRejectState();
  }

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files);
    event.target.value = "";
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepth.current += 1;
    setState(
      dragMayContainValidFile(event.dataTransfer, accept) ? "drag" : "reject",
    );
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    const valid = dragMayContainValidFile(event.dataTransfer, accept);
    event.dataTransfer.dropEffect = valid ? "copy" : "none";
    setState(valid ? "drag" : "reject");
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setState("idle");
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    dragDepth.current = 0;
    handleFiles(event.dataTransfer.files);
  }

  function handleRemove(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    setInnerFile(null);
    setState("idle");
    onClear?.();
  }

  const label = acceptLabel(accept);
  const prompt =
    state === "reject"
      ? `Só aceita ${label}`
      : state === "drag"
        ? "Solte o arquivo"
        : "Arraste o .docx do seu trabalho";
  const hint =
    state === "reject"
      ? `Converta para ${label} e tente de novo.`
      : state === "drag"
        ? "O arquivo é lido aqui, no navegador."
        : "ou selecione no computador";

  const statusMessage =
    state === "reject"
      ? `Formato não aceito. Use um arquivo ${label}.`
      : hasFile && current
        ? `Arquivo ${current.name} selecionado.`
        : "";

  return (
    <div
      className={styles.root}
      data-state={state}
      data-disabled={disabled || undefined}
    >
      {hasFile && current ? (
        <div className={styles.file}>
          <span className={styles.fileMeta}>
            <span className={styles.fileName} title={current.name}>
              {current.name}
            </span>
            <span className={styles.fileSize} data-numeric>
              {label} · {formatBytes(current.size)}
            </span>
          </span>
          <span className={styles.fileActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={openPicker}
              disabled={disabled}
            >
              Trocar
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={handleRemove}
              disabled={disabled}
            >
              Remover
            </button>
          </span>
        </div>
      ) : (
        <div
          className={styles.zone}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={`Arraste o arquivo ${label} aqui ou clique para selecionar`}
          aria-describedby={hintId}
          aria-disabled={disabled || undefined}
          onClick={openPicker}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => {
            if (!disabled && state === "idle") setState("hover");
          }}
          onMouseLeave={() => {
            if (state === "hover") setState("idle");
          }}
          onFocus={() => {
            if (!disabled && state === "idle") setState("hover");
          }}
          onBlur={() => {
            if (state === "hover") setState("idle");
          }}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <span className={styles.icon} aria-hidden="true">
            <IconUpload />
          </span>
          <span className={styles.prompt}>{prompt}</span>
          <span className={styles.hint} id={hintId}>
            {hint}
          </span>
          <span className={styles.action} aria-hidden="true">
            Selecionar arquivo
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        id={id}
        className={styles.input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        onChange={handleInputChange}
        aria-hidden="true"
      />

      <span className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </span>
    </div>
  );
}

export default Dropzone;
