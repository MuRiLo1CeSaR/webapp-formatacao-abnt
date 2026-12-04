import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { API_BASE, AbntApiError, healthCheck } from "../../lib/api";

const originalFetch = globalThis.fetch;

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("lib/api", () => {
  it("healthCheck chama GET /health e devolve o status", async () => {
    const fetch = vi.mocked(globalThis.fetch);
    fetch.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ status: "ok", service: "ABNT", version: "1.0.0" }),
        { status: 200 }
      )
    );

    const result = await healthCheck();

    expect(result).toEqual({ status: "ok", service: "ABNT", version: "1.0.0" });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE}/health`,
      expect.objectContaining({ method: "GET" })
    );
  });

  it("resposta 422 lança AbntApiError com o detalhe do corpo", async () => {
    const fetch = vi.mocked(globalThis.fetch);
    fetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "campo invalido" }), { status: 422 })
    );

    await expect(healthCheck()).rejects.toMatchObject({
      status: 422,
      message: "campo invalido",
      name: "AbntApiError",
    });
  });

  it("resposta 400 do arquivo invalido lança AbntApiError", async () => {
    const fetch = vi.mocked(globalThis.fetch);
    fetch.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ message: "Nao e um JSON valido" }),
        { status: 400 }
      )
    );

    await expect(healthCheck()).rejects.toMatchObject({
      status: 400,
      name: "AbntApiError",
    });
  });

  it("falha de rede lança erro (tratado pelo ErrorBanner no frontend)", async () => {
    const fetch = vi.mocked(globalThis.fetch);
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(healthCheck()).rejects.toThrow(TypeError);
  });
});
