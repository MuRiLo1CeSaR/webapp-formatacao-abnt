"""Testes de configuracao (app/core/config.py)."""

import os

from app.core.config import Settings


def test_config_valores_padrao():
    s = Settings()
    assert s.app_name == "Web App Formatação ABNT"
    assert s.version == "1.0.0"
    assert s.debug is False
    assert s.cors_origins == ["*"]
    assert s.output_dir == "output"
    assert s.upload_dir == "uploads"


def test_config_sobreescrito_por_variaveis_de_ambiente(monkeypatch):
    monkeypatch.setenv("APP_NAME", "ABNT Teste")
    monkeypatch.setenv("APP_VERSION", "2.0.0")
    monkeypatch.setenv("DEBUG", "true")
    monkeypatch.setenv("OUTPUT_DIR", "/tmp/saida-abnt")
    s = Settings()
    assert s.app_name == "ABNT Teste"
    assert s.version == "2.0.0"
    assert s.debug is True
    assert s.output_dir == "/tmp/saida-abnt"
