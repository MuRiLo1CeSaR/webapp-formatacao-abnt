import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ABNT Editorial — Formatação acadêmica",
    template: "%s · ABNT Editorial",
  },
  description:
    "Formatação de documentos acadêmicos segundo as normas ABNT, com revisão editorial e processamento 100% no navegador.",
  applicationName: "ABNT Editorial",
  authors: [{ name: "ABNT Editorial" }],
  keywords: [
    "ABNT",
    "formatação acadêmica",
    "NBR 14724",
    "normas ABNT",
    "editorial",
  ],
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400;1,600&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
