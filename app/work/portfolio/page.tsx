import type { Metadata } from "next";
import { CaseStory } from "@/components/case-study/CaseStory";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "Portfolio case study | Andrei Sanchez",
  "How Andrei Sanchez designed and built this portfolio in Next.js: one person and two sides, the code and the camera, in black, white and one red.",
  "/work/portfolio",
);

export default function PortfolioCasePage() {
  return <CaseStory id="portfolio" />;
}
