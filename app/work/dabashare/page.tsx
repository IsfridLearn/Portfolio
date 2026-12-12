import type { Metadata } from "next";
import { CaseStory } from "@/components/case-study/CaseStory";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "DabaShare case study | Andrei Sanchez",
  "How Andrei Sanchez built DabaShare, a live Next.js and Supabase skill-exchange app for students in Davao City, rebuilt from a plain-JavaScript class prototype.",
  "/work/dabashare",
);

export default function DabaSharePage() {
  return <CaseStory id="dabashare" />;
}
