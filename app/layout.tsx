import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { pageMetadata, siteUrl } from "@/data/site";
import "./globals.css";

// Archivo carries the name and the titles, at two widths from its width axis;
// Geist carries reading and the interface; Geist Mono only the small facts.
const display = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

const sans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/favicon.svg" },
  ...pageMetadata(
    "Andrei Sanchez | Developer and creative technologist",
    "Andrei Sanchez is a second-year BSIT student in Davao City who builds for the web and Android, with a creative background as a model, brand ambassador and pageant titleholder.",
  ),
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
