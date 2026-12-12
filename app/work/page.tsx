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

export default function WorkIndexPage() {
  return (
    <PageShell activeSection="projects" navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className="index-head">
        <p className="index-ix t-meta">
          <span>Work</span>
          <span>{projects.length} projects</span>
        </p>
        <h1 className="index-title">All projects</h1>
      </header>
      <ul className="index-list">
        {projects.map((project) => (
          <li key={project.id}>
            <Link className="index-row" href={caseStudyHref(project)}>
              <span className="index-name" translate="no">
                {project.title}
              </span>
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
