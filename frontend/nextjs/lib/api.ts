// Cliente da API FastAPI (FASE 2).
// Endpoints: GET /health, POST /lint, POST /format
// Apenas JSON estrutural trafega — o arquivo .docx original nunca sai do navegador.

import type { FormatRequest, FormatResponse, LintResponse } from "./contract";

function getDefaultApiBase(): string {
  // No navegador, detecta o host atual para funcionar em qualquer máquina/IP
  if (typeof window !== "undefined" && window.location) {
    return `http://${window.location.hostname}:8000`;
  }
  // Fallback para SSR / Node
  return (process.env.NEXT_PUBLIC_API_BASE as string | undefined) ?? "http://localhost:8000";
}

export const API_BASE = getDefaultApiBase();

export class AbntApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "AbntApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    let detail = `Erro ${res.status} ao chamar ${path}`;
    try {
      const body = await res.json();
      detail = body.message ?? body.detail ?? body.error ?? JSON.stringify(body);
    } catch {
      // corpo não é JSON; mantém o detail genérico
    }
    throw new AbntApiError(res.status, String(detail));
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function apiErrorMessage(err: unknown): string {
  if (err instanceof AbntApiError) {
    switch (err.status) {
      case 400:
        return `Requisição rejeitada pelo servidor (400): ${err.message}`;
      case 422:
        return `Dados inválidos para o contrato ABNT (422): ${err.message}`;
      case 500:
        return `Falha interna do servidor ao gerar o documento (500): ${err.message}`;
      default:
        return `Erro ${err.status} da API: ${err.message}`;
    }
  }
  if (err instanceof TypeError && /fetch|Failed to fetch/.test(err.message ?? "")) {
    console.error("[ABNT] Erro de rede/fetch ao chamar backend:", err);
    return `Não foi possível alcançar o backend em ${API_BASE}. Verifique se o FastAPI está rodando.`;
  }
  console.error("[ABNT] Erro inesperado ao comunicar com o backend:", err);
  return "Erro inesperado ao comunicar com o backend. Tente novamente.";
}

export async function healthCheck(): Promise<{ status: string; service: string; version: string }> {
  return request<{ status: string; service: string; version: string }>("/health", { method: "GET" });
}

export async function lintDocument(payload: FormatRequest): Promise<LintResponse> {
  return request<LintResponse>("/lint", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function formatDocument(payload: FormatRequest): Promise<FormatResponse> {
  return request<FormatResponse>("/format", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}


