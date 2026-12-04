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
import styles from "./dropzone.module.css";

type DropzoneState = "idle" | "hover" | "drag" | "reject";

export interface DropzoneProps {
  /** Comma-separated list of extensions or MIME types. Defaults to ".docx". */
  accept?: string;
  /** Receives the first valid file selected or dropped. */
  onFileChange: (file: File) => void;
  disabled?: boolean;
  multiple?: boolean;
  /** Optional hook so parents can mirror the "remove file" action. */
  onClear?: () => void;
  /** Optional id used to label a field elsewhere in the form. */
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
    if (token.startsWith(".")) {
      return MIME_BY_EXTENSION[token] === mime;
    }
    if (token.endsWith("/*")) {
      return mime.startsWith(token.slice(0, -1));
    }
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
    // Some browsers hide file metadata until drop. Stay optimistic in that case.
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

  return labels.length > 0 ? labels.join(" · ") : "ARQUIVO";
}

function DropzoneIcon({
  state,
  hasFile,
}: {
  state: DropzoneState;
  hasFile: boolean;
}) {
  if (state === "reject") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (hasFile && state !== "drag") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path
          d="m5 12.5 4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M12 4v10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="m7.5 10.5 4.5 4.5 4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 19.5h14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Dropzone({
  accept = ".docx",
  onFileChange,
  disabled = false,
  multiple = false,
  onClear,
  id,
}: DropzoneProps) {
  const [state, setState] = useState<DropzoneState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const rejectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintId = useId();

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
    }, 1800);
  }

  function commitFile(nextFile: File) {
    if (rejectTimer.current) {
      clearTimeout(rejectTimer.current);
      rejectTimer.current = null;
    }
    setFile(nextFile);
    setState("idle");
    onFileChange(nextFile);
  }

  function handleFiles(files: FileList | File[] | null) {
    const incoming = Array.from(files ?? []);
    if (incoming.length === 0) return;

    const firstValid = incoming.find((candidate) =>
      fileIsAccepted(candidate, accept),
    );

    if (firstValid) {
      commitFile(firstValid);
    } else {
      armRejectState();
    }
  }

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files);
    // Allows re-selecting the same file after a remove.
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
    setFile(null);
    setState("idle");
    onClear?.();
  }

  const label = acceptLabel(accept);
  const fileNoun = label === "ARQUIVO" ? "arquivo" : label.toLowerCase();
  const hasFile = file !== null;

  const prompt =
    state === "reject"
      ? "Formato não aceito"
      : state === "drag"
        ? "Solte para carregar"
        : hasFile
          ? "Arquivo pronto para revisão"
          : state === "hover"
            ? "Solte seu arquivo aqui"
            : `Arraste seu arquivo ${fileNoun}`;

  const hint =
    state === "reject"
      ? `Use um arquivo ${label} válido para continuar.`
      : state === "drag"
        ? "O arquivo será validado antes de entrar no editor."
        : hasFile
          ? "Clique na área para substituir o arquivo."
          : "ou clique para selecionar";

  const statusMessage =
    state === "reject"
      ? "Formato de arquivo não aceito."
      : hasFile
        ? `Arquivo ${file.name} selecionado.`
        : "";

  return (
    <div
      className={styles.root}
      data-state={state}
      data-disabled={disabled || undefined}
      data-has-file={hasFile || undefined}
    >
      <div
        className={styles.zone}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Solte o arquivo ${fileNoun} aqui ou clique para selecionar`}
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
        <span className={styles.iconWrap} aria-hidden="true">
          <DropzoneIcon state={state} hasFile={hasFile} />
        </span>

        <span className={styles.copy}>
          <span className={styles.prompt}>{prompt}</span>
          <span className={styles.hint} id={hintId}>
            {hint}
          </span>
        </span>

        <span className={styles.formatTag}>{label}</span>
      </div>

      {file ? (
        <div className={styles.fileBar}>
          <span className={styles.fileBadge} aria-hidden="true">
            {label}
          </span>
          <span className={styles.fileMeta}>
            <span className={styles.fileName} title={file.name}>
              {file.name}
            </span>
            <span className={styles.fileSize}>{formatBytes(file.size)}</span>
          </span>
          <button
            type="button"
            className={styles.removeButton}
            onClick={handleRemove}
            aria-label={`Remover ${file.name}`}
          >
            Remover
          </button>
        </div>
      ) : null}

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
