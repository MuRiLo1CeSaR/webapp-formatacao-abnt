import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Literata, Public_Sans } from "next/font/google";
import "./globals.css";

const literata = Literata({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-literata",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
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
      className={`${literata.variable} ${publicSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
