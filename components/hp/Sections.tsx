import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { TemryshContact } from "@/components/hp/Contact";
import { GithubGraph } from "@/components/hp/GithubGraph";
import { WorkPlates, type MoreWorkItem, type PlateHighlight, type WorkPlateData } from "@/components/hp/WorkPlates";
import { contact } from "@/data/contact";
import { about, certificates, deck, footerLine, githubUser, stackRows, timeline } from "@/data/home";
import { projects } from "@/data/projects";
import { tintLines } from "@/lib/tint";

// Verified architectural metadata & tailored presentation layout per project (zero invented facts).
const PLATE_META: Record<
  string,
  {
    year: string;
    layout: WorkPlateData["layout"];
    subtitle: string;
    figCaption: string;
    highlights: PlateHighlight[];
  }
> = {
  isfridia: {
    year: "Nov 2026",
    layout: "flagship",
    subtitle: "Web app · Live · Solo full-stack",
    figCaption: "Catalog, comic details, and library screens",
    highlights: [
      {
        title: "Split caching",
        body: "Public pages stay cached while bookmarks & progress load per signed-in reader.",
      },
      {
        title: "Official chapters",
        body: "MangaDex metadata links strictly to official publisher chapters.",
      },
      {
        title: "Row-level security",
        body: "Supabase RLS enforces visitor, reader, and admin visibility at the database layer.",
      },
    ],
  },
  dabashare: {
    year: "May 2026",
    layout: "split-left",
    subtitle: "Web app · Live · Solo rebuild",
    figCaption: "Live landing & sign-in screens for Davao City students",
    highlights: [
      {
        title: "DB-side matching",
        body: "Matching runs in PostgreSQL and explains every study-partner suggestion.",
      },
      {
        title: "Realtime messaging",
        body: "Supabase postgres_changes delivers live chat while forms work without JS.",
      },
      {
        title: "RLS privacy rules",
        body: "Database access rules ensure blocked students never see each other.",
      },
    ],
  },
  rentdavao: {
    year: "Nov 2026",
    layout: "split-right",
    subtitle: "Android app · In development · Solo",
    figCaption: "Java client, on-device compression, Firebase Realtime DB",
    highlights: [
      {
        title: "Feature modules",
        body: "Activities & fragments grouped cleanly by sign-in, listings, tabs, and profile.",
      },
      {
        title: "On-device shrink",
        body: "Listing photos compress locally before encoding right into each record.",
      },
      {
        title: "Live RTDB sync",
        body: "Firebase Realtime Database pushes new and edited listings without refresh.",
      },
    ],
  },
};

