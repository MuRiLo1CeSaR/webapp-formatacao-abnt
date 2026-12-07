"use client";

import styles from "./document-preview.module.css";
import sheet from "./sheet.module.css";
import type { AbntDocument, BlockStyle, ContentBlock, Section } from "../lib/contract";

/** 1 pt = 0,168 cqw (210 mm = 100 cqw). Mantém a proporção real da folha. */
const pt = (value: number) => `${(value * 0.168).toFixed(3)}cqw`;
/** 1 cm = 4,762 cqw. */
const cm = (value: number) => `${(value * 4.762).toFixed(3)}cqw`;

export function DocumentPreview({
  document,
  formatting,
  stamped = false,
  label = "Pré-visualização",
}: {
  document: AbntDocument;
  formatting: NonNullable<AbntDocument["formatting"]>;
  stamped?: boolean;
  label?: string;
}) {
  const firstBodyIndex = document.sections.findIndex(
    (section) => section.type !== "cover",
  );
  const folioBySection = new Map<Section, number>();
  let folio = 0;
  for (const section of document.sections) {
    if (section.type !== "cover") {
      folio += 1;
      folioBySection.set(section, folio);
    }
  }

  return (
    <section className={styles.preview} aria-label={label}>
      <header className={styles.header}>
        <h2 className={styles.label}>{label}</h2>
        <p className={styles.note} data-numeric>
          A4 · {formatting.font.family} {formatting.font.size} pt · entrelinha{" "}
          {String(formatting.lineSpacing).replace(".", ",")}
        </p>
      </header>

      <div className={styles.sheets}>
        {document.sections.map((section, index) => (
          <div className={sheet.frame} key={`${section.type}-${index}`}>
            <div
              className={sheet.sheet}
              style={{ fontFamily: formatting.font.family }}
            >
              {stamped && index === firstBodyIndex ? (
                <span className={styles.stamp} aria-hidden="true">
                  Conferido
                </span>
              ) : null}

              {section.type !== "cover" ? (
                <span className={sheet.folio} aria-hidden="true" data-numeric>
                  {folioBySection.get(section) ?? 1}
                </span>
              ) : null}

              {section.type === "cover" ? (
                <Cover document={document} />
              ) : (
                <article className={styles.page}>
                  {section.title ? (
                    <h3 className={styles.sectionTitle}>{section.title}</h3>
                  ) : null}
                  {section.blocks.map((block, blockIndex) => (
                    <BlockRenderer
                      key={blockIndex}
                      block={block}
                      formatting={formatting}
                    />
                  ))}
                </article>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cover({ document }: { document: AbntDocument }) {
  const { metadata } = document;
  const course = [metadata.course, metadata.degree].filter(Boolean).join(" · ");
  return (
    <div className={sheet.cover}>
      <p className={sheet.coverInstitution}>
        {metadata.institution || "Instituição"}
      </p>
      {course ? <p className={sheet.coverCourse}>{course}</p> : null}
      <p className={sheet.coverAuthor}>{metadata.author.name || "Autor"}</p>
      <p className={sheet.coverTitle}>
        {metadata.title || "Título do trabalho"}
        {metadata.subtitle ? (
          <span className={sheet.coverSubtitle}>{metadata.subtitle}</span>
        ) : null}
      </p>
      <p className={sheet.coverPlace}>
        {metadata.city ? `${metadata.city}, ` : ""}
        {metadata.year ?? ""}
      </p>
    </div>
  );
}

function BlockRenderer({
  block,
  formatting,
}: {
  block: ContentBlock;
  formatting: NonNullable<AbntDocument["formatting"]>;
}) {
  const base: React.CSSProperties = {
    fontFamily: formatting.font.family,
    fontSize: pt(formatting.font.size),
    lineHeight: formatting.lineSpacing,
    color: "var(--ink)",
  };

  switch (block.kind) {
    case "heading":
      return (
        <h4
          className={styles.heading}
          style={{
            ...base,
            fontWeight: 600,
            textTransform: block.level === 1 ? "uppercase" : undefined,
            marginTop: block.level === 1 ? cm(1.2) : cm(0.8),
            marginBottom: block.level === 1 ? cm(0.8) : cm(0.5),
          }}
        >
          {block.text}
        </h4>
      );
    case "paragraph":
      return (
        <p className={styles.paragraph} style={{ ...base, ...blockStyle(block.style) }}>
          {block.text}
        </p>
      );
    case "citation": {
      const authorYear = `(${block.citation.author}, ${block.citation.year}${
        block.citation.pages ? `, p. ${block.citation.pages}` : ""
      })`;
      return (
        <blockquote
          className={styles.citation}
          style={{ ...base, fontSize: pt(10), lineHeight: 1, ...blockStyle(block.style) }}
        >
          <p>{block.text}</p>
          <cite className={styles.citationAuthor}>{authorYear}</cite>
        </blockquote>
      );
    }
    case "footnote":
      return (
        <p
          className={styles.footnote}
          style={{ ...base, fontSize: pt(10), ...blockStyle(block.style) }}
        >
          {block.footnote.text}
        </p>
      );
    case "list":
      return (
        <div className={styles.listWrapper}>
          {block.ordered ? (
            <ol start={block.start} className={styles.list} style={base}>
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          ) : (
            <ul className={styles.list} style={base}>
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      );
    case "table":
      return (
        <figure className={styles.tableWrapper}>
          <figcaption className={styles.caption}>{block.caption}</figcaption>
          <table
            className={styles.table}
            style={{ ...base, fontSize: pt(block.style?.fontSize ?? 10) }}
          >
            <thead>
              <tr>
                {block.columns.map((col, i) => (
                  <th key={i}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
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
          {block.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={styles.figureImage}
              src={block.src}
              alt={block.alt ?? ""}
              loading="lazy"
              decoding="async"
              style={block.width ? { width: cm(block.width) } : undefined}
            />
          ) : null}
          <figcaption className={styles.caption}>{block.caption}</figcaption>
        </figure>
      );
    case "equation":
      return (
        <p className={styles.equation} style={base}>
          {block.content}
          {block.label ? (
            <span className={styles.equationLabel}> ({block.label})</span>
          ) : null}
        </p>
      );
    case "pageBreak":
      return <hr className={styles.pageBreak} aria-hidden="true" />;
    default:
      return null;
  }
}

function blockStyle(style: BlockStyle | undefined): React.CSSProperties {
  if (!style) return {};
  const result: React.CSSProperties = {};
  if (style.textAlignment) {
    result.textAlign = (
      style.textAlignment === "justified" ? "justify" : style.textAlignment
    ) as React.CSSProperties["textAlign"];
  }
  if (typeof style.lineSpacing === "number") result.lineHeight = style.lineSpacing;
  if (typeof style.firstLineIndent === "number") {
    result.textIndent = cm(style.firstLineIndent);
  }
  if (style.color) result.color = style.color;
  return result;
}

export default DocumentPreview;
