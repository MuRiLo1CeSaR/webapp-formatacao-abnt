// shared/schema/contract.ts
// Interfaces TypeScript espelhando o JSON Schema de contrato (shared/schema/contract.schema.json)
// Usado tanto pelo frontend (Next.js) quanto pelo backend (FastAPI/Python) para validação e tipagem.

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
export type CitationType = "short" | "block";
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
  type?: CitationType; // short <= 3 linhas; block > 3 linhas
}

export interface FootnoteData {
  text: string;
}

export interface TableStyle {
  fontSize?: number; // default 10
  textAlignment?: TextAlignment;
  borders?: boolean;
  headerBackground?: string; // #RRGGBB
  headerBold?: boolean;
}

export interface TableBlock {
  caption: string; // legenda ACIMA da tabela (ABNT)
  columns: string[];
  rows: string[][];
  style?: TableStyle;
}

export interface FigureBlock {
  caption: string; // legenda ABAIXO da figura (ABNT)
  src?: string; // URL ou base64
  alt?: string;
  width?: number; // cm
  height?: number; // cm
  alignment?: "left" | "center" | "right";
}

export interface EquationBlock {
  content: string; // LaTeX ou MathML
  label?: string; // ex: "eq:1"
  caption?: string;
  alignment?: "left" | "center" | "right";
  numbered?: boolean;
}

export interface ListBlock {
  items: string[];
  ordered?: boolean;
  start?: number;
}

export interface PageBreakBlock {}

export interface ParagraphBlock {
  text: string;
  style?: BlockStyle;
}

export interface HeadingBlock {
  text: string;
  level: number; // 1 - 3
  style?: BlockStyle;
}

export interface CitationBlock {
  text: string;
  citation: CitationData;
  style?: BlockStyle;
}

export interface FootnoteBlock {
  footnote: FootnoteData;
  style?: BlockStyle;
}

export type ContentBlock =
  | { kind: "paragraph" } & ParagraphBlock
  | { kind: "heading" } & HeadingBlock
  | { kind: "citation" } & CitationBlock
  | { kind: "footnote" } & FootnoteBlock
  | { kind: "table" } & TableBlock
  | { kind: "figure" } & FigureBlock
  | { kind: "equation" } & EquationBlock
  | { kind: "pageBreak" } & PageBreakBlock
  | { kind: "list" } & ListBlock;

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
  documentName: string;
  downloadUrl?: string; // presente quando status === "done"
  docxBase64?: string; // presente quando privacyMode === false e backend devolve o binário embutido
  pageCount?: number;
  wordCount?: number;
  warnings?: string[];
  error?: string;
  generatedAt?: string; // ISO 8601
}