function StackMark({ name }: { name: string }) {
  switch (name) {
    case "Next.js":
      return (
        <svg viewBox="0 0 256 256" aria-hidden="true">
          <circle cx="128" cy="128" r="128" fill="currentColor" />
          <path d="M212.6 224 98.3 76.8H76.8v102.4H94V98.7l105.1 135.7a128 128 0 0 0 13.5-10.4Z" fill="#090909" />
          <rect x="163.6" y="76.8" width="17" height="102.4" fill="#090909" />
        </svg>
      );
    case "React":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
        </svg>
      );
    case "TypeScript":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M6.5 10.5h6M9.5 10.5v7M14.5 16.4c.5.5 1.3.8 2.1.8 1.2 0 2-.6 2-1.5 0-1-.8-1.3-1.9-1.6-1-.3-1.8-.7-1.8-1.6 0-.9.8-1.5 1.9-1.5.8 0 1.4.2 1.8.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "JavaScript":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 10v5.2c0 1.2-.7 1.8-1.8 1.8-.7 0-1.3-.3-1.7-.8M14 16.3c.5.5 1.2.8 2 .8 1.1 0 1.9-.6 1.9-1.5 0-1-.7-1.3-1.8-1.6-1-.3-1.7-.7-1.7-1.5 0-.9.7-1.5 1.8-1.5.7 0 1.3.2 1.7.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "Java":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 11h11v4a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4v-5Z" />
          <path d="M16 12h1.5a2.5 2.5 0 0 1 0 5H16" />
          <path d="M8.5 7.5c0-1.5 1.5-1.5 1.5-3M12.5 7.5c0-1.5 1.5-1.5 1.5-3" />
        </svg>
      );
    case "Supabase":
      return (
        <svg viewBox="0 0 256 263" fill="currentColor" aria-hidden="true">
          <path d="M149.6 258.6c-6.7 8.4-20.3 3.8-20.5-7L126.7 93.6h106.3c19.2 0 30 22.2 18 37.3Z" opacity=".6" />
          <path d="M106.4 4.4c6.7-8.5 20.3-3.8 20.5 7l1 158H23c-19.2 0-30-22.2-18-37.3Z" />
        </svg>
      );
    case "PostgreSQL":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7.5" ry="3" />
          <path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
          <path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" />
        </svg>
      );
    case "Firebase":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 17.5 8 4l4 7.5L15.5 6 19 17.5 12 21 5 17.5Z" />
        </svg>
      );
    case "Vercel":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 4 21 19.5H3L12 4Z" />
        </svg>
      );
    case "Git":
    case "GitHub":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="7" cy="6" r="2" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="12" r="2" />
          <path d="M7 8v8M9 6h3a5 5 0 0 1 5 4" />
        </svg>
      );
    case "HTML":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5.5l-3 13" />
        </svg>
      );
    case "CSS":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16l-1.6 13L12 20l-6.4-2L4 5Z" />
          <path d="M8 9.5h8l-.6 5-3.4 1-3.4-1" />
        </svg>
      );
    case "Tailwind CSS":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 10c1.4-2.8 3.6-3.8 6.4-2.6 1.5.7 2.4 2.1 4 2.6 1.8.6 3.5-.2 5.6-2.4" />
          <path d="M4 16c1.4-2.8 3.6-3.8 6.4-2.6 1.5.7 2.4 2.1 4 2.6 1.8.6 3.5-.2 5.6-2.4" />
        </svg>
      );
    case "Zod":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3 4.5 6.5V12c0 4.6 3.2 7.8 7.5 9 4.3-1.2 7.5-4.4 7.5-9V6.5L12 3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "VS Code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 4 20 6v12l-4 2-9-8 9-8Z" />
          <path d="M4 9.5 16 18M4 14.5 16 6" />
        </svg>
      );
    case "Android Studio":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 14a6 6 0 0 1 12 0v3H6v-3Z" />
          <path d="m8.5 8.5-1.5-2.5M15.5 8.5 17 6" />
          <circle cx="9.8" cy="13.5" r=".7" fill="currentColor" stroke="none" />
          <circle cx="14.2" cy="13.5" r=".7" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Vitest":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 5.5 12 19l7-13.5" />
          <path d="m9.5 10.5 2.5 4.5 4-7" />
        </svg>
      );
    default:
      return <span className="tm-stack-dash" aria-hidden="true" />;
  }
}

/** Shared Temrysh 12-column editorial section wrapper with top hairline header. */
function TemryshSection({
  id,
  title,
  meta,
  className,
  children,
}: {
  id: string;
  title: string;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={className ? `tm-sec tm-grid ${className}` : "tm-sec tm-grid"}
      id={id}
      aria-labelledby={`${id}-h`}
    >
      <div className="tm-head hp-lbl">
        <h2 id={`${id}-h`}>{title}</h2>
        {meta && <div className="tm-head-meta">{meta}</div>}
      </div>
      {children}
    </section>
  );
}

export function Projects() {
  const plates: WorkPlateData[] = deck.map(({ project, line, live, source }, idx) => {
    const startMatch = source.lines.match(/\d+/);
    const startLine = startMatch ? Number(startMatch[0]) : 1;
    const meta = PLATE_META[project.id] ?? {
      year: "2026",
      layout: "split-left" as const,
      subtitle: `${project.category} · ${project.label}`,
      figCaption: project.title,
      highlights: [],
    };
    return {
      id: project.id,
      num: `0${idx + 1}`,
      year: meta.year,
      layout: meta.layout,
      title: project.title,
      subtitle: meta.subtitle,
      category: project.category,
      live,
      lead: line,
      why: project.why,
      pitchCall: project.pitch.call,
      statusNote: project.pitch.now,
      role: project.role,
      choices: project.choices,
      stack: project.stack,
      logo: project.cover.src,
      shots: project.shots,
      categories: project.pitch.list?.items,
      site: project.href,
      source: project.source,
      figCaption: meta.figCaption,
      highlights: meta.highlights,
      code: {
        file: source.file,
        lines: source.lines,
        startLine,
        raw: source.code,
        href: source.href,
        lineTokens: tintLines(source.code, source.keywords),
      },
    };
  });

  const portfolioProject = projects.find((p) => p.id === "portfolio");
  const moreItem: MoreWorkItem | undefined = portfolioProject
    ? {
        id: portfolioProject.id,
        year: "Oct 2026",
        title: portfolioProject.title,
        role: "Personal site",
        summary: "Next.js · TypeScript · Custom WebGL shaders",
        blurb: portfolioProject.blurb,
        choices: portfolioProject.choices,
        stack: portfolioProject.stack,
        href: portfolioProject.href,
        source: portfolioProject.source,
      }
    : undefined;

  return (
    <section className="tm-work-stage" id="projects" aria-labelledby="projects-h">
      <div className="tm-grid">
        <div className="tm-head hp-lbl">
          <h2 id="projects-h">Selected work</h2>
          <div className="tm-head-meta">
            <span>03 plates · 01 more below</span>
            <Link className="hp-u tm-head-lnk" href="/work">
              All {projects.length} projects <span className="arw" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <WorkPlates plates={plates} moreItem={moreItem} />
      </div>
    </section>
  );
}

