import type { Metadata } from "next";
import { Forum, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const forum = Forum({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TokenSlash — Deterministic LLM Cost Optimizer",
  description:
    "Audit your monthly LLM API spend across 18 models and 6 providers with deterministic sequential savings math.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${forum.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#1C1917] font-sans">
        {children}
      </body>
    </html>
  );
}
