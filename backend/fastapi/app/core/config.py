"""Configuracao central do backend."""

import os


class Settings:
    def __init__(self) -> None:
        self.app_name = os.getenv("APP_NAME", "Web App Formatação ABNT")
        self.version = os.getenv("APP_VERSION", "1.0.0")
        self.debug = os.getenv("DEBUG", "false").lower() == "true"
        self.cors_origins = ["*"]
        self.output_dir = os.getenv("OUTPUT_DIR", "output")
        self.upload_dir = os.getenv("UPLOAD_DIR", "uploads")


settings = Settings()
