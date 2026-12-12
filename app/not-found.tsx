import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "Page not found | Andrei Sanchez",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageShell navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className="index-head missing">
        <p className="index-ix t-meta">
          <span>404</span>
          <span>Not found</span>
        </p>
        <h1 className="index-title">Nothing here.</h1>
        <p className="missing-text">There is no page at this address. It may have moved, or the link has a typo.</p>
        <div className="missing-actions">
          <Link className="btn" href="/">
            Front page <span className="arw" aria-hidden="true">→</span>
          </Link>
          <Link className="lnk" href="/work">
            All projects <span className="arw" aria-hidden="true">→</span>
          </Link>
        </div>
      </header>
    </PageShell>
  );
}
