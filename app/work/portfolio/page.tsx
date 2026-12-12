import type { Metadata } from "next";
import { CaseStory } from "@/components/case-study/CaseStory";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "Portfolio case study | Andrei Sanchez",
  "How Andrei Sanchez designed and built this developer portfolio in Next.js, TypeScript and plain CSS in black, white and one restrained red.",
  "/work/portfolio",
);

export default function PortfolioCasePage() {
  return <CaseStory id="portfolio" />;
}
