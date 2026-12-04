"""Testes do linter ABNT (NBR 14724/10520/6023/6027)."""

import json
import os

import pytest

from app.services.linter import lint_document, lint_response

HERE = os.path.dirname(os.path.abspath(__file__))
EXAMPLE_PATH = os.path.join(HERE, "..", "..", "..", "shared", "schema", "examples", "request.example.json")


def _load_example() -> dict:
    with open(EXAMPLE_PATH, encoding="utf-8") as f:
        return json.load(f)


def _set(doc: dict, path: str, value) -> dict:
    """Define um valor em um caminho pontilhado (mutavel)."""
    cur = doc
    parts = path.split(".")
    for p in parts[:-1]:
        cur = cur[p]
    cur[parts[-1]] = value
    return doc


def _make_clean_document() -> dict:
    """Copia do exemplo aprovado, mas com a citacao de bloco corrigida (type short),
    de modo a nao haver violacoes de negocio ABNT."""
    doc = _load_example()
    for section in doc["document"]["sections"]:
        for block in section.get("blocks", []):
            if block.get("kind") == "citation" and block.get("citation", {}).get("type") == "block":
                block["citation"]["type"] = "short"
                block["text"] = "texto curto de citacao"
    return doc


def test_linter_documento_limpo_nao_reporta_erros():
    """Um documento sem violacoes de negocio deve retornar 0 erros de linter."""
    doc = _make_clean_document()
    violations = lint_document(doc)
    errors = [v for v in violations if v["severity"] == "error"]
    assert errors == [], f"esperava 0 erros, obteve: {errors}"


def test_linter_detecta_violacao_no_exemplo():
    """O exemplo de request tem uma citacao de bloco de 1 linha: o linter deve detectar."""
    doc = _load_example()
    violations = lint_document(doc)
    errors = [v for v in violations if v["severity"] == "error"]
    assert len(errors) >= 1
    assert any("bloco" in v["rule"] for v in errors)


def test_linter_detecta_margens_erradas():
    """Margens diferentes da NBR 14724 (3/2/3/2) devem ser reportadas como erro."""
    doc = _load_example()
    _set(doc, "document.formatting.margins.top", 4.0)
    _set(doc, "document.formatting.margins.left", 2.0)
    violations = lint_document(doc)
    errors = [v for v in violations if v["severity"] == "error" and "margens" in v["rule"]]
    assert len(errors) == 2
    assert any(v["location"] == "formatting.margins.top" for v in errors)
    assert any(v["location"] == "formatting.margins.left" for v in errors)


def test_linter_detecta_fonte_errada():
    """Fonte diferente de 12 pt deve ser reportada como erro."""
    doc = _load_example()
    _set(doc, "document.formatting.font.size", 11)
    violations = lint_document(doc)
    errors = [v for v in violations if v["severity"] == "error" and "fonte" in v["rule"].lower()]
    assert len(errors) >= 1
    assert any("size" in v["location"] for v in errors)


def test_linter_detecta_citacao_bloco_sem_recuo():
    """Citacao de bloco (>=4 linhas) com recuo errado no estilo deve ser reportada como erro."""
    doc = _load_example()
    # Insere uma citacao de bloco valida em termos de tamanho mas com recuo errado
    bloco = {
        "kind": "citation",
        "text": "Este e um texto de citacao de bloco com quatro linhas ou mais para configurar como bloco, conforme exige a NBR 10520, que reserva esse tratamento para citacoes longas.\nLinha adicional para garantir mais de tres linhas.\nTerceira linha do bloco de citacao.\nQuarta linha fechando o bloco de citacao longa.",
        "citation": {"author": "Silva", "year": 2025, "type": "block"},
        "style": {"firstLineIndent": 1.5},  # recuo errado: deveria ser 4 cm
    }
    doc["document"]["sections"][4]["blocks"].insert(0, bloco)
    violations = lint_document(doc)
    errors = [v for v in violations if "recuo" in v["rule"] and v["severity"] == "error"]
    assert len(errors) >= 1


def test_linter_detecta_citacao_bloco_com_menos_de_4_linhas():
    """Citacao marcada como block com menos de 4 linhas deve ser erro (NBR 10520)."""
    doc = _load_example()
    bloco = {
        "kind": "citation",
        "text": "texto curto de citacao",
        "citation": {"author": "Souza", "year": 2024, "type": "block"},
    }
    doc["document"]["sections"][4]["blocks"].insert(0, bloco)
    violations = lint_document(doc)
    errors = [v for v in violations if "bloco" in v["rule"] and v["severity"] == "error"]
    assert len(errors) >= 1


def test_linter_response_estrutura():
    """lint_response deve retornar contagens e listas coerentes."""
    doc = _load_example()
    violations = lint_document(doc)
    response = lint_response(violations)
    assert "valid" in response
    assert "violationCount" in response
    assert "errorCount" in response
    assert "warningCount" in response
    assert response["violationCount"] == len(response["violations"])
    assert response["errorCount"] == len(response["errors"])
    assert response["warningCount"] == len(response["warnings"])
    assert response["valid"] is (response["errorCount"] == 0)
