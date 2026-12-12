import Link from "next/link";
import { caseStudyHref, projects } from "@/data/projects";

/** On to the next project's case study, and back to the work. */
export function CaseStudyPager({ id }: { id: string }) {
  const index = projects.findIndex((project) => project.id === id);
  const next = projects[(index + 1) % projects.length];

  return (
    <nav className="pager" aria-label="Projects">
      {next.id !== id && (
        <Link className="pager-next" href={caseStudyHref(next)}>
          <span className="pager-ix t-meta">
            <span>Next case</span>
            <span>{next.category}</span>
          </span>
          <span className="pager-title">
            {next.title} <span className="pager-arw" aria-hidden="true">→</span>
          </span>
        </Link>
      )}
      <div className="pager-foot">
        <Link className="lnk" href="/#projects">
          <span className="arw-l" aria-hidden="true">←</span> Back to the work
        </Link>
        <Link className="lnk" href="/work">
          All projects <span className="arw" aria-hidden="true">→</span>
        </Link>
      </div>
    </nav>
  );
}
