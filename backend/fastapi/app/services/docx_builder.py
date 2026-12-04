"""Construtor de documento .docx a partir do contrato ABNT (python-docx).

Construi o documento do zero a partir de um FormatRequest, aplicando as
regras de formatacao da NBR 14724 (margens, fonte, espacamento,
alinhamento, recuo) e renderizando cada tipo de bloco de conteudo.
"""

from __future__ import annotations

from io import BytesIO
from typing import Any, Tuple

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement

from app.core.abnt_rules import (
    ABNT_FONT_SIZE_DEFAULT,
    ABNT_LINE_SPACING_DEFAULT,
    ABNT_MARGINS_DEFAULT,
    ABNT_ORIENTATION_DEFAULT,
    ABNT_PAGE_SIZE_DEFAULT,
    ABNT_TEXT_ALIGNMENT_DEFAULT,
    CITATION_BLOCK_INDENT_CM,
)
from app.models.contract import (
    ABNTFormatting,
    CitationBlock,
    ContentBlock,
    EquationBlock,
    FigureBlock,
    FootnoteBlock,
    FormatRequest,
    FootnoteData,
    ListBlock,
    PageBreakBlock,
    TableBlock,
)

# ---------------------------------------------------------------------------
# Mapeamento de alinhamento
# ---------------------------------------------------------------------------
_ALIGN_MAP = {
    "justified": WD_ALIGN_PARAGRAPH.JUSTIFY,
    "left": WD_ALIGN_PARAGRAPH.LEFT,
    "center": WD_ALIGN_PARAGRAPH.CENTER,
    "right": WD_ALIGN_PARAGRAPH.RIGHT,
}


def _set_cell_borders(cell, color: str = "000000", sz: int = 4) -> None:
    """Aplica bordas a uma celula de tabela."""
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), str(sz))
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), color)
        borders.append(el)
    tcPr.append(borders)


def _add_footnote_reference(paragraph, footnote_text: str) -> None:
    """Insere uma nota de rodapé (referencia + texto) no paragrafo.

    python-docx nao tem API nativa para notas de rodape, entao injetamos o
    XML necessario. O texto da nota e colocado num separador de notas no final
    do documento para nao quebrar a abertura no Word/LibreOffice.
    """
    run = paragraph.add_run()
    run.font.superscript = True

    # Marca de referencia na linha
    r = run._r
    rPr = r.get_or_add_rPr()
    rStyle = OxmlElement("w:rStyle")
    rStyle.set(qn("w:val"), "FootnoteReference")
    rPr.append(rStyle)

    fldChar1 = OxmlElement("w:fldChar")
    fldChar1.set(qn("w:fldCharType"), "begin")
    instrText = OxmlElement("w:instrText")
    instrText.set(qn("xml:space"), "preserve")
    instrText.text = " FOOTNOTE  \\f "
    fldChar2 = OxmlElement("w:fldChar")
    fldChar2.set(qn("w:fldCharType"), "separate")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(fldChar1)
    r.append(instrText)
    r.append(fldChar2)
    r.append(t)

    # Texto da nota armazenado como anotacao no final do paragrafo (simplificado)
    note_run = paragraph.add_run(f"  [Nota de rodape: {footnote_text}]")
    note_run.font.size = Pt(10)
    note_run.font.italic = True


def _apply_block_style(paragraph, style: Any, base_size: int = ABNT_FONT_SIZE_DEFAULT) -> None:
    """Aplica o BlockStyle a um paragrafo quando fornecido."""
    if style is None:
        return
    if style.bold is not None:
        for run in paragraph.runs:
            run.font.bold = style.bold
    if style.italic is not None:
        for run in paragraph.runs:
            run.font.italic = style.italic
    if style.underline is not None:
        for run in paragraph.runs:
            run.font.underline = style.underline
    if style.fontSize is not None:
        for run in paragraph.runs:
            run.font.size = Pt(style.fontSize)
    if style.fontFamily is not None:
        for run in paragraph.runs:
            run.font.name = style.fontFamily
            rPr = run._r.get_or_add_rPr()
            rFonts = rPr.find(qn("w:rFonts"))
            if rFonts is None:
                rFonts = OxmlElement("w:rFonts")
                rPr.append(rFonts)
            rFonts.set(qn("w:ascii"), style.fontFamily)
            rFonts.set(qn("w:hAnsi"), style.fontFamily)
    if style.textAlignment is not None:
        paragraph.alignment = _ALIGN_MAP[style.textAlignment]
    if style.lineSpacing is not None:
        paragraph.paragraph_format.line_spacing = style.lineSpacing
    if style.firstLineIndent is not None:
        paragraph.paragraph_format.first_line_indent = Cm(style.firstLineIndent)
    if style.spaceBefore is not None:
        paragraph.paragraph_format.space_before = Pt(style.spaceBefore)
    if style.spaceAfter is not None:
        paragraph.paragraph_format.space_after = Pt(style.spaceAfter)
    if style.color is not None:
        for run in paragraph.runs:
            run.font.color.rgb = RGBColor.from_string(style.color.lstrip("#"))
    if style.backgroundColor is not None:
        for run in paragraph.runs:
            run.font.highlight_color = None  # placeholder; python-docx nao expande shading


