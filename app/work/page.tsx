import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaseStudyFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { caseStudyHref, projects } from "@/data/projects";
import { pageMetadata } from "@/data/site";

export const metadata: Metadata = pageMetadata(
  "Selected work | Andrei Sanchez",
  "Every software project by Andrei Sanchez—real screenshots, stack, and engineering case studies.",
  "/work",
);

export default function WorkIndexPage() {
  return (
    <PageShell activeSection="projects" navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className="index-head">
        <p className="index-ix t-meta">
          <span>Selected work</span>
          <span>{projects.length} projects</span>
        </p>
        <h1 className="index-title">All projects</h1>
      </header>
      <ul className="index-list">
        {projects.map((project, idx) => {
          const leadShot = project.shots[0];
          const isLive = project.label === "Live";
          return (
            <li key={project.id}>
              <Link className="index-row" href={caseStudyHref(project)}>
                <div className="index-thumb">
                  {leadShot ? (
                    <Image
                      src={leadShot.src}
                      alt={leadShot.alt}
                      width={leadShot.width}
                      height={leadShot.height}
                      sizes="(max-width: 719px) 100vw, 240px"
                    />
                  ) : (
                    <div className="index-thumb-mark">
                      {project.cover.kind === "logo" ? (
                        // eslint-disable-next-line @next/next/no-img-element -- small SVG brand mark
                        <img src={project.cover.src} alt="" width={44} height={44} loading="lazy" />
                      ) : (
                        <span className="t-meta" translate="no">
                          {project.title}
                        </span>
                      )}
                      <span className="t-meta">{project.category}</span>
                    </div>
                  )}
                </div>

                <div className="index-body">
                  <div className="index-top">
                    <span className="index-name" translate="no">
                      <span className="index-num t-meta">0{idx + 1}</span>
                      {project.title}
                    </span>
                    <span className="index-meta t-meta">
                      <span className={isLive ? "index-dot" : "index-ring"} aria-hidden="true" />
                      <span>
                        {project.category} · <b>{project.label}</b>
                      </span>
                    </span>
                  </div>
                  <p className="index-blurb">{project.blurb}</p>
                  <p className="index-call">{project.pitch.call}</p>
                  <div className="index-stack t-meta" translate="no">
                    [ {project.stack.join(" · ")} ]
                  </div>
                </div>

                <span className="index-go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
