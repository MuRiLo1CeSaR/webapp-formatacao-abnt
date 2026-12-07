// Conversor client-side: .docx -> HTML (Mammoth.js, 100% no navegador)
// e HTML -> JSON do contrato ABNT (FormatRequest).
//
// O arquivo .docx original NUNCA é enviado ao servidor: somente o JSON
// estrutural trafega para /lint e /format.

import mammoth from "mammoth";

import type {
  AbntDocument,
  BlockStyle,
  ContentBlock,
  FormatRequest,
  Section,
} from "./contract";

export interface MammothExtract {
  html: string;
  messages: string[];
}

const ABNT_BLOCK_STYLE: BlockStyle = {
  textAlignment: "justified",
  lineSpacing: 1.5,
  firstLineIndent: 1.5,
};

const ABNT_TABLE_STYLE = {
  fontSize: 10,
  textAlignment: "left" as const,
  borders: true,
  headerBold: true,
};

// ---------------------------------------------------------------------------
// Etapa 1: extração client-side do .docx via Mammoth.js
// ---------------------------------------------------------------------------

export async function extractDocxHtml(file: File): Promise<MammothExtract> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  return {
    html: result.value,
    messages: (result.messages ?? []).map((m) => String(m.message ?? m)),
  };
}

// ---------------------------------------------------------------------------
// Etapa 2: conversão do HTML extraído para o contrato de documento ABNT
// ---------------------------------------------------------------------------

function blockId(kind: string): string {
  return `${kind}-${crypto.randomUUID?.() ?? String(Date.now())}`;
}

function styleFromElement(el: Element): BlockStyle {
  const style: BlockStyle = { ...ABNT_BLOCK_STYLE };
  const align = el.getAttribute("align") || (el as HTMLElement).style.textAlign;
  if (align) {
    const key = align.toLowerCase().trim();
    if (key === "left" || key === "center" || key === "right" || key === "justify") {
      style.textAlignment = key === "justify" ? "justified" : key;
    }
  }
  const elStyle = (el as HTMLElement).style;
  if (/(^|\s)bold(\s|$)/.test(elStyle.fontWeight) || elStyle.fontWeight >= "600") {
    style.bold = true;
  }
  if (elStyle.fontStyle === "italic") style.italic = true;
  return style;
}

function textOf(el: Element): string {
  return (el.textContent ?? "").trim();
}

function listItems(el: Element): string[] {
  return Array.from(el.querySelectorAll(":scope > li"))
    .map((li) => textOf(li))
    .filter(Boolean);
}

function tableToBlock(table: HTMLTableElement): ContentBlock {
  const rows = Array.from(table.rows);
  if (rows.length === 0) {
    return { kind: "table", caption: "", columns: [], rows: [] };
  }

  const firstRow = rows[0];
  const hasHeader = Array.from(firstRow.cells).some(
    (cell) => cell.tagName.toLowerCase() === "th",
  );
  const captionEl = table.querySelector("caption");
  const columns = Array.from(firstRow.cells).map((cell) => textOf(cell));
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return {
    kind: "table",
    caption: textOf(captionEl ?? { textContent: "" } as Element),
    columns,
    rows: dataRows.map((row) =>
      Array.from(row.cells).map((cell) => textOf(cell)),
    ),
    style: ABNT_TABLE_STYLE,
  };
}

function nodeToBlocks(node: Node): ContentBlock[] {
  const blocks: ContentBlock[] = [];

  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType !== Node.ELEMENT_NODE) continue;
    const el = child as Element;
    const tag = el.tagName.toLowerCase();
    const text = textOf(el);
    if (!text && tag !== "hr" && tag !== "table") continue;

    switch (tag) {
      case "h1":
        blocks.push({ kind: "heading", text, level: 1, style: styleFromElement(el) });
        break;
      case "h2":
        blocks.push({ kind: "heading", text, level: 2, style: styleFromElement(el) });
        break;
      case "h3":
        blocks.push({ kind: "heading", text, level: 3, style: styleFromElement(el) });
        break;
      case "p":
        blocks.push({ kind: "paragraph", text, style: styleFromElement(el) });
        break;
      case "blockquote":
        blocks.push({ kind: "paragraph", text, style: { ...styleFromElement(el), italic: true } });
        break;
      case "hr":
        blocks.push({ kind: "pageBreak" });
        break;
      case "ul":
        blocks.push({ kind: "list", items: listItems(el), ordered: false });
        break;
      case "ol": {
        const startAttr = el.getAttribute("start");
        blocks.push({
          kind: "list",
          items: listItems(el),
          ordered: true,
          start: startAttr ? parseInt(startAttr, 10) || 1 : 1,
        });
        break;
      }
      case "table":
        blocks.push(tableToBlock(el as HTMLTableElement));
        break;
      case "div":
      case "section":
      case "article":
      case "body":
        blocks.push(...nodeToBlocks(el));
        break;
      default:
        // Elementos inline (span, strong, em, a...) não geram bloco próprio;
        // seu texto já é capturado quando estão dentro de um bloco pai.
        break;
    }
  }

  return blocks;
}

function sectionFromBlocks(title: string, blocks: ContentBlock[]): Section {
  return {
    type: "body",
    title: title || undefined,
    startOnNewPage: true,
    blocks,
  };
}

/**
 * Converte o HTML produzido pelo Mammoth.js num rascunho de FormatRequest.
 * Os metadados obrigatórios (título, autor, instituição, curso, tipo de
 * trabalho) precisam ser completados pelo usuário no formulário de revisão:
 * o HTML de um .docx não traz esses dados de forma confiável.
 */
export function htmlToFormatRequest(
  html: string,
  fileName: string,
): FormatRequest {
  const dom = new DOMParser().parseFromString(html, "text/html");
  const blocks = nodeToBlocks(dom.body);

  const firstHeading = blocks.find((b) => b.kind === "heading");
  const titleFromDoc = firstHeading?.text || "";

  // O título da seção já é impresso pelo gerador; repetir o mesmo heading
  // como primeiro bloco duplicaria a linha na folha.
  const bodyBlocks =
    firstHeading && firstHeading.text === titleFromDoc
      ? blocks.filter((block) => block !== firstHeading)
      : blocks;

  const document: AbntDocument = {
    metadata: {
      title: titleFromDoc || fileName.replace(/\.(docx|DOCX)$/, "").replace(/[_-]/g, " "),
      author: { name: "" },
      institution: "",
      course: "",
      workType: "outro",
    },
    formatting: {
      pageSize: "A4",
      orientation: "portrait",
      margins: { top: 3, bottom: 2, left: 3, right: 2, binding: 0 },
      font: { family: "Arial", size: 12 },
      lineSpacing: 1.5,
      textAlignment: "justified",
      paragraphIndent: 1.5,
      spaceBeforeParagraph: 0,
      spaceAfterParagraph: 0,
    },
    sections:
      bodyBlocks.length > 0
        ? [
            { type: "cover", startOnNewPage: true, blocks: [] },
            sectionFromBlocks(titleFromDoc, bodyBlocks),
          ]
        : [{ type: "cover", startOnNewPage: true, blocks: [] }],
  };

  return {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    document,
    options: {
      generateCoverPage: true,
      generateTableOfContents: false,
      includePageNumbers: true,
      outputFileName: fileName.replace(/\.(docx|DOCX)$/, "") + "_formatado.docx",
      privacyMode: false, // o backend devolve o .docx em base64 para download client-side
    },
  };
}