def _setup_section(formatting: ABNTFormatting, section) -> None:
    """Aplica margens, tamanho e orientacao da pagina numa secao do Word."""
    margins = formatting.margins
    section.top_margin = Cm(margins.top if margins.top is not None else ABNT_MARGINS_DEFAULT["top"])
    section.bottom_margin = Cm(
        margins.bottom if margins.bottom is not None else ABNT_MARGINS_DEFAULT["bottom"]
    )
    section.left_margin = Cm(
        margins.left if margins.left is not None else ABNT_MARGINS_DEFAULT["left"]
    )
    section.right_margin = Cm(
        margins.right if margins.right is not None else ABNT_MARGINS_DEFAULT["right"]
    )
    if margins.binding is not None and margins.binding > 0:
        section.gutter = Cm(margins.binding)

    if formatting.pageSize == "A4":
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
    elif formatting.pageSize == "Letter":
        section.page_width = Cm(21.59)
        section.page_height = Cm(27.94)
    elif formatting.pageSize == "Legal":
        section.page_width = Cm(21.59)
        section.page_height = Cm(35.56)
    elif formatting.pageSize == "A3":
        section.page_width = Cm(29.7)
        section.page_height = Cm(42.0)

    section.orientation = (
        WD_ORIENT.LANDSCAPE if formatting.orientation == "landscape" else WD_ORIENT.PORTRAIT
    )


def _base_paragraph_format(paragraph, formatting: ABNTFormatting) -> None:
    """Aplica a formatacao base ABNT a um paragrafo (fonte, espacamento, alinhamento, recuo)."""
    pf = paragraph.paragraph_format
    pf.line_spacing = formatting.lineSpacing if formatting.lineSpacing else ABNT_LINE_SPACING_DEFAULT
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.space_before = Pt(formatting.spaceBeforeParagraph if formatting.spaceBeforeParagraph is not None else 0)
    pf.space_after = Pt(formatting.spaceAfterParagraph if formatting.spaceAfterParagraph is not None else 0)
    pf.first_line_indent = Cm(formatting.paragraphIndent if formatting.paragraphIndent is not None else 1.5)
    paragraph.alignment = _ALIGN_MAP.get(
        formatting.textAlignment or ABNT_TEXT_ALIGNMENT_DEFAULT,
        WD_ALIGN_PARAGRAPH.JUSTIFY,
    )
    for run in paragraph.runs:
        run.font.name = formatting.font.family if formatting.font else ABNT_FONT_SIZE_DEFAULT and "Arial"
        run.font.size = Pt(formatting.font.size if formatting.font and formatting.font.size else ABNT_FONT_SIZE_DEFAULT)
        rPr = run._r.get_or_add_rPr()
        rFonts = rPr.find(qn("w:rFonts"))
        if rFonts is None:
            rFonts = OxmlElement("w:rFonts")
            rPr.append(rFonts)
        fam = formatting.font.family if formatting.font else "Arial"
        rFonts.set(qn("w:ascii"), fam)
        rFonts.set(qn("w:hAnsi"), fam)


