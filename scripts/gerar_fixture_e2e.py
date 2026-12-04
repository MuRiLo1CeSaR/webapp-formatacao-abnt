"""Gera o fixture .docx usado pelo teste E2E (upload -> lint -> preview -> download)."""

from docx import Document
from docx.shared import Pt

doc = Document()

# Estilo base para parecer um documento real
style = doc.styles["Normal"]
style.font.name = "Arial"
style.font.size = Pt(12)

doc.add_heading("Relatorio E2E", level=1)
doc.add_paragraph(
    "Este paragrafo foi gerado automaticamente para o teste de fluxo "
    "end-to-end do Web App Formatacao ABNT."
)
doc.add_paragraph(
    "Segunda linha de conteudo, para validar a extracao de blocos de paragrafo "
    "pelo Mammoth.js no lado do cliente."
)

out = "frontend/nextjs/e2e/fixtures/entrada.docx"
doc.save(out)
print(f"fixture gerado: {out}")
