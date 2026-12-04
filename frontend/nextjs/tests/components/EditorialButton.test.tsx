import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { EditorialButton } from "../../components/editorial-button";

describe("EditorialButton", () => {
  it("renderiza o label e chama onClick ao clicar", () => {
    const onClick = vi.fn();
    render(
      <EditorialButton variant="primary" size="lg" onClick={onClick}>
        Gerar .docx
      </EditorialButton>
    );

    const button = screen.getByRole("button", { name: /Gerar .docx/ });
    expect(button).toBeInTheDocument();
    expect(button.disabled).toBe(false);

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("desabilita o button quando prop disabled e nao chama onClick", () => {
    const onClick = vi.fn();
    render(<EditorialButton disabled onClick={onClick}>Desativado</EditorialButton>);

    const button = screen.getByRole("button", { name: /Desativado/ });
    expect(button.disabled).toBe(true);

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
