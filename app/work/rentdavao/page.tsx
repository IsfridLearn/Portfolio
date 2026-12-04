import type { Metadata } from "next";
import { CaseStory } from "@/components/case-study/CaseStory";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "RentDavao case study | Andrei Sanchez",
  "RentDavao, an Android rental marketplace for Davao City by Andrei Sanchez, built in Java with Firebase.",
  "/work/rentdavao",
);

export default function RentDavaoCasePage() {
  return <CaseStory id="rentdavao" />;
}
