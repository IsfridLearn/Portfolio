import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Martian_Mono } from "next/font/google";
import { pageMetadata, siteUrl } from "@/data/site";
import "./globals.css";

// One text face (400/500/600 only — no unused weights) and one variable mono with condensed width axis.
const sans = Host_Grotesk({
  variable: "--hp-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = Martian_Mono({
  variable: "--hp-mono",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/favicon.svg" },
  ...pageMetadata(
    "Andrei Sanchez | Software developer",
    "Andrei Sanchez is a software developer and second-year BSIT student in Davao City who builds full-stack web apps with Next.js and Supabase, and Android apps in Java.",
  ),
};

export const viewport: Viewport = {
  themeColor: "#090909",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
