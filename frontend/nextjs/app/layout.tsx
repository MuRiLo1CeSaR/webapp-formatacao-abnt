import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Instrument_Sans, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: false,
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ABNT Editorial — formatação de TCC e artigos",
    template: "%s · ABNT Editorial",
  },
  description:
    "Revise margens, entrelinha, citações e referências de um .docx pelas normas ABNT e baixe o arquivo formatado. O documento é lido no seu navegador.",
  applicationName: "ABNT Editorial",
  authors: [{ name: "ABNT Editorial" }],
  keywords: [
    "ABNT",
    "TCC",
    "formatação acadêmica",
    "NBR 14724",
    "NBR 6023",
    "NBR 10520",
  ],
};

export const viewport: Viewport = {
  themeColor: "#f7f5f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${newsreader.variable} ${instrumentSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
