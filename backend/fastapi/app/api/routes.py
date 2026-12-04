"""Endpoints da API: /lint, /format e /health."""

from __future__ import annotations

import base64
import os
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, UploadFile, File, Body
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.abnt_rules import expected_margins
from app.models.contract import FormatRequest, FormatResponse
from app.services.linter import lint_document, lint_response
from app.services.docx_builder import build_docx

router = APIRouter()

# Diretorio de saida dos documentos gerados
OUTPUT_DIR = settings.output_dir
os.makedirs(OUTPUT_DIR, exist_ok=True)

ABNT_MARGINS = expected_margins()
ABNT_FONT_SIZE = 12  # pt, NBR 14724


@router.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Health check da API."""
    return {"status": "ok", "service": settings.app_name, "version": settings.version}


@router.post("/lint", tags=["lint"])
def lint(payload: Any = Body(...)) -> dict[str, Any]:
    """Valida um payload FormatRequest contra as normas ABNT.

    Retorna a lista de violacoes encontradas (margens, fonte, citacoes,
    ordem de secoes, etc.) sem gerar nenhum documento.
    """
    try:
        violations = lint_document(payload)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=400, detail=f"Falha ao executar o linter: {exc}")
    return lint_response(violations)


@router.post("/format", response_model=FormatResponse, tags=["format"])
def format_document(payload: Any = Body(...)) -> FormatResponse:
    """Recebe um FormatRequest, valida (linter) e gera um .docx real.

    - JSON invalido -> 422 (tratado pelo Pydantic/FastAPI)
    - PDF renomeado para .docx nao se aplica aqui (endpoint recebe JSON);
      o envio de arquivo nao-JSON gera 400 com mensagem clara.
    - Qualquer falha inesperada -> 500 tratado.
    """
    try:
        request = FormatRequest.model_validate(payload)
    except Exception as exc:
        # Erro de validacao do schema -> 422 com detalhe do campo
        raise HTTPException(status_code=422, detail=str(exc))

    # Executa o linter e coleta avisos (nao bloqueia a geracao por avisos)
    violations = lint_document(request)
    result = lint_response(violations)

    job_id = f"fmt_{uuid.uuid4().hex[:12]}"
    try:
        docx_stream, filename = build_docx(request)
    except Exception as exc:
        return FormatResponse(
            jobId=job_id,
            status="error",
            documentName=None,
            downloadUrl=None,
            docxBase64=None,
            pageCount=None,
            wordCount=None,
            warnings=[f"Linter: {len(result['violations'])} violacao(oes)"] if result["violations"] else [],
            error=f"Falha ao gerar o documento: {exc}",
            generatedAt=datetime.now(timezone.utc).isoformat(),
        )

    # Salva o .docx em disco
    out_path = os.path.join(OUTPUT_DIR, filename)
    with open(out_path, "wb") as f:
        f.write(docx_stream.getbuffer())

    # Contagem aproximada de palavras
    word_count = 0
    for section in request.document.sections:
        for block in section.blocks:
            if block.kind in ("paragraph", "heading", "citation", "footnote"):
                text = getattr(block, "text", "") or getattr(block, "footnote", None)
                if isinstance(text, str):
                    word_count += len(text.split())

    warnings = []
    if result["violations"]:
        warnings.append(f"Linter detectou {result['violationCount']} violacao(oe) ABNT")
        warnings.extend(v["message"] for v in result["errors"][:5])

    return FormatResponse(
        jobId=job_id,
        status="done",
        documentName=filename,
        downloadUrl=f"/downloads/{job_id}/{filename}",
        docxBase64=None if (request.options and request.options.privacyMode) else base64.b64encode(docx_stream.getvalue()).decode("ascii"),
        pageCount=None,
        wordCount=word_count or None,
        warnings=warnings or None,
        error=None,
        generatedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.post("/format/file", tags=["format"])
def format_document_from_file(file: UploadFile = File(...)) -> JSONResponse:
    """Recebe um arquivo enviado pelo frontend.

    Rejeita arquivos que nao sejam JSON (ex: PDF renomeado para .docx) com
    erro 400 e mensagem clara, conforme a regra de negocio.
    """
    filename = file.filename or ""
    content_type = file.content_type or ""

    # Aceita apenas JSON (application/json ou extensao .json)
    is_json = content_type == "application/json" or filename.lower().endswith(".json")
    if not is_json:
        return JSONResponse(
            status_code=400,
            content={
                "error": "Arquivo invalido",
                "message": (
                    f"O arquivo '{filename}' nao e um JSON valido. "
                    "Envie um arquivo JSON conforme o contrato de formatacao ABNT. "
                    "PDFs renomeados para .docx nao são aceitos."
                ),
                "receivedContentType": content_type,
            },
        )

    try:
        raw = file.file.read()
        import json

        payload = json.loads(raw.decode("utf-8"))
    except Exception as exc:
        return JSONResponse(
            status_code=400,
            content={
                "error": "JSON invalido",
                "message": f"Nao foi possivel decodificar o JSON do arquivo '{filename}': {exc}",
            },
        )

    # Reutiliza a logica do endpoint JSON
    try:
        request = FormatRequest.model_validate(payload)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    violations = lint_document(request)
    result = lint_response(violations)

    job_id = f"fmt_{uuid.uuid4().hex[:12]}"
    try:
        docx_stream, filename_out = build_docx(request)
    except Exception as exc:
        return JSONResponse(
            status_code=500,
            content={
                "error": "Falha ao gerar o documento",
                "message": str(exc),
            },
        )

    out_path = os.path.join(OUTPUT_DIR, filename_out)
    with open(out_path, "wb") as f:
        f.write(docx_stream.getbuffer())

    return JSONResponse(
        status_code=200,
        content={
            "jobId": job_id,
            "status": "done",
            "documentName": filename_out,
            "downloadUrl": f"/downloads/{job_id}/{filename_out}",
            "violationCount": result["violationCount"],
            "errorCount": result["errorCount"],
            "warningCount": result["warningCount"],
        },
    )
