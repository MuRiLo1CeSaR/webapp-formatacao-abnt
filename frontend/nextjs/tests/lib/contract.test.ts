import { describe, expect, it } from "vitest";

import {
  ABNT_DEFAULTS,
  defaultMetadata,
  emptyDocument,
} from "../../lib/contract";

describe("lib/contract", () => {
  it("ABNT_DEFAULTS segue a NBR 14724", () => {
    expect(ABNT_DEFAULTS.pageSize).toBe("A4");
    expect(ABNT_DEFAULTS.margins).toEqual({
      top: 3,
      bottom: 2,
      left: 3,
      right: 2,
      binding: 0,
    });
    expect(ABNT_DEFAULTS.font).toEqual({ family: "Arial", size: 12 });
    expect(ABNT_DEFAULTS.lineSpacing).toBe(1.5);
    expect(ABNT_DEFAULTS.textAlignment).toBe("justified");
    expect(ABNT_DEFAULTS.paragraphIndent).toBe(1.5);
  });

  it("defaultMetadata extrai o titulo do nome do arquivo", () => {
    const meta = defaultMetadata("minha monografia.docx");
    expect(meta.title).toBe("minha monografia");
    expect(meta.author.name).toBe("");
    expect(meta.institution).toBe("");
    expect(meta.course).toBe("");
    expect(meta.workType).toBe("outro");
  });

  it("emptyDocument cria capa e corpo com formatacao padrao", () => {
    const doc = emptyDocument("trabalho.docx");
    expect(doc.sections.map((s) => s.type)).toEqual(["cover", "body"]);
    expect(doc.formatting).toEqual(ABNT_DEFAULTS);
    expect(doc.metadata.title).toBe("trabalho");
  });
});