export function About() {
  const resume = contact.resume.trim();
  const facts = [
    ...about.facts,
    { label: "Shipped", value: `${projects.filter((p) => p.label === "Live").length} live · 1 in dev` },
  ];

  return (
    <TemryshSection id="about" title="About" meta={<span>Davao City · UTC+8</span>}>
      <figure className="tm-about-ph" data-reveal="">
        <span className="tm-about-tag hp-lbl">/ Identity · Andrei Sanchez</span>
        <div className="hp-close-frame">
          <Image
            src="/photos/print-dark.webp"
            alt="Andrei Sanchez in a black suit"
            width={896}
            height={1187}
            sizes="(max-width: 880px) 240px, 460px"
          />
        </div>
        <figcaption className="tm-about-cap hp-lbl">
          <span>
            <small>Location</small>
            <b>Davao City, PH</b>
          </span>
          <span>
            <small>Status</small>
            <b className="tm-about-avail">
              <span className="hp-dot" aria-hidden="true" />
              Open to work
            </b>
          </span>
        </figcaption>
      </figure>

      <div className="tm-about-copy">
        <p className="tm-about-big" data-lit="" data-reveal="">
          {about.headline}
        </p>

        <div className="tm-about-prose" data-reveal="">
          {about.summary.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <dl className="tm-facts" data-reveal="">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="hp-lbl">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        {resume && (
          <div className="tm-about-act" data-reveal="">
            <a className="hp-u hp-lbl" href={resume} target="_blank" rel="noreferrer">
              Download resume <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </div>
        )}
      </div>
    </TemryshSection>
  );
}

export function Experience() {
  const resume = contact.resume.trim();
  const educationRows = timeline.filter((row) => row.kind === "education");
  const experienceRows = timeline.filter((row) => row.kind === "experience");
  const milestoneRows = timeline.filter((row) => row.kind === "milestone");

  return (
    <TemryshSection
      id="experience"
      title="Experience & education"
      meta={
        <>
          <span>2025 — now</span>
          {resume && (
            <a className="hp-u tm-head-lnk" href={resume} target="_blank" rel="noreferrer">
              Resume <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          )}
        </>
      }
    >
      {/* Clear 2-column Education vs. Experience editorial split (LUIQUE / Experience. / Education.) */}
      <div className="tm-xp-split" data-reveal="">
        <div className="tm-xp-group">
          <h3 className="tm-xp-sub">Education</h3>
          <ol className="tm-xp-cards">
            {educationRows.map((row) => (
              <li key={`${row.when}-${row.title}`} className="tm-xp-entry">
                <div className="tm-xp-entry-top">
                  <strong>{row.title}</strong>
                  <span className="hp-lbl">{row.when}</span>
                </div>
                <div className="tm-xp-entry-meta">
                  <span>{row.detail}</span>
                  <span className="hp-lbl">{row.state}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="tm-xp-group">
          <h3 className="tm-xp-sub">Experience</h3>
          <ol className="tm-xp-cards">
            {experienceRows.map((row) => (
              <li key={`${row.when}-${row.title}`} className="tm-xp-entry">
                <div className="tm-xp-entry-top">
                  <strong>{row.title}</strong>
                  <span className="hp-lbl">{row.when}</span>
                </div>
                <div className="tm-xp-entry-meta">
                  <span>{row.detail}</span>
                  <span className="hp-lbl">{row.state}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Vertical hairline software build timeline (My Professional Experiences rail + aligned dates) */}
      <div className="tm-tl-wrap" data-reveal="">
        <div className="tm-tl-head hp-lbl">
          <span>Software milestones</span>
          <span>0{milestoneRows.length} builds · GitHub dates</span>
        </div>

        <ol className="tm-tl-list">
          {milestoneRows.map((row) => {
            const isLive = row.state === "live";
            return (
              <li key={`${row.when}-${row.title}`} className="tm-tl-row">
                <span className={isLive ? "tm-tl-node is-live" : "tm-tl-node"} aria-hidden="true" />
                <span className="tm-tl-title" data-lit="">
                  {row.href ? (
                    <Link className="tm-xp-link" href={row.href}>
                      {row.title} <span className="arw" aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    row.title
                  )}
                </span>
                <span className={isLive ? "tm-tl-state is-live hp-lbl" : "tm-tl-state hp-lbl"}>
                  {row.state}
                </span>
                <span className="tm-tl-detail">{row.detail}</span>
                <span className="tm-tl-when hp-lbl">{row.when}</span>
              </li>
            );
          })}
        </ol>
        <p className="tm-fine hp-lbl">Project dates are when each repository was created on GitHub.</p>
      </div>
    </TemryshSection>
  );
}

export function Stack() {
  return (
    <TemryshSection
      id="stack"
      title="Technology stack"
      meta={
        <span className="tm-st-legend">
          <span className="hp-dot" aria-hidden="true" />
          Core stack · 0{stackRows.length} layers
        </span>
      }
    >
      {/* Tinloof horizontal hairline architecture: indexed category + description left, monochrome icon matrix right */}
      <div className="tm-st-rows" data-reveal="">
        {stackRows.map((group, idx) => (
          <div key={group.label} className="tm-st-row">
            <span className="tm-st-num hp-lbl">0{idx + 1}.</span>
            <div className="tm-st-head">
              <h3 className="tm-st-h3">{group.label}</h3>
              <p className="tm-st-note">{group.note}</p>
            </div>
            <ul className="tm-st-items">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className={item.primary ? "tm-st-item is-core" : "tm-st-item"}
                  translate="no"
                >
                  <span className="tm-stack-ic">
                    <StackMark name={item.name} />
                  </span>
                  <span className="tm-stack-nm">{item.name}</span>
                  {item.primary && <span className="tm-st-core" aria-label="Core technology" />}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </TemryshSection>
  );
}

export function Certifications() {
  return (
    <TemryshSection id="certifications" title="Certifications" meta={<span>0{certificates.length} credentials</span>}>
      <div className="tm-rec-list" data-reveal="">
        {certificates.map((cert) => {
          const inner = (
            <>
              <strong data-lit="">{cert.title}</strong>
              <span className="tm-rec-issuer">{cert.issuer}</span>
              <span className="tm-rec-end hp-lbl">
                {cert.verify && (
                  <span className="tm-rec-v">
                    Verify <span className="arw-ne" aria-hidden="true">↗</span>
                  </span>
                )}
                <span className="tm-rec-dt">{cert.date}</span>
              </span>
            </>
          );
          return cert.verify ? (
            <a
              key={cert.title}
              className="tm-rec-row is-link"
              href={cert.verify}
              target="_blank"
              rel="noreferrer"
              aria-label={`${cert.title}, ${cert.issuer}, ${cert.date}. Verify certificate (opens in a new tab)`}
            >
              {inner}
            </a>
          ) : (
            <div key={cert.title} className="tm-rec-row">
              {inner}
            </div>
          );
        })}
      </div>
    </TemryshSection>
  );
}

export function Github() {
  return (
    <TemryshSection
      id="github"
      title="GitHub"
      meta={
        <a className="hp-u tm-head-lnk" href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer">
          <span translate="no">@{githubUser}</span> <span className="arw-ne" aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      }
    >
      <div className="tm-gh-col" data-reveal="">
        <GithubGraph />
      </div>
    </TemryshSection>
  );
}

export function GetInTouch() {
  const email = contact.email.trim();
  const resume = contact.resume.trim();
  const socialLinks = contact.links.filter((link) => link.href.trim() !== "");
  if (!email) return null;

  return (
    <TemryshSection
      id="contact"
      title="Contact"
      className="tm-contact-sec"
      meta={<span>Davao City · UTC+8</span>}
    >
      <div className="tm-contact-wrap" data-reveal="">
        <TemryshContact email={email} resume={resume} links={socialLinks} footerLine={footerLine} />
      </div>
    </TemryshSection>
  );
}

export function HomeFooter() {
  // Footer ledger is integrated cleanly into TemryshContact's bottom hairline bar.
  return null;
}
