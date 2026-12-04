"""Linter ABNT — valida o JSON de entrada contra as normas NBR 14724/10520/6023/6027.

Recebe um dict (ou modelo) de FormatRequest e devolve uma lista de
violacoes encontradas. Cada violacao e um dict com: regra, severidade,
mensagem e (opcional) localizacao.
"""

from __future__ import annotations

from typing import Any, List

from app.core.abnt_rules import (
    ABNT_FONT_SIZE_DEFAULT,
    ABNT_LINE_SPACING_DEFAULT,
    ABNT_MARGINS_DEFAULT,
    ABNT_PAGE_SIZE_DEFAULT,
    CITATION_BLOCK_INDENT_CM,
    CITATION_BLOCK_MIN_LINES,
    PRELIMINARY_SECTION_ORDER,
    expected_margins,
    is_block_citation,
    is_short_citation,
)
from app.models.contract import FormatRequest


def _count_lines(text: str) -> int:
    """Conta linhas aproximadas de um texto (inclui quebras explicitas)."""
    if not text:
        return 0
    return max(1, len(text.splitlines()))


def lint_document(payload: Any) -> List[dict[str, Any]]:
    """Valida um payload FormatRequest contra as normas ABNT.

    Retorna lista de violacoes. Vazia quando o documento esta conforme.
    """
    violations: List[dict[str, Any]] = []

    try:
        request = FormatRequest.model_validate(payload) if not isinstance(payload, FormatRequest) else payload
    except Exception as exc:  # pragma: no cover - validacao de entrada
        return [
            {
                "rule": "schema",
                "severity": "error",
                "message": f"Payload invalido contra o schema de contrato: {exc}",
                "location": "root",
            }
        ]

    doc = request.document
    fmt = doc.formatting
    meta = doc.metadata

    # --- NBR 14724: margens ---
    expected = expected_margins()
    margins = fmt.margins
    for side in ("top", "bottom", "left", "right"):
        actual = getattr(margins, side)
        if actual is not None and abs(actual - expected[side]) > 1e-9:
            violations.append(
                {
                    "rule": "NBR 14724 - margens",
                    "severity": "error",
                    "message": (
                        f"Margem {side} eh {actual} cm; a NBR 14724 prescreve {expected[side]} cm."
                    ),
                    "location": f"formatting.margins.{side}",
                }
            )

    # --- NBR 14724: tamanho de pagina ---
    if fmt.pageSize != ABNT_PAGE_SIZE_DEFAULT:
        violations.append(
            {
                "rule": "NBR 14724 - tamanho de pagina",
                "severity": "warning",
                "message": (
                    f"Tamanho de pagina '{fmt.pageSize}'; a NBR 14724 recomenda A4 para trabalhos academicos."
                ),
                "location": "formatting.pageSize",
            }
        )

    # --- NBR 14724: fonte ---
    if fmt.font.family not in ("Arial", "Times New Roman"):
        violations.append(
            {
                "rule": "NBR 14724 - fonte",
                "severity": "warning",
                "message": (
                    f"Fonte '{fmt.font.family}' nao e padrao ABNT (Arial ou Times New Roman)."
                ),
                "location": "formatting.font.family",
            }
        )
    if fmt.font.size != ABNT_FONT_SIZE_DEFAULT:
        violations.append(
            {
                "rule": "NBR 14724 - tamanho da fonte",
                "severity": "error",
                "message": (
                    f"Fonte {fmt.font.size} pt; a NBR 14724 prescreve {ABNT_FONT_SIZE_DEFAULT} pt."
                ),
                "location": "formatting.font.size",
            }
        )

    # --- NBR 14724: espacamento e alinhamento ---
    if abs(fmt.lineSpacing - ABNT_LINE_SPACING_DEFAULT) > 1e-9:
        violations.append(
            {
                "rule": "NBR 14724 - espacamento entre linhas",
                "severity": "warning",
                "message": (
                    f"Espacamento {fmt.lineSpacing}; a NBR 14724 prescreve 1,5."
                ),
                "location": "formatting.lineSpacing",
            }
        )
    if fmt.textAlignment != "justified":
        violations.append(
            {
                "rule": "NBR 14724 - alinhamento",
                "severity": "warning",
                "message": (
                    f"Alinhamento '{fmt.textAlignment}'; a NBR 14724 prescreve justificado."
                ),
                "location": "formatting.textAlignment",
            }
        )

    # --- NBR 14724: recuo de paragrafo ---
    if abs(fmt.paragraphIndent - 1.5) > 1e-9:
        violations.append(
            {
                "rule": "NBR 14724 - recuo de paragrafo",
                "severity": "warning",
                "message": (
                    f"Recuo de paragrafo {fmt.paragraphIndent} cm; a NBR 14724 prescreve 1,5 cm."
                ),
                "location": "formatting.paragraphIndent",
            }
        )

    # --- NBR 10520: citacoes ---
    for section in doc.sections:
        for block in section.blocks:
            if block.kind != "citation":
                continue
            lines = _count_lines(block.text)
            citation = block.citation
            if citation.type == "block" and not is_block_citation(lines):
                violations.append(
                    {
                        "rule": "NBR 10520 - citacao de bloco",
                        "severity": "error",
                        "message": (
                            f"Citacao marcada como 'block' tem {lines} linha(s); "
                            "citacao de bloco exige 4 ou mais linhas."
                        ),
                        "location": f"sections[{section.type}].blocks[{block.kind}]",
                    }
                )
            if citation.type == "short" and not is_short_citation(lines):
                violations.append(
                    {
                        "rule": "NBR 10520 - citacao curta",
                        "severity": "warning",
                        "message": (
                            f"Citacao marcada como 'short' tem {lines} linha(s); "
                            "citacao curta deve ter ate 3 linhas."
                        ),
                        "location": f"sections[{section.type}].blocks[{block.kind}]",
                    }
                )
            # Citacao de bloco deve vir com recuo de 4 cm no estilo.
            # So reporta quando o style esta presente e firstLineIndent
            # foi explicitamente definido e difere de 4 cm (evita falso
            # positivo em documentos validos que nao informam style).
            if citation.type == "block":
                style = block.style
                if style is not None:
                    indent = getattr(style, "firstLineIndent", None)
                    if indent is not None and abs(indent - CITATION_BLOCK_INDENT_CM) > 1e-9:
                        violations.append(
                            {
                                "rule": "NBR 10520 - recuo citacao de bloco",
                                "severity": "error",
                                "message": (
                                    "Citacao de bloco (>= 4 linhas) deve ter recuo de 4 cm "
                                    "(primeira-linha/indent)."
                                ),
                                "location": f"sections[{section.type}].blocks[{block.kind}].style",
                            }
                        )

    # --- NBR 6027: sequencia de secoes preliminares ---
    seen_types = [s.type for s in doc.sections]
    preliminary_seen = [t for t in seen_types if t in PRELIMINARY_SECTION_ORDER]
    expected_order = [t for t in PRELIMINARY_SECTION_ORDER if t in preliminary_seen]
    if preliminary_seen and preliminary_seen != expected_order:
        violations.append(
            {
                "rule": "NBR 6027 - ordem de secoes preliminares",
                "severity": "warning",
                "message": (
                    "Secoes preliminares fora da ordem prevista pela NBR 6027 "
                    "(capa, resumo, abstract, palavras-chave, sumario, listas)."
                ),
                "location": "sections",
            }
        )

    return violations


def lint_response(violations: List[dict[str, Any]]) -> dict[str, Any]:
    """Monta o dicionario de saida do endpoint /lint a partir das violacoes."""
    errors = [v for v in violations if v.get("severity") == "error"]
    warnings = [v for v in violations if v.get("severity") == "warning"]
    return {
        "valid": len(errors) == 0,
        "violationCount": len(violations),
        "errorCount": len(errors),
        "warningCount": len(warnings),
        "violations": violations,
        "errors": errors,
        "warnings": warnings,
    }
