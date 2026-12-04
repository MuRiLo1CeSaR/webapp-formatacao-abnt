import { describe, expect, it } from "vitest";

import { htmlToFormatRequest } from "../../lib/mammoth-converter";

describe("lib/mammoth-converter", () => {
  it("converte HTML simples em FormatRequest com metadados do documento", () => {
    const request = htmlToFormatRequest(
      "<h1>Título da Obra</h1><p>Parágrafo de teste.</p>",
      "trabalho.docx"
    );

    expect(request.schemaVersion).toBe("1.0.0");
    expect(request.document.metadata.title).toBe("Título da Obra");
    expect(request.document.metadata.author.name).toBe("");
    expect(request.document.formatting.pageSize).toBe("A4");
    expect(request.document.formatting.font).toEqual({ family: "Arial", size: 12 });
    expect(request.document.sections).toHaveLength(1);
    expect(request.document.sections[0].blocks[0].kind).toBe("heading");
    expect(request.document.sections[0].blocks[0].text).toBe("T\u00edtulo da Obra");
    expect(request.document.sections[0].blocks[1].kind).toBe("paragraph");
    expect(request.document.sections[0].blocks[1].text).toBe("Par\u00e1grafo de teste.");
    expect(request.options?.outputFileName).toBe("trabalho_formatado.docx");
    // O .docx original nunca sai do navegador: privacyMode false devolve base64.
    expect(request.options?.privacyMode).toBe(false);
  });
});
