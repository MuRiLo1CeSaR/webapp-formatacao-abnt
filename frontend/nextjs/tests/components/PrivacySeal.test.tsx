import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PrivacySeal } from "../../components/privacy-seal";

describe("PrivacySeal", () => {
  it("exibe o selo de privacidade com texto de processamento client-side", () => {
    render(<PrivacySeal />);

    const seal = screen.getByRole("note", { name: /selo de privacidade/i });
    expect(seal).toBeInTheDocument();
    expect(screen.getByText(/arquivo nunca sai do navegador/i)).toBeInTheDocument();
    expect(
      screen.getByText(/processamento 100% client-side via Mammoth\.js/i)
    ).toBeInTheDocument();
  });
});
