"""Modelos Pydantic v2 espelhando o contrato JSON Schema (shared/schema/contract.schema.json).

Discriminado por oneOf: FormatRequest (envio front->back) e FormatResponse (resposta back->front).
"""

from datetime import datetime
from typing import Any, List, Literal, Optional, Union

from pydantic import BaseModel, ConfigDict, Field, model_validator


class BlockStyle(BaseModel):
    model_config = ConfigDict(extra="forbid")

    bold: Optional[bool] = None
    italic: Optional[bool] = None
    underline: Optional[bool] = None
    fontSize: Optional[int] = Field(default=None, ge=1)
    fontFamily: Optional[str] = None
    textAlignment: Optional[Literal["justified", "left", "center", "right"]] = None
    lineSpacing: Optional[float] = Field(default=None, ge=1, le=3)
    firstLineIndent: Optional[float] = Field(default=None, ge=0)
    spaceBefore: Optional[float] = Field(default=None, ge=0)
    spaceAfter: Optional[float] = Field(default=None, ge=0)
    color: Optional[str] = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    backgroundColor: Optional[str] = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")


class CitationData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    author: str = Field(min_length=1)
    year: int = Field(ge=1900, le=2100)
    pages: Optional[str] = None
    type: Literal["short", "block"] = "short"


class FootnoteData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: str = Field(min_length=1)


class TableStyle(BaseModel):
    model_config = ConfigDict(extra="forbid")

    fontSize: Optional[int] = Field(default=None, ge=1)
    textAlignment: Optional[Literal["justified", "left", "center", "right"]] = None
    borders: Optional[bool] = None
    headerBackground: Optional[str] = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    headerBold: Optional[bool] = None


class Margins(BaseModel):
    model_config = ConfigDict(extra="forbid")

    top: float = Field(ge=0, default=3)
    bottom: float = Field(ge=0, default=2)
    left: float = Field(ge=0, default=3)
    right: float = Field(ge=0, default=2)
    binding: Optional[float] = Field(default=None, ge=0)


class Font(BaseModel):
    model_config = ConfigDict(extra="forbid")

    family: Literal["Arial", "Times New Roman", "Calibri", "Verdana"] = "Arial"
    size: int = Field(ge=8, le=72, default=12)


class ABNTFormatting(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pageSize: Literal["A4", "Letter", "Legal", "A3"] = "A4"
    orientation: Literal["portrait", "landscape"] = "portrait"
    margins: Margins = Field(default_factory=Margins)
    font: Font = Field(default_factory=Font)
    lineSpacing: float = Field(default=1.5, ge=1, le=3)
    textAlignment: Literal["justified", "left", "center", "right"] = "justified"
    paragraphIndent: float = Field(default=1.5, ge=0)
    spaceBeforeParagraph: float = Field(default=0, ge=0)
    spaceAfterParagraph: float = Field(default=0, ge=0)


class AuthorMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1)
    email: Optional[str] = None
    registration: Optional[str] = None
    course: Optional[str] = None


class DocumentMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1)
    subtitle: Optional[str] = None
    author: AuthorMetadata
    institution: str = Field(min_length=1)
    course: str
    degree: Optional[str] = None
    workType: Literal["monografia", "dissertacao", "tese", "artigo", "relatorio", "outro"]
    city: Optional[str] = None
    year: Optional[int] = Field(default=None, ge=1900, le=2100)


class ParagraphBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["paragraph"] = "paragraph"
    text: str
    style: Optional[BlockStyle] = None


class HeadingBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["heading"] = "heading"
    text: str
    level: int = Field(default=1, ge=1, le=3)
    style: Optional[BlockStyle] = None


class CitationBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["citation"] = "citation"
    text: str
    citation: CitationData
    style: Optional[BlockStyle] = None


class FootnoteBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["footnote"] = "footnote"
    footnote: FootnoteData
    style: Optional[BlockStyle] = None


class TableBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["table"] = "table"
    caption: str
    columns: List[str] = Field(min_length=1)
    rows: List[List[str]]
    style: Optional[TableStyle] = None


class FigureBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["figure"] = "figure"
    caption: str
    src: Optional[str] = None
    alt: Optional[str] = None
    width: Optional[float] = Field(default=None, ge=0)
    height: Optional[float] = Field(default=None, ge=0)
    alignment: Literal["left", "center", "right"] = "center"


class EquationBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["equation"] = "equation"
    content: str
    label: Optional[str] = None
    caption: Optional[str] = None
    alignment: Literal["left", "center", "right"] = "center"
    numbered: bool = True


class PageBreakBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["pageBreak"] = "pageBreak"


class ListBlock(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["list"] = "list"
    items: List[str] = Field(min_length=1)
    ordered: bool = False
    start: int = 1


ContentBlock = Union[
    ParagraphBlock,
    HeadingBlock,
    CitationBlock,
    FootnoteBlock,
    TableBlock,
    FigureBlock,
    EquationBlock,
    PageBreakBlock,
    ListBlock,
]


class Section(BaseModel):
    model_config = ConfigDict(extra="forbid")

    type: Literal[
        "cover",
        "abstract",
        "resumo",
        "keywords",
        "tableOfContents",
        "listOfFigures",
        "listOfTables",
        "body",
        "references",
        "annexes",
        "appendices",
    ]
    title: Optional[str] = None
    startOnNewPage: bool = True
    blocks: List[ContentBlock] = Field(default_factory=list)


class AbntDocument(BaseModel):
    model_config = ConfigDict(extra="forbid")

    metadata: DocumentMetadata
    formatting: ABNTFormatting
    sections: List[Section] = Field(min_length=1)


class GenerateOptions(BaseModel):
    model_config = ConfigDict(extra="forbid")

    generateCoverPage: bool = True
    generateTableOfContents: bool = True
    includePageNumbers: bool = True
    outputFileName: str = "documento_abnt.docx"
    privacyMode: bool = True


class FormatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schemaVersion: Literal["1.0.0"] = "1.0.0"
    generatedAt: Optional[datetime] = None
    document: AbntDocument
    options: Optional[GenerateOptions] = None


class FormatResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    jobId: str
    status: Literal["queued", "processing", "done", "error"]
    documentName: Optional[str] = None
    downloadUrl: Optional[str] = None
    docxBase64: Optional[str] = None
    pageCount: Optional[int] = Field(default=None, ge=0)
    wordCount: Optional[int] = Field(default=None, ge=0)
    warnings: Optional[List[str]] = None
    error: Optional[str] = None
    generatedAt: Optional[datetime] = None
