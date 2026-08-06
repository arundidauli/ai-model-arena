import type { Metadata } from "next";
import { Bebas_Neue, Inter, Orbitron } from "next/font/google";
import "./globals.css";

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://arundidauli.github.io/ai-model-arena"),
  title: {
    default: "Model Arena",
    template: "%s — Model Arena",
  },
  description:
    "Model Arena — pick your AI fighter and watch LLMs clash in a neon cyberpunk showdown. Choose Sonnet 5, GPT-5.1, Gemini 3 Pro, Grok 5 and more, then battle to the K.O.",
  keywords: [
    "AI arena",
    "LLM battle",
    "Model Arena",
    "AI fighters",
    "cyberpunk",
    "Sonnet 5",
    "GPT-5.1",
    "Gemini 3 Pro",
    "Grok 5",
    "Llama 4",
  ],
  authors: [{ name: "Arundidauli" }],
  creator: "Arundidauli",
  applicationName: "Model Arena",
  robots: { index: true, follow: true },
  alternates: {
    canonical: "https://arundidauli.github.io/ai-model-arena/",
  },
  openGraph: {
    type: "website",
    url: "https://arundidauli.github.io/ai-model-arena/",
    siteName: "Model Arena",
    title: "Model Arena — AI Fighters Battle in a Cyberpunk Arena",
    description:
      "Pick your AI fighter and watch LLMs clash in a neon cyberpunk showdown. Who takes the K.O.?",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Model Arena — AI Fighters Battle in a Cyberpunk Arena",
    description:
      "Pick your AI fighter and watch LLMs clash in a neon cyberpunk showdown. Who takes the K.O.?",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebas.variable} ${orbitron.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
