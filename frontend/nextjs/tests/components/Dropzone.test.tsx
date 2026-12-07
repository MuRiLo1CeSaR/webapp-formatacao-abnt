import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { Dropzone } from "../../components/dropzone";

describe("Dropzone", () => {
  it("exibe a zona customizada com o formato aceito", () => {
    render(<Dropzone accept=".docx" onFileChange={vi.fn()} />);
    expect(
      screen.getByText(/Arraste o \.docx do seu trabalho/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Arraste o arquivo DOCX/i })
    ).toBeInTheDocument();
  });

  it("emite o arquivo ao soltar um .docx na zona", () => {
    const onFileChange = vi.fn();
    const { container } = render(
      <Dropzone accept=".docx" onFileChange={onFileChange} />
    );
    const zone = container.querySelector('[role="button"]') as HTMLElement;

    const file = new File(
      ["conteudo fake"],
      "relatorio.docx",
      { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }
    );

    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(onFileChange).toHaveBeenCalledTimes(1);
    expect(onFileChange.mock.calls[0][0].name).toBe("relatorio.docx");
  });

  it("nao emite e entra em estado de rejeicao para arquivo nao aceito", () => {
    const onFileChange = vi.fn();
    const { container } = render(
      <Dropzone accept=".docx" onFileChange={onFileChange} />
    );
    const zone = container.querySelector('[role="button"]') as HTMLElement;

    const file = new File(["%PDF-1.4 fake"], "documento.pdf", {
      type: "application/pdf",
    });

    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(onFileChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Só aceita DOCX/i)).toBeInTheDocument();
  });
});
