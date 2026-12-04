"""Regras de negócio ABNT (NBR 14724, NBR 10520, NBR 6023, NBR 6027).

Este modulo centraliza as constantes e funcoes de validacao das normas ABNT
que o linter e o construtor de .docx compartilham.
"""

# NBR 14724 — apresentacao de trabalhos academicos
ABNT_PAGE_SIZE_DEFAULT = "A4"
ABNT_ORIENTATION_DEFAULT = "portrait"
ABNT_MARGINS_DEFAULT = {"top": 3.0, "bottom": 2.0, "left": 3.0, "right": 2.0}
ABNT_FONT_FAMILY_DEFAULT = "Arial"
ABNT_FONT_SIZE_DEFAULT = 12  # pt
ABNT_LINE_SPACING_DEFAULT = 1.5
ABNT_TEXT_ALIGNMENT_DEFAULT = "justified"
ABNT_PARAGRAPH_INDENT_DEFAULT = 1.5  # cm

# NBR 10520 — citacoes
CITATION_SHORT_MAX_LINES = 3
CITATION_BLOCK_MIN_LINES = 4
CITATION_BLOCK_INDENT_CM = 4.0  # recuo da citacao de bloco

# NBR 6027 — sequencia de secoes preliminares
PRELIMINARY_SECTION_ORDER = [
    "cover",
    "resumo",
    "abstract",
    "keywords",
    "tableOfContents",
    "listOfFigures",
    "listOfTables",
]


def expected_margins() -> dict[str, float]:
    """Retorna as margens padrao da NBR 14724."""
    return dict(ABNT_MARGINS_DEFAULT)


def is_short_citation(lines: int) -> bool:
    """Citacao curta tem ate 3 linhas (NBR 10520)."""
    return lines <= CITATION_SHORT_MAX_LINES


def is_block_citation(lines: int) -> bool:
    """Citacao de bloco tem 4 ou mais linhas (NBR 10520)."""
    return lines >= CITATION_BLOCK_MIN_LINES
