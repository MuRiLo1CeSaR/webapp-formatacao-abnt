// shared/schema/contract.ts espelhado localmente para evitar importar
// arquivos fora da raiz do projeto Next.js (build standalone).
// Fonte da verdade: shared/schema/contract.schema.json / contract.ts

export type WorkType =
  | "monografia"
  | "dissertacao"
  | "tese"
  | "artigo"
  | "relatorio"
  | "outro";

export type PageSize = "A4" | "Letter" | "Legal" | "A3";
export type Orientation = "portrait" | "landscape";
export type TextAlignment = "justified" | "left" | "center" | "right";
export type SectionType =
  | "cover"
  | "abstract"
  | "resumo"
  | "keywords"
  | "tableOfContents"
  | "listOfFigures"
  | "listOfTables"
  | "body"
  | "references"
  | "annexes"
  | "appendices";
export type BlockKind =
  | "paragraph"
  | "heading"
  | "citation"
  | "footnote"
  | "table"
  | "figure"
  | "equation"
  | "pageBreak"
  | "list";

export interface AuthorMetadata {
  name: string;
  email?: string;
  registration?: string; // matrícula
  course?: string;
}

export interface DocumentMetadata {
  title: string;
  subtitle?: string;
  author: AuthorMetadata;
  institution: string;
  course: string;
  degree?: string; // graduação / especialização / mestrado / doutorado
  workType: WorkType;
  city?: string;
  year?: number; // 1900 - 2100
}

export interface Margins {
  top: number;      // cm (ABNT: 3)
  bottom: number;   // cm (ABNT: 2)
  left: number;     // cm (ABNT: 3)
  right: number;    // cm (ABNT: 2)
  binding?: number; // cm - margem de encadernação
}

export interface Font {
  family: "Arial" | "Times New Roman" | "Calibri" | "Verdana"; // ABNT: Arial ou Times New Roman
  size: number; // pt (ABNT: 12)
}

export interface ABNTFormatting {
  pageSize: PageSize;
  orientation: Orientation;
  margins: Margins;
  font: Font;
  lineSpacing: number; // 1 - 3 (ABNT: 1,5)
  textAlignment: TextAlignment;
  paragraphIndent: number; // cm (ABNT: 1,5)
  spaceBeforeParagraph: number; // pt
  spaceAfterParagraph: number; // pt
}

export interface BlockStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  fontSize?: number;
  fontFamily?: string;
  textAlignment?: TextAlignment;
  lineSpacing?: number;
  firstLineIndent?: number; // cm
  spaceBefore?: number; // pt
  spaceAfter?: number; // pt
  color?: string; // #RRGGBB
  backgroundColor?: string; // #RRGGBB
}

export interface CitationData {
  author: string;
  year: number;
  pages?: string; // ex: "23" ou "45-47"
  type?: "short" | "block"; // short <= 3 linhas; block > 3 linhas
}

export interface FootnoteData {
  text: string;
}

export interface TableStyle {
  fontSize?: number; // default 10
  textAlignment?: TextAlignment;
  borders?: boolean;
  headerBackground?: string; // #RRGGBB
  headerBold?: boolean; // default true
}

export interface TableBlockBase {
  caption: string; // legenda ACIMA da tabela (ABNT)
  columns: string[];
  rows: string[][];
  style?: TableStyle;
}

export interface FigureBlockBase {
  caption: string; // legenda ABAIXO da figura (ABNT)
  src?: string; // URL ou base64
  alt?: string;
  width?: number; // cm
  height?: number; // cm
  alignment?: "left" | "center" | "right";
}

export interface EquationBlockBase {
  content: string; // LaTeX ou MathML
  label?: string; // ex: "eq:1"
  caption?: string;
  alignment?: "left" | "center" | "right";
  numbered?: boolean;
}

export interface ListBlockBase {
  items: string[];
  ordered?: boolean;
  start?: number;
}

export interface PageBreakBlockBase {}

export interface ParagraphBlockBase {
  text: string;
  style?: BlockStyle;
}

export interface HeadingBlockBase {
  text: string;
  level: number; // 1 - 3
  style?: BlockStyle;
}

