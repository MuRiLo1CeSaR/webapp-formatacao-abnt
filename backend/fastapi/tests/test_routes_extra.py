"""Testes adicionais de rotas da API (root, 404, privacy mode, file invalido)."""

import base64
import json
import os
import zipfile
from io import BytesIO

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app

client = TestClient(app)

HERE = os.path.dirname(os.path.abspath(__file__))
EXAMPLE_PATH = os.path.join(HERE, "..", "..", "..", "shared", "schema", "examples", "request.example.json")


def _load_example() -> dict:
    with open(EXAMPLE_PATH, encoding="utf-8") as f:
        return json.load(f)


def test_root_endpoint_retorna_servico_e_endpoints():
    resp = client.get("/")
    assert resp.status_code == 200
    body = resp.json()
    assert body["service"] == settings.app_name
    assert "version" in body
    assert any("health" in e for e in body["endpoints"])
    assert any("lint" in e for e in body["endpoints"])
    assert any("format" in e for e in body["endpoints"])


def test_rota_inexistente_retorna_404():
    resp = client.get("/qualquer-coisa-inexistente")
    assert resp.status_code == 404


def test_format_devolve_docx_base64_quando_privacy_mode_falso():
    doc = _load_example()
    doc.setdefault("options", {})["privacyMode"] = False
    resp = client.post("/format", json=doc)
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["status"] == "done"
    assert body["docxBase64"] is not None

    data = base64.b64decode(body["docxBase64"])
    with zipfile.ZipFile(BytesIO(data)) as z:
        assert "word/document.xml" in z.namelist()
        content = z.read("word/document.xml").decode("utf-8")
        assert "Artificial" in content


def test_format_file_conteudo_invalido_retorna_400():
    files = {"file": ("dados.json", b"{not valid json", "application/json")}
    resp = client.post("/format/file", files=files)
    assert resp.status_code == 400
    body = resp.json()
    assert "JSON" in body["message"] or "JSON" in body["error"]


def test_format_file_sem_arquivo_retorna_422():
    resp = client.post("/format/file")
    assert resp.status_code == 422


def test_lint_documento_conforme_retorna_valido():
    doc = _load_example()
    for section in doc["document"]["sections"]:
        for block in section.get("blocks", []):
            if (
                block.get("kind") == "citation"
                and block.get("citation", {}).get("type") == "block"
            ):
                block["citation"]["type"] = "short"
                block["text"] = "texto curto de citacao"
    resp = client.post("/lint", json=doc)
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is True
    assert body["errorCount"] == 0
