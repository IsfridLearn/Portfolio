import Link from "next/link";
import { profile } from "@/data/profile";

function Copyright() {
  return (
    <p className="foot-copy t-meta">
      © 2026 {profile.first} {profile.last}, {profile.location}
    </p>
  );
}

/** The homepage footer: a black strip under the red close, with a way back to the top. */
export function ArchiveFooter() {
  return (
    <footer className="foot" data-ground="black">
      <Copyright />
      <a className="lnk" href="#home">
        Back to top <span aria-hidden="true">↑</span>
      </a>
    </footer>
  );
}

export function CaseStudyFooter() {
  return (
    <footer className="foot" data-ground="black">
      <Copyright />
      <Link className="lnk" href="/#work">
        Back to the work <span className="arw" aria-hidden="true">→</span>
      </Link>
    </footer>
  );
}