export interface CitationBlockBase {
  text: string;
  citation: CitationData;
  style?: BlockStyle;
}

export interface FootnoteBlockBase {
  footnote: FootnoteData;
  style?: BlockStyle;
}

export interface ParagraphBlock extends ParagraphBlockBase {
  kind: "paragraph";
}
export interface HeadingBlock extends HeadingBlockBase {
  kind: "heading";
}
export interface CitationBlock extends CitationBlockBase {
  kind: "citation";
}
export interface FootnoteBlock extends FootnoteBlockBase {
  kind: "footnote";
}
export interface TableBlock extends TableBlockBase {
  kind: "table";
}
export interface FigureBlock extends FigureBlockBase {
  kind: "figure";
}
export interface EquationBlock extends EquationBlockBase {
  kind: "equation";
}
export interface PageBreakBlock extends PageBreakBlockBase {
  kind: "pageBreak";
}
export interface ListBlock extends ListBlockBase {
  kind: "list";
}

export type ContentBlock =
  | ParagraphBlock
  | HeadingBlock
  | CitationBlock
  | FootnoteBlock
  | TableBlock
  | FigureBlock
  | EquationBlock
  | PageBreakBlock
  | ListBlock;

export interface Section {
  type: SectionType;
  title?: string; // sobrescreve título padrão ABNT
  startOnNewPage?: boolean;
  blocks: ContentBlock[];
}

export interface GenerateOptions {
  generateCoverPage?: boolean;
  generateTableOfContents?: boolean;
  includePageNumbers?: boolean;
  outputFileName?: string;
  privacyMode?: boolean; // client-side apenas
}

export interface AbntDocument {
  metadata: DocumentMetadata;
  formatting: ABNTFormatting;
  sections: Section[];
}

// ==================== Contrato front → back ====================

export interface FormatRequest {
  schemaVersion: string; // "1.0.0"
  generatedAt?: string; // ISO 8601
  document: AbntDocument;
  options?: GenerateOptions;
}

// ==================== Contrato back → front ====================

export type JobStatus = "queued" | "processing" | "done" | "error";

export interface FormatResponse {
  jobId: string;
  status: JobStatus;
  documentName: string | null;
  downloadUrl: string | null;
  docxBase64: string | null;
  pageCount: number | null;
  wordCount: number | null;
  warnings: string[] | null;
  error: string | null;
  generatedAt: string | null;
}

// ==================== Linter (resposta do backend /lint) ====================

export interface LintViolation {
  rule: string;
  severity: "error" | "warning" | "info";
  message: string;
  location?: string;
}

export interface LintResponse {
  valid: boolean;
  violationCount: number;
  errorCount: number;
  warningCount: number;
  violations: LintViolation[];
  errors: LintViolation[];
  warnings: LintViolation[];
}

export interface LinterItem {
  id: string;
  severity: "error" | "warn" | "info";
  message: string;
  rule?: string;
}

// Padrões ABNT aplicados pelo linter do backend (NBR 14724 / NBR 10520).
export const ABNT_DEFAULTS: ABNTFormatting = {
  pageSize: "A4",
  orientation: "portrait",
  margins: { top: 3, bottom: 2, left: 3, right: 2, binding: 0 },
  font: { family: "Arial", size: 12 },
  lineSpacing: 1.5,
  textAlignment: "justified",
  paragraphIndent: 1.5,
  spaceBeforeParagraph: 0,
  spaceAfterParagraph: 0,
};

export function defaultMetadata(fileName: string): DocumentMetadata {
  const title = fileName.replace(/\.(docx|DOCX)$/, "").replace(/[_-]/g, " ") || "Documento";
  return {
    title,
    subtitle: undefined,
    author: { name: "", course: undefined },
    institution: "",
    course: "",
    degree: undefined,
    workType: "outro",
    city: undefined,
    year: undefined,
  };
}

export function emptyDocument(fileName: string): AbntDocument {
  return {
    metadata: defaultMetadata(fileName),
    formatting: { ...ABNT_DEFAULTS },
    sections: [
      { type: "cover", startOnNewPage: true, blocks: [] },
      { type: "body", title: defaultMetadata(fileName).title, startOnNewPage: true, blocks: [] },
    ],
  };
}
