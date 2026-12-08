import { test, expect } from "@playwright/test";

const FIXTURE = "e2e/fixtures/entrada.docx";

test("fluxo completo: upload .docx -> lint -> preview -> download, apenas JSON trafega", async ({ page }) => {
  const captured: Array<{
    url: string;
    method: string;
    contentType: string;
    body: unknown;
  }> = [];

  page.on("request", (request) => {
    if (request.url().includes("/lint") || request.url().includes("/format")) {
      let body: unknown = null;
      if (request.postData()) {
        try {
          body = JSON.parse(request.postData()!);
        } catch {
          body = request.postData();
        }
      }
      captured.push({
        url: request.url(),
        method: request.method(),
        contentType: request.headers()["content-type"] ?? "",
        body,
      });
    }
  });

  await page.goto("/");

  // Upload via input oculto do Dropzone customizado (UI custom, nenhum input nativo visível).
  await page.setInputFiles('input[type="file"]', FIXTURE);

  // Revisão com o linter ABNT (chama POST /lint apenas com JSON).
  await page.getByRole("button", { name: /Conferir normas ABNT/ }).click();

  // Painel de revisão aparece com o título da prova.
  await expect(page.getByText("Revisão das normas")).toBeVisible();

  // Gera o .docx (chama POST /format apenas com JSON) e avança para download.
  await page.getByRole("button", { name: /Gerar \.docx e baixar/ }).click();
  await expect(page.getByRole("link", { name: /Baixar \.docx formatado/ })).toBeVisible();

  // Auditoria: /lint e /format receberam somente JSON estrutural (contrato),
  // nunca o arquivo .docx original (que nunca sai do navegador).
  expect(captured.length).toBeGreaterThanOrEqual(2);
  expect(captured.some((r) => r.url.includes("/lint"))).toBeTruthy();
  expect(captured.some((r) => r.url.includes("/format"))).toBeTruthy();
  for (const req of captured) {
    expect(req.method).toBe("POST");
    expect(req.contentType).toContain("application/json");
    expect(req.body).not.toBeNull();
    expect(typeof req.body).toBe("object");
    // Estrutura do contrato front->back, nunca o binario do .docx
    expect(req.body).toHaveProperty("document");
    expect(req.body).toHaveProperty("schemaVersion");
    const raw = requestBodyRaw(req);
    expect(raw).not.toContain("%PDF");
    expect(raw).not.toMatch(/^PK/);
  }
});

function requestBodyRaw(req: { body: unknown }): string {
  return typeof req.body === "string" ? req.body : JSON.stringify(req.body);
}
