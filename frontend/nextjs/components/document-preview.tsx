"use client";

import styles from "./document-preview.module.css";
import type { AbntDocument, BlockStyle, ContentBlock, Section } from "../lib/contract";

export function DocumentPreview({
  document,
  formatting,
}: {
  document: AbntDocument;
  formatting: NonNullable<AbntDocument["formatting"]>;
}) {
  return (
    <section className={styles.preview}>
      <header className={styles.header}>
        <span className={styles.label}>Pré-visualização editorial</span>
        <span className={styles.note}>
          A4 · {formatting.lineSpacing} entrelinha · {formatting.textAlignment}
        </span>
      </header>

      <div className={styles.sheets}>
        {document.sections.map((section: Section, sectionIndex: number) => (
          <section key={sectionIndex} className={styles.section}>
            <div className={styles.sheet} style={sheetStyle(formatting)}>
              {section.title && (
                <h2 className={styles.sectionTitle}>{section.title}</h2>
              )}
              <div className={styles.body}>
                {section.blocks.map((block: ContentBlock, blockIndex: number) => (
                  <BlockRenderer
                    key={blockIndex}
                    block={block}
                    formatting={formatting}
                  />
                ))}
              </div>
              {section.type === "cover" && (
                <div className={styles.coverFooter}>
                  {document.metadata.institution}<br />
                  {document.metadata.course}<br />
                  {document.metadata.city}, {document.metadata.year}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function sheetStyle(formatting: NonNullable<AbntDocument["formatting"]>) {
  return {
    marginLeft: `${formatting.margins.left}cm`,
    marginRight: `${formatting.margins.right}cm`,
    marginTop: `${formatting.margins.top}cm`,
    marginBottom: `${formatting.margins.bottom}cm`,
  } as React.CSSProperties;
}

function BlockRenderer({ block, formatting }: { block: ContentBlock; formatting: NonNullable<AbntDocument["formatting"]> }) {
  const base = {
    fontFamily: formatting.font.family,
    fontSize: `${formatting.font.size}pt`,
    lineHeight: formatting.lineSpacing,
    color: "var(--color-ink)",
  } as React.CSSProperties;

  switch (block.kind) {
    case "heading":
      return (
        <h3
          className={styles.heading}
          style={{
            ...base,
            fontFamily: "var(--font-serif)",
            fontWeight: 600,
            textTransform: block.level === 1 ? "uppercase" : undefined,
            marginBottom: block.level === 1 ? "var(--space-6)" : "var(--space-4)",
          }}
        >
          {block.text}
        </h3>
      );
    case "paragraph":
      return (
        <p className={styles.paragraph} style={{ ...base, ...blockStyle(block.style) }}>
          {block.text}
        </p>
      );
    case "citation": {
      const authorYear = `(${block.citation.author}, ${block.citation.year}${block.citation.pages ? `, p. ${block.citation.pages}` : ""})`;
      return (
        <blockquote className={styles.citation} style={{ ...base, ...blockStyle(block.style) }}>
          <p>{block.text}</p>
          <span className={styles.citationAuthor}>{authorYear}</span>
        </blockquote>
      );
    }
    case "footnote":
      return (
        <p className={styles.footnote} style={{ ...base, fontSize: "9pt", ...blockStyle(block.style) }}>
          {block.footnote.text}
        </p>
      );
    case "list":
      return (
        <div className={styles.listWrapper}>
          {block.ordered ? (
            <ol start={block.start} className={styles.list} style={{ ...base }}>
              {block.items.map((item, i) => (
                <li key={i} style={{ lineHeight: formatting.lineSpacing }}>
                  {item}
                </li>
              ))}
            </ol>
          ) : (
            <ul className={styles.list} style={{ ...base }}>
              {block.items.map((item, i) => (
                <li key={i} style={{ lineHeight: formatting.lineSpacing }}>
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    case "table":
      return (
        <figure className={styles.tableWrapper}>
          <caption className={styles.tableCaption}>{block.caption}</caption>
          <table className={styles.table} style={{ ...base, fontSize: `${(block.style?.fontSize ?? 10)}pt` }}>
            <thead>
              <tr>
                {block.columns.map((col, i) => (
                  <th key={i} colSpan={1} style={tableCellStyle(true)}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} style={tableCellStyle(false)}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      );
    case "figure":
      return (
        <figure className={styles.figureWrapper}>
          {block.src && (
            <img
              className={styles.figureImage}
              src={block.src}
              alt={block.alt ?? ""}
              style={block.width ? { width: `${block.width}cm` } : undefined}
            />
          )}
          <figcaption className={styles.figureCaption}>{block.caption}</figcaption>
        </figure>
      );
    case "equation":
      return (
        <div className={styles.equation} style={{ ...base, textAlign: "center" }}>
          {block.content}
          {block.label && <span className={styles.equationLabel}> ({block.label})</span>}
        </div>
      );
    case "pageBreak":
      return <div className={styles.pageBreak} aria-hidden="true" />;
    default:
      return null;
  }
}

function blockStyle(style: BlockStyle | undefined): React.CSSProperties {
  const s = style;
  if (!s) return {};
  const styleObj: React.CSSProperties = {};
  if (s.textAlignment) styleObj.textAlign = s.textAlignment as React.CSSProperties["textAlign"];
  if (typeof s.lineSpacing === "number") styleObj.lineHeight = s.lineSpacing;
  if (typeof s.firstLineIndent === "number") {
    styleObj.textIndent = `${s.firstLineIndent}cm`;
    styleObj.marginLeft = `${s.firstLineIndent}cm`;
  }
  if (s.color) styleObj.color = s.color;
  return styleObj;
}

function tableCellStyle(header: boolean): React.CSSProperties {
  return {
    border: "0.5pt solid var(--color-line)",
    padding: "0.2rem 0.4rem",
    fontWeight: header ? 600 : 400,
    backgroundColor: header ? "var(--color-bg-deep)" : undefined,
  } as React.CSSProperties;
}

export default DocumentPreview;
