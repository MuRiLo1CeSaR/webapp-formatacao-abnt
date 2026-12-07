import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { MetadataForm } from "../../components/metadata-form";
import type { AbntDocument } from "../../lib/contract";

const baseDocument: AbntDocument = {
  metadata: {
    title: "",
    author: { name: "" },
    institution: "",
    course: "",
    workType: "outro",
  },
  formatting: {
    pageSize: "A4",
    orientation: "portrait",
    margins: { top: 3, bottom: 2, left: 3, right: 2 },
    font: { family: "Arial", size: 12 },
    lineSpacing: 1.5,
    textAlignment: "justified",
    paragraphIndent: 1.5,
    spaceBeforeParagraph: 0,
    spaceAfterParagraph: 0,
  },
  sections: [{ type: "body", blocks: [] }],
};

describe("MetadataForm", () => {
  it("renderiza os campos obrigatorios do contrato ABNT", () => {
    const onChange = vi.fn();
    render(<MetadataForm document={baseDocument} onChange={onChange} />);

    expect(screen.getByPlaceholderText(/Ex: Intelig\u00eancia/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Ex: Maria da Silva/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Ex: Universidade Federal/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Ex: Engenharia de Computa\u00e7\u00e3o/)).toBeInTheDocument();
    expect(screen.getByDisplayValue(/Outro/)).toBeInTheDocument();
  });

  it("notifica mudanca ao editar o titulo", () => {
    const onChange = vi.fn();
    render(<MetadataForm document={baseDocument} onChange={onChange} />);

    const input = screen.getByPlaceholderText(/Ex: Intelig\u00eancia/);
    fireEvent.input(input, { target: { value: "Nova monografia" } });
    expect(onChange).toHaveBeenCalled();
    const doc = onChange.mock.calls[0][0] as AbntDocument;
    expect(doc.metadata.title).toBe("Nova monografia");
  });

  it("aplica mudanca de entrelinha no documento (nao em uma chave extra)", () => {
    const onChange = vi.fn();
    render(<MetadataForm document={baseDocument} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Entrelinha"), {
      target: { value: "2" },
    });

    expect(onChange).toHaveBeenCalled();
    const doc = onChange.mock.calls[0][0] as AbntDocument;
    expect(doc.formatting.lineSpacing).toBe(2);
    expect(doc).not.toHaveProperty("document");
  });
});
