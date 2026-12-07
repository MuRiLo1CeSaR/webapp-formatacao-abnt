import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PrivacySeal } from "../../components/privacy-seal";

describe("PrivacySeal", () => {
  it("exibe o selo de privacidade com texto de processamento client-side", () => {
    render(<PrivacySeal />);

    expect(
      screen.getByText(/O \.docx fica no seu navegador/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Só o texto extraído vai para o servidor/i)
    ).toBeInTheDocument();
  });
});
