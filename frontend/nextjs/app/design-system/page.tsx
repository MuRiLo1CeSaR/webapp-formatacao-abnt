import type { Metadata } from "next";
import { DesignSystemPreview } from "../../components/design-system-preview";

export const metadata: Metadata = {
  title: "Sistema de design",
  description:
    "Tokens, tipografia, componentes e notas de acessibilidade do sistema editorial ABNT.",
};

export default function DesignSystemPage() {
  return <DesignSystemPreview />;
}
