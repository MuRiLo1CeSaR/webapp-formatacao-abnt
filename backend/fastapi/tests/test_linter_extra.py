"""Testes adicionais do linter ABNT (casos de borda e regras de aviso)."""

import os

import pytest

from app.services.linter import lint_document, lint_response

HERE = os.path.dirname(os.path.abspath(__file__))
EXAMPLE_PATH = os.path.join(HERE, "..", "..", "..", "shared", "schema", "examples", "request.example.json")


def _load_example() -> dict:
    import json

    with open(EXAMPLE_PATH, encoding="utf-8") as f:
        return json.load(f)


def _make_clean_document() -> dict:
    """Copia do exemplo com a citacao de bloco corrigida (sem violacoes)."""
    doc = _load_example()
    for section in doc["document"]["sections"]:
        for block in section.get("blocks", []):
            if (
                block.get("kind") == "citation"
                and block.get("citation", {}).get("type") == "block"
            ):
                block["citation"]["type"] = "short"
                block["text"] = "texto curto de citacao"
    return doc


def test_linter_documento_totalmente_conforme_retorna_sem_violacoes():
    doc = _make_clean_document()
    violations = lint_document(doc)
    assert violations == []


def test_linter_ordem_secoes_preliminares_errada_gera_warning():
    """Secoes preliminares fora da ordem NBR 6027 geram aviso."""
    doc = _make_clean_document()
    sections = doc["document"]["sections"]
    cover = next(s for s in sections if s["type"] == "cover")
    resumo = next(s for s in sections if s["type"] == "resumo")
    sections.remove(cover)
    sections.remove(resumo)
    sections.insert(0, resumo)
    sections.insert(1, cover)

    violations = lint_document(doc)
    warnings = [
        v for v in violations if v["severity"] == "warning" and "ordem" in v["rule"]
    ]
    assert len(warnings) >= 1


def test_linter_citacao_curta_acima_de_3_linhas_gera_warning():
    doc = _make_clean_document()
    for section in doc["document"]["sections"]:
        for block in section.get("blocks", []):
            if (
                block.get("kind") == "citation"
                and block.get("citation", {}).get("type") == "short"
            ):
                block["text"] = "linha um\nlinha dois\nlinha tres\nlinha quatro"

    violations = lint_document(doc)
    assert any(
        "curta" in v["rule"] and v["severity"] == "warning" for v in violations
    )


def test_linter_fonte_fora_do_padrao_abnt_gera_warning():
    doc = _make_clean_document()
    doc["document"]["formatting"]["font"]["family"] = "Calibri"
    violations = lint_document(doc)
    assert any(
        "fonte" in v["rule"] and v["severity"] == "warning" for v in violations
    )


def test_linter_tamanho_pagina_nao_e_a4_gera_warning():
    doc = _make_clean_document()
    doc["document"]["formatting"]["pageSize"] = "Letter"
    violations = lint_document(doc)
    assert any(
        "tamanho de pagina" in v["rule"] and v["severity"] == "warning"
        for v in violations
    )


def test_linter_espacamento_diverso_de_1_5_gera_warning():
    doc = _make_clean_document()
    doc["document"]["formatting"]["lineSpacing"] = 2.0
    violations = lint_document(doc)
    assert any(
        "espacamento" in v["rule"] and v["severity"] == "warning"
        for v in violations
    )


def test_linter_payload_invalido_retorna_erro_de_schema():
    violations = lint_document({"document": {}})
    assert len(violations) == 1
    assert violations[0]["severity"] == "error"
    assert violations[0]["rule"] == "schema"


def test_linter_response_contagem_coerente_com_erros_e_warnings():
    doc = _make_clean_document()
    doc["document"]["formatting"]["font"]["size"] = 11  # erro
    doc["document"]["formatting"]["lineSpacing"] = 2.0  # aviso

    violations = lint_document(doc)
    response = lint_response(violations)

    assert response["errorCount"] >= 1
    assert response["warningCount"] >= 1
    assert response["violationCount"] == response["errorCount"] + response["warningCount"]
    assert response["valid"] is False
    assert len(response["errors"]) == response["errorCount"]
    assert len(response["warnings"]) == response["warningCount"]
