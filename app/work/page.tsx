import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { caseStudyHref, projects } from "@/data/projects";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "All projects | Andrei Sanchez",
  "Every project by Andrei Sanchez, each with its own case study.",
  "/work",
);

const pad = (value: number) => String(value).padStart(2, "0");

export default function WorkIndexPage() {
  return (
    <PageShell activeSection="work" navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className="index-head" data-ground="black">
        <p className="index-ix t-meta">
          <span>Work</span>
          <span>{projects.length} projects</span>
        </p>
        <h1 className="index-title" data-rise>
          <span>
            <span>All projects</span>
          </span>
        </h1>
      </header>
      <ul className="index-list" data-ground="black">
        {projects.map((project, i) => (
          <li key={project.id}>
            <Link className="index-row" href={caseStudyHref(project)}>
              <span className="index-n">{pad(i + 1)}</span>
              <span className="index-name">{project.title}</span>
              <span className="index-blurb">{project.blurb}</span>
              <span className="index-meta t-meta">
                {project.category} · <b>{project.label}</b>
              </span>
              <span className="index-go" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
