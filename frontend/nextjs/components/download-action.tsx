"use client";

import { EditorialButton } from "../components/editorial-button";
import styles from "./download-action.module.css";

export interface DownloadActionProps {
  fileName: string | null;
  base64: string | null;
  downloadUrl: string | null;
  onDownload?: () => void;
  disabled?: boolean;
}

export function DownloadAction({
  fileName,
  base64,
  downloadUrl,
  onDownload,
  disabled = false,
}: DownloadActionProps) {
  const handleDownload = () => {
    onDownload?.();

    if (base64) {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName ?? "documento_abnt.docx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    if (downloadUrl) {
      window.location.href = downloadUrl;
    }
  };

  const ready = !disabled && Boolean(base64 || downloadUrl);

  return (
    <div className={styles.row}>
      <EditorialButton
        variant="primary"
        size="lg"
        fullWidth
        onClick={handleDownload}
        disabled={!ready}
      >
        {ready ? "Baixar .docx formatado" : "Gere o documento primeiro"}
      </EditorialButton>
      {fileName ? (
        <p className={styles.fileName}>
          <span className={styles.fileLabel}>Arquivo de saída</span>
          {fileName}
        </p>
      ) : null}
    </div>
  );
}

export default DownloadAction;
