import Link from "next/link";
import type { ReactNode } from "react";
import { DavaoClock } from "@/components/hp/DavaoClock";
import { profile } from "@/data/profile";

/** The footer: one hairline row matching the homepage's calm dark bar. */
function FooterFrame({ children }: { children: ReactNode }) {
  return (
    <footer className="foot">
      <div className="foot-row">
        <p className="foot-copy t-meta">
          © 2026 <span translate="no">{profile.first} {profile.last}</span> · <DavaoClock />
        </p>
        {children}
      </div>
    </footer>
  );
}

export function CaseStudyFooter() {
  return (
    <FooterFrame>
      <Link className="lnk" href="/#projects">
        Back to the work <span className="arw" aria-hidden="true">→</span>
      </Link>
    </FooterFrame>
  );
}
