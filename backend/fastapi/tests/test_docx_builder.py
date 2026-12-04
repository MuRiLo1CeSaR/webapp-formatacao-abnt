"""Testes do construtor de .docx (app/services/docx_builder.py)."""

import zipfile
from io import BytesIO

import pytest
from docx import Document

from app.services.docx_builder import build_docx
from app.models.contract import (
    FormatRequest,
    AbntDocument,
    DocumentMetadata,
    AuthorMetadata,
    ABNTFormatting,
    Font,
    Margins,
    Section,
    ParagraphBlock,
    HeadingBlock,
    CitationBlock,
    CitationData,
    FootnoteBlock,
    FootnoteData,
    TableBlock,
    FigureBlock,
    EquationBlock,
    PageBreakBlock,
    ListBlock,
    GenerateOptions,
)


def _base_request() -> FormatRequest:
    return FormatRequest(
        document=AbntDocument(
            metadata=DocumentMetadata(
                title="Tese de exemplo",
                author=AuthorMetadata(name="Fulano de Tal"),
                institution="Universidade Exemplo",
                course="Computacao",
                workType="monografia",
            ),
            formatting=ABNTFormatting(
                margins=Margins(top=3, bottom=2, left=3, right=2),
                font=Font(family="Arial", size=12),
            ),
            sections=[
                Section(
                    type="body",
                    title="Introducao",
                    blocks=[
                        ParagraphBlock(
                            kind="paragraph", text="Primeiro paragrafo do trabalho."
                        )
                    ],
                )
            ],
        )
    )


def test_build_docx_retorna_bytesio_e_nome_padrao():
    stream, filename = build_docx(_base_request())
    assert isinstance(stream, BytesIO)
    assert filename == "documento_abnt.docx"

    stream.seek(0)
    with zipfile.ZipFile(stream) as z:
        names = z.namelist()
        assert "word/document.xml" in names
        assert "[Content_Types].xml" in names


def test_build_docx_nome_customizado_sem_extensao_recebe_docx():
    req = _base_request()
    req.options = GenerateOptions(outputFileName="meu_documento.docx")
    _, filename = build_docx(req)
    assert filename == "meu_documento.docx"

    req.options.outputFileName = "sem_extensao"
    _, filename = build_docx(req)
    assert filename == "sem_extensao.docx"


def test_build_docx_renderiza_todos_os_tipos_de_bloco():
    req = _base_request()
    blocks = [
        ParagraphBlock(kind="paragraph", text="Paragrafo comum."),
        HeadingBlock(kind="heading", text="Cabecalho de secao", level=2),
        CitationBlock(
            kind="citation",
            text="Citacao curta curta aqui.",
            citation=CitationData(author="Autor", year=2024, type="short"),
        ),
        CitationBlock(
            kind="citation",
            text="Linha um da citacao longa.\nLinha dois da citacao longa.\nLinha tres da citacao longa.\nLinha quatro da citacao longa.",
            citation=CitationData(author="Autor", year=2024, type="block"),
            style={"firstLineIndent": 4.0, "textAlignment": "justified"},
        ),
        FootnoteBlock(
            kind="footnote", footnote=FootnoteData(text="Texto da nota de rodape.")
        ),
        TableBlock(
            kind="table",
            caption="Tabela exemplo",
            columns=["A", "B"],
            rows=[["1", "2"]],
        ),
        FigureBlock(
            kind="figure", caption="Figura exemplo", alt="alt text", width=10
        ),
        EquationBlock(
            kind="equation", content="x = 1", label="eq:1", numbered=True
        ),
        PageBreakBlock(kind="pageBreak"),
        ListBlock(kind="list", items=["um", "dois"], ordered=False),
    ]
    req.document.sections = [
        Section(type="body", title="Corpo", blocks=blocks)
    ]
    stream, _ = build_docx(req)
    stream.seek(0)
    content = zipfile.ZipFile(stream).read("word/document.xml").decode("utf-8")
    assert "Cabecalho de secao" in content
    assert "Tabela exemplo" in content
    assert "Figura exemplo" in content
    assert "alt text" in content
    assert "x = 1" in content
    assert "(eq:1)" in content
    assert "um" in content and "dois" in content


def test_build_docx_aplica_margens_da_nbr_14724():
    req = _base_request()
    stream, _ = build_docx(req)
    stream.seek(0)
    doc = Document(stream)
    sec = doc.sections[0]
    assert abs(sec.top_margin.cm - 3.0) < 0.01
    assert abs(sec.bottom_margin.cm - 2.0) < 0.01
    assert abs(sec.left_margin.cm - 3.0) < 0.01
    assert abs(sec.right_margin.cm - 2.0) < 0.01


def test_build_docx_aplica_fonte_e_tamanho_padrao():
    req = _base_request()
    stream, _ = build_docx(req)
    stream.seek(0)
    doc = Document(stream)
    normal = doc.styles["Normal"]
    assert normal.font.name == "Arial"
    assert normal.font.size.pt == 12


def test_build_docx_opcoes_sem_options_funciona():
    req = FormatRequest(
        document=AbntDocument(
            metadata=DocumentMetadata(
                title="X",
                author=AuthorMetadata(name="Y"),
                institution="I",
                course="C",
                workType="outro",
            ),
            formatting=ABNTFormatting(),
            sections=[Section(type="body", blocks=[ParagraphBlock(kind="paragraph", text="t")])],
        )
    )
    stream, filename = build_docx(req)
    assert filename == "documento_abnt.docx"
    stream.seek(0)
    with zipfile.ZipFile(stream) as z:
        assert "word/document.xml" in z.namelist()


@pytest.mark.parametrize(
    "bad_block",
    [
        pytest.param(
            lambda: CitationBlock(
                kind="citation",
                text="x",
                citation=CitationData(author="A", year=9999, type="short"),
            ),
            id="ano-fora-do-intervalo",
        ),
    ],
)
def test_build_docx_rejeita_dados_invalidos(bad_block):
    """Pydantic deve bloquear blocos com dados fora do contrato."""
    with pytest.raises(Exception):
        bad_block()