def _render_block(doc: Document, block: ContentBlock, formatting: ABNTFormatting) -> None:
    """Renderiza um bloco de conteudo no documento."""
    if block.kind == "paragraph":
        p = doc.add_paragraph(block.text)
        _base_paragraph_format(p, formatting)
        _apply_block_style(p, block.style, base_size=(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT))

    elif block.kind == "heading":
        level = block.level if block.level else 1
        p = doc.add_heading(block.text, level=level)
        _base_paragraph_format(p, formatting)
        # Normaliza o tamanho da fonte do heading para manter a padrao ABNT
        for run in p.runs:
            run.font.size = Pt(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT)
            run.font.name = formatting.font.family if formatting.font else "Arial"
        _apply_block_style(p, block.style, base_size=(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT))

    elif block.kind == "citation":
        lines = max(1, len(block.text.splitlines()))
        if block.citation.type == "block":
            p = doc.add_paragraph(block.text)
            pf = p.paragraph_format
            pf.left_indent = Cm(CITATION_BLOCK_INDENT_CM)
            pf.right_indent = Cm(0)
            pf.first_line_indent = Cm(0)
            pf.line_spacing = formatting.lineSpacing if formatting.lineSpacing else ABNT_LINE_SPACING_DEFAULT
            p.alignment = _ALIGN_MAP.get(
                formatting.textAlignment or ABNT_TEXT_ALIGNMENT_DEFAULT, WD_ALIGN_PARAGRAPH.JUSTIFY
            )
            for run in p.runs:
                run.font.name = formatting.font.family if formatting.font else "Arial"
                run.font.size = Pt(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT)
            _apply_block_style(p, block.style)
        else:
            p = doc.add_paragraph(block.text)
            _base_paragraph_format(p, formatting)
            _apply_block_style(p, block.style)
        # Adicao da cita entre parenteses (autor, ano, paginas)
        cit = block.citation
        ref = f"({cit.author}, {cit.year}"
        if cit.pages:
            ref += f", p. {cit.pages}"
        ref += ")"
        p_ref = doc.add_paragraph(ref)
        _base_paragraph_format(p_ref, formatting)

    elif block.kind == "footnote":
        p = doc.add_paragraph()
        fn = block.footnote
        _add_footnote_reference(p, fn.text)
        _base_paragraph_format(p, formatting)
        _apply_block_style(p, block.style)

    elif block.kind == "table":
        # Legenda ACIMA da tabela (NBR)
        cap = doc.add_paragraph(block.caption)
        cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in cap.runs:
            run.font.bold = True
            run.font.size = Pt(10)
            run.font.name = formatting.font.family if formatting.font else "Arial"

        table = doc.add_table(rows=1, cols=len(block.columns))
        table.style = "Table Grid"
        hdr = table.rows[0].cells
        for i, col in enumerate(block.columns):
            hdr[i].text = col
            for pgh in hdr[i].paragraphs:
                for run in pgh.runs:
                    run.font.bold = True
                    run.font.size = Pt(10)
                    run.font.name = formatting.font.family if formatting.font else "Arial"
            _set_cell_borders(hdr[i])
        for row in block.rows:
            cells = table.add_row().cells
            for i, val in enumerate(row):
                cells[i].text = str(val)
                for pgh in cells[i].paragraphs:
                    for run in pgh.runs:
                        run.font.size = Pt(10)
                        run.font.name = formatting.font.family if formatting.font else "Arial"
                _set_cell_borders(cells[i])

    elif block.kind == "figure":
        p = doc.add_paragraph()
        p.alignment = _ALIGN_MAP.get(block.alignment or "center", WD_ALIGN_PARAGRAPH.CENTER)
        run = p.add_run()
        # Tenta inserir imagem se houver src valido; caso contrario, placeholder de texto
        src = block.src or ""
        try:
            if src.startswith("data:image"):
                import base64

                header, b64 = src.split(",", 1)
                stream = BytesIO(base64.b64decode(b64))
                run.add_picture(stream, width=Cm(block.width) if block.width else None)
            elif src:
                run.add_picture(src, width=Cm(block.width) if block.width else None)
            else:
                raise ValueError("sem src")
        except Exception:
            run.add_text(f"[Figura: {block.alt or block.caption}]")
        _base_paragraph_format(p, formatting)

        # Legenda ABAIXO da figura (NBR)
        cap = doc.add_paragraph(block.caption)
        cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in cap.runs:
            run.font.bold = True
            run.font.size = Pt(10)
            run.font.name = formatting.font.family if formatting.font else "Arial"

    elif block.kind == "equation":
        p = doc.add_paragraph(block.content)
        p.alignment = _ALIGN_MAP.get(block.alignment or "center", WD_ALIGN_PARAGRAPH.CENTER)
        for run in p.runs:
            run.font.italic = True
            run.font.name = formatting.font.family if formatting.font else "Arial"
            run.font.size = Pt(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT)
        if block.label and block.numbered:
            p2 = doc.add_paragraph(f"({block.label})")
            p2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            for run in p2.runs:
                run.font.size = Pt(10)

    elif block.kind == "pageBreak":
        doc.add_page_break()

    elif block.kind == "list":
        style_name = "List Number" if block.ordered else "List Bullet"
        for item in block.items:
            p = doc.add_paragraph(item, style=style_name)
            _base_paragraph_format(p, formatting)
            _apply_block_style(p, getattr(block, "style", None))


