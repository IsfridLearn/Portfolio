import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/data/profile";

/**
 * The footer sits under the page and is uncovered as the last section lifts off it
 * (footer.css): a row with the copyright and the way back, then the name set across the
 * full width. On the homepage the name rises as it is uncovered (components/home/Transitions.tsx).
 */
function FooterFrame({ children }: { children: ReactNode }) {
  return (
    <footer className="foot" data-ground="black">
      <div className="foot-row">
        <p className="foot-copy t-meta">
          © 2026 {profile.first} {profile.last}, {profile.location}
        </p>
        {children}
      </div>
      <div className="foot-mark" aria-hidden="true">
        <p className="foot-name">
          {profile.first} {profile.last}
          <span className="foot-caret" />
        </p>
      </div>
    </footer>
  );
}

/** The homepage footer, with a way back to the top. */
export function ArchiveFooter() {
  return (
    <FooterFrame>
      <a className="lnk" href="#home">
        Back to top <span aria-hidden="true">↑</span>
      </a>
    </FooterFrame>
  );
}

export function CaseStudyFooter() {
  return (
    <FooterFrame>
      <Link className="lnk" href="/#work">
        Back to the work <span className="arw" aria-hidden="true">→</span>
      </Link>
    </FooterFrame>
  );
}
