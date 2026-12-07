import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { LinterPanel } from "../../components/linter-panel";

describe("LinterPanel", () => {
  it("mostra estado vazio quando nao ha avisos", () => {
    render(<LinterPanel items={[]} />);
    expect(
      screen.getByText(/Nada fora da norma nas regras verificadas/i)
    ).toBeInTheDocument();
  });

  it("lista os avisos com regra e severidade", () => {
    const items = [
      {
        id: "v1",
        severity: "error" as const,
        message: "Margem superior errada",
        rule: "NBR 14724 - margens",
      },
      {
        id: "v2",
        severity: "warn" as const,
        message: "Espacamento diferente de 1,5",
        rule: "NBR 14724 - espacamento entre linhas",
      },
    ];
    render(<LinterPanel items={items} />);
    expect(screen.getByText(/Margem superior errada/)).toBeInTheDocument();
    expect(screen.getByText(/NBR 14724 - margens/)).toBeInTheDocument();
    expect(screen.getByText("Erro")).toBeInTheDocument();
    expect(screen.getByText("Aviso")).toBeInTheDocument();
  });

  it("dispensa um aviso individual e limpa todos", () => {
    const onDismiss = vi.fn();
    const onClear = vi.fn();
    const items = [
      { id: "v1", severity: "error" as const, message: "Aviso um" },
      { id: "v2", severity: "warn" as const, message: "Aviso dois" },
    ];
    render(
      <LinterPanel items={items} onDismiss={onDismiss} onClear={onClear} />
    );

    fireEvent.click(screen.getByRole("button", { name: /Dispensar: Aviso um/ }));
    expect(screen.queryByText(/Aviso um/)).not.toBeInTheDocument();
    expect(screen.getByText(/Aviso dois/)).toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Dispensar todos/ }));
    expect(screen.queryByText(/Aviso dois/)).not.toBeInTheDocument();
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