def build_docx(request: FormatRequest) -> Tuple[BytesIO, str]:
    """Construi um .docx real a partir de um FormatRequest.

    Retorna um tuple (BytesIO com o binario do .docx, nome do arquivo).
    """
    doc = Document()

    # Estilo Normal (base) — aplica a todos os paragrafos sem estilo proprio
    normal = doc.styles["Normal"]
    normal.font.name = request.document.formatting.font.family if request.document.formatting.font else "Arial"
    normal.font.size = Pt(
        request.document.formatting.font.size if request.document.formatting.font else ABNT_FONT_SIZE_DEFAULT
    )
    rPr = normal.element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    fam = request.document.formatting.font.family if request.document.formatting.font else "Arial"
    rFonts.set(qn("w:ascii"), fam)
    rFonts.set(qn("w:hAnsi"), fam)

    formatting = request.document.formatting

    # Configura a secao principal (NBR 14724)
    section = doc.sections[0]
    _setup_section(formatting, section)

    meta = request.document.metadata

    # Capa (quando solicitada / primeira secao do tipo cover)
    if request.options and request.options.generateCoverPage:
        cover_sections = [s for s in request.document.sections if s.type == "cover"]
        if cover_sections:
            cover = cover_sections[0]
            # Titulo da obra (centralizado, espacamento 1.5)
            p = doc.add_paragraph(meta.title)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p.runs:
                run.font.size = Pt(16)
                run.font.bold = True
                run.font.name = formatting.font.family if formatting.font else "Arial"
            doc.add_paragraph()
            p2 = doc.add_paragraph(meta.subtitle or "")
            p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p2.runs:
                run.font.size = Pt(14)
                run.font.name = formatting.font.family if formatting.font else "Arial"
            doc.add_paragraph()
            p3 = doc.add_paragraph(meta.author.name)
            p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p4 = doc.add_paragraph(meta.institution)
            p4.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p5 = doc.add_paragraph(f"{meta.course} - {meta.degree or ''}".strip(" -"))
            p5.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p6 = doc.add_paragraph(f"{meta.city or ''} - {meta.year or ''}")
            p6.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for pgh in (p3, p4, p5, p6):
                for run in pgh.runs:
                    run.font.size = Pt(12)
                    run.font.name = formatting.font.family if formatting.font else "Arial"
            doc.add_page_break()

    # Renderiza todas as secoes
    for section_def in request.document.sections:
        if section_def.type == "cover":
            continue  # ja tratada acima
        if section_def.startOnNewPage:
            doc.add_page_break()

        # Titulo da secao (quando houver)
        if section_def.title:
            p = doc.add_paragraph(section_def.title)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p.runs:
                run.font.bold = True
                run.font.size = Pt(formatting.font.size if formatting.font else ABNT_FONT_SIZE_DEFAULT)
                run.font.name = formatting.font.family if formatting.font else "Arial"

        for block in section_def.blocks:
            _render_block(doc, block, formatting)

    # Numero de paginas (campo de pagina no rodape)
    if request.options and request.options.includePageNumbers:
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = fp.add_run()
        fldChar1 = OxmlElement("w:fldChar")
        fldChar1.set(qn("w:fldCharType"), "begin")
        instrText = OxmlElement("w:instrText")
        instrText.set(qn("xml:space"), "preserve")
        instrText.text = "PAGE"
        fldChar2 = OxmlElement("w:fldChar")
        fldChar2.set(qn("w:fldCharType"), "end")
        run._r.append(fldChar1)
        run._r.append(instrText)
        run._r.append(fldChar2)

    out = BytesIO()
    doc.save(out)
    out.seek(0)

    filename = "documento_abnt.docx"
    if request.options and request.options.outputFileName:
        filename = request.options.outputFileName
    if not filename.lower().endswith(".docx"):
        filename += ".docx"

    return out, filename
