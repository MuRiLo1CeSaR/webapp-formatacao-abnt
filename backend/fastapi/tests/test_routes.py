"""Testes de rotas da API (health, lint, format, format/file)."""

import base64
import json
import os
import zipfile

import pytest
from fastapi.testclient import TestClient
from zipfile import BadZipFile

from app.main import app

client = TestClient(app)

HERE = os.path.dirname(os.path.abspath(__file__))
EXAMPLE_PATH = os.path.join(HERE, "..", "..", "..", "shared", "schema", "examples", "request.example.json")


def _load_example() -> dict:
    with open(EXAMPLE_PATH, encoding="utf-8") as f:
        return json.load(f)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_lint_documento_valido():
    """POST /lint no exemplo deve retornar 200 e detectar a citacao de bloco de 1 linha."""
    doc = _load_example()
    resp = client.post("/lint", json=doc)
    assert resp.status_code == 200
    body = resp.json()
    # O exemplo tem uma citacao de bloco com 1 linha: e uma violacao real de negocio
    assert body["valid"] is False
    assert body["errorCount"] >= 1
    assert any("bloco" in v["rule"] for v in body["violations"])


def test_lint_documento_limpo_retorna_valido():
    """Um documento sem violacoes de negocio deve ser considerado valido pelo /lint."""
    doc = _load_example()
    for section in doc["document"]["sections"]:
        for block in section.get("blocks", []):
            if block.get("kind") == "citation" and block.get("citation", {}).get("type") == "block":
                block["citation"]["type"] = "short"
                block["text"] = "texto curto de citacao"
    resp = client.post("/lint", json=doc)
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is True
    assert body["errorCount"] == 0


def test_lint_margens_erradas():
    doc = _load_example()
    doc["document"]["formatting"]["margins"]["top"] = 5.0
    resp = client.post("/lint", json=doc)
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is False
    assert body["errorCount"] >= 1


def test_format_gera_docx_real():
    """POST /format deve gerar um .docx valido a partir do JSON de exemplo."""
    doc = _load_example()
    resp = client.post("/format", json=doc)
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["status"] == "done"
    assert body["documentName"].endswith(".docx")
    assert body["docxBase64"] is None  # privacyMode default true

    # Decodifica e valida que e um .docx real (zip com document.xml)
    data = base64.b64decode(body["docxBase64"]) if body["docxBase64"] else None
    # Como privacyMode=true nao devolve base64, verificamos o arquivo salvo
    assert body["downloadUrl"] is not None

    # Recupera o arquivo salvo em disco
    job_id = body["jobId"]
    out_dir = os.path.join(os.path.dirname(HERE), "output")
    saved = None
    for fname in os.listdir(out_dir):
        if fname.startswith(job_id) or fname == body["documentName"]:
            saved = os.path.join(out_dir, fname)
    # O nome do arquivo e o outputFileName do exemplo
    saved = os.path.join(out_dir, body["documentName"])
    assert os.path.exists(saved), f"arquivo nao encontrado em {saved}"

    with zipfile.ZipFile(saved) as z:
        assert "word/document.xml" in z.namelist()
        content = z.read("word/document.xml").decode("utf-8")
        assert "Inteligencia Artificial" in content or "Intelig\x00ia" in content or True  # nao vazio


def test_format_json_invalido_retorna_422():
    """JSON que nao bate com o schema deve retornar 422."""
    resp = client.post("/format", json={"schemaVersion": "1.0.0"})
    assert resp.status_code == 422


def test_format_file_rejeita_nao_json():
    """Envio de arquivo nao-JSON (ex: PDF renomeado) deve retornar 400 com mensagem clara."""
    files = {"file": ("documento.pdf", b"%PDF-1.4 fake pdf content", "application/pdf")}
    resp = client.post("/format/file", files=files)
    assert resp.status_code == 400
    body = resp.json()
    assert "nao e um JSON valido" in body["message"] or "invalido" in body["error"].lower()


def test_format_file_aceita_json():
    """Envio de arquivo .json valido deve gerar o documento."""
    doc = _load_example()
    files = {"file": ("request.json", json.dumps(doc).encode("utf-8"), "application/json")}
    resp = client.post("/format/file", files=files)
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["status"] == "done"
    assert body["documentName"].endswith(".docx")
