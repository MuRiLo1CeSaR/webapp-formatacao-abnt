"""Aplicacao FastAPI — Web App Formatação ABNT (FASE 2: Backend).

Rotas:
- GET  /health          -> health check
- POST /lint            -> validacao ABNT do JSON de entrada (sem gerar .docx)
- POST /format          -> validacao + geracao de .docx real com python-docx
- POST /format/file     -> envio de arquivo (rejeita nao-JSON com 400)
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.core.config import settings

app = FastAPI(title=settings.app_name, version=settings.version)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.get("/", tags=["root"])
def root():
    return {
        "service": settings.app_name,
        "version": settings.version,
        "docs": "/docs",
        "endpoints": ["GET /health", "POST /lint", "POST /format", "POST /format/file"],
    }
