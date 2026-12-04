from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Any

app = FastAPI(title="Web App Formatação ABNT", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FormatResponse(BaseModel):
    jobId: str
    status: str  # queued | processing | done | error
    documentName: Optional[str] = None
    downloadUrl: Optional[str] = None
    docxBase64: Optional[str] = None
    pageCount: Optional[int] = None
    wordCount: Optional[int] = None
    warnings: Optional[List[str]] = None
    error: Optional[str] = None
    generatedAt: Optional[str] = None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/format", response_model=FormatResponse)
def format_document(payload: Any):
    """Recebe o payload estrutural (contrato shared/schema) e devolve a resposta de geração."""
    return FormatResponse(
        jobId="fmt_stub",
        status="queued",
        documentName=None,
        downloadUrl=None,
        docxBase64=None,
        pageCount=None,
        wordCount=None,
        warnings=[],
        error=None,
        generatedAt=None,
    )
