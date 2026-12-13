import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { TemryshContact } from "@/components/hp/Contact";
import { GithubGraph } from "@/components/hp/GithubGraph";
import { WorkPlates, type MoreWorkItem, type PlateCallout, type WorkPlateData } from "@/components/hp/WorkPlates";
import { contact } from "@/data/contact";
import { about, certificates, deck, footerLine, githubUser, stackRows, timeline } from "@/data/home";
import { projects } from "@/data/projects";
import { tintLines } from "@/lib/tint";

// Verified architectural callouts anchored to real UI regions & engineering choices per project.
const PLATE_META: Record<
  string,
  { year: string; subtitle: string; figCaption: string; callouts: PlateCallout[] }
> = {
  isfridia: {
    year: "Nov 2026",
    subtitle: "Web app · Live · Solo full-stack",
    figCaption: "Live interface — catalog, genres, and reading screens",
    callouts: [
      {
        x: 68,
        y: 16,
        top: 6,
        title: "Split caching",
        body: "Public pages stay cached while bookmarks & progress load per signed-in reader.",
      },
      {
        x: 34,
        y: 44,
        top: 38,
        title: "Official chapters",
        body: "MangaDex metadata links strictly to official publisher chapters.",
      },
      {
        x: 56,
        y: 74,
        top: 70,
        title: "Row-level security",
        body: "Supabase RLS enforces visitor, reader, and admin visibility at the database layer.",
      },
    ],
  },
  dabashare: {
    year: "May 2026",
    subtitle: "Web app · Live · Solo rebuild",
    figCaption: "Live landing & authentication screens for Davao City students",
    callouts: [
      {
        x: 36,
        y: 26,
        top: 8,
        title: "DB-side matching",
        body: "Matching runs in PostgreSQL and explains every study-partner suggestion.",
      },
      {
        x: 24,
        y: 58,
        top: 42,
        title: "Realtime messaging",
        body: "Supabase postgres_changes delivers live chat while forms work without JS.",
      },
      {
        x: 42,
        y: 82,
        top: 74,
        title: "RLS privacy rules",
        body: "Database access rules ensure blocked students never see each other.",
      },
    ],
  },
  rentdavao: {
    year: "Nov 2026",
    subtitle: "Android app · In development · Solo",
    figCaption: "System topology — Java client, on-device compression, Firebase Realtime DB",
    callouts: [
      {
        x: 22,
        y: 48,
        top: 8,
        title: "Feature modules",
        body: "Activities & fragments grouped cleanly by sign-in, listings, tabs, and profile.",
      },
      {
        x: 50,
        y: 52,
        top: 42,
        title: "On-device shrink",
        body: "Listing photos compress locally before encoding right into each record.",
      },
      {
        x: 82,
        y: 66,
        top: 74,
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
    default:
      return null;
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
      subtitle: `${project.category} · ${project.label}`,
      figCaption: project.title,
      callouts: [],
    };
    return {
      id: project.id,
      num: `0${idx + 1}`,
      year: meta.year,
      title: project.title,
      subtitle: meta.subtitle,
      category: project.category,
      live,
      lead: line,
      why: project.why,
      role: project.role,
      choices: project.choices,
      stack: project.stack,
      logo: project.cover.src,
      shots: project.shots,
      categories: project.pitch.list?.items,
      site: project.href,
      source: project.source,
      figCaption: meta.figCaption,
      callouts: meta.callouts,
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
        image: portfolioProject.cover.src,
        imageAlt: portfolioProject.cover.alt,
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
  const [leadParagraph, ...restParagraphs] = about.summary;
  const facts = [
    ...about.facts,
    { label: "Shipped", value: `${projects.filter((p) => p.label === "Live").length} live · 1 in dev` },
  ];

  return (
    <TemryshSection id="about" title="About" meta={<span>Davao City · UTC+8</span>}>
      <p className="tm-about-big" data-lit="" data-reveal="">
        {leadParagraph}
      </p>
      <div className="tm-about-prose" data-reveal="">
        {restParagraphs.map((paragraph) => (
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
    </TemryshSection>
  );
}

export function Experience() {
  const resume = contact.resume.trim();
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
      <ol className="tm-xp-rows" data-reveal="">
        {timeline.map((row) => (
          <li key={`${row.when}-${row.title}`} className="tm-xp-row">
            <span className="tm-xp-when hp-lbl">{row.when}</span>
            <span className="tm-xp-title" data-lit="">
              {row.href ? (
                <Link href={row.href}>
                  {row.title} <span className="arw" aria-hidden="true">→</span>
                </Link>
              ) : (
                row.title
              )}
            </span>
            <span className="tm-xp-state hp-lbl">
              <b>{row.state}</b>
            </span>
            <span className="tm-xp-detail">{row.detail}</span>
          </li>
        ))}
      </ol>
      <p className="tm-fine hp-lbl">Project dates are when each repository was created on GitHub.</p>
    </TemryshSection>
  );
}

export function Stack() {
  return (
    <TemryshSection id="stack" title="Technology stack" meta={<span>04 layers · core highlighted</span>}>
      <div className="tm-stack-grid" data-reveal="">
        {stackRows.map((group, idx) => (
          <div key={group.label} className="tm-stack-cell">
            <span className="tm-stack-num hp-lbl">0{idx + 1}</span>
            <h3 className="tm-stack-h3">{group.label}</h3>
            <ul className="tm-stack-list">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className={item.primary ? "tm-stack-item is-core" : "tm-stack-item"}
                  translate="no"
                >
                  <span className="tm-stack-ic">
                    <StackMark name={item.name} />
                  </span>
                  <span className="tm-stack-nm">{item.name}</span>
                  {item.primary && <span className="tm-core-dot" aria-label="Primary tool" />}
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
              <span className="tm-rec-mid">
                <span>{cert.issuer}</span>
                {cert.verify ? (
                  <span className="tm-rec-v hp-lbl">
                    Verify <span className="arw-ne" aria-hidden="true">↗</span>
                  </span>
                ) : (
                  <span className="tm-rec-done hp-lbl">Completed</span>
                )}
              </span>
              <span className="tm-rec-dt hp-lbl">{cert.date}</span>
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
      meta={<span>Open to internships &amp; freelance</span>}
    >
      <div className="tm-contact-wrap" data-reveal="">
        <TemryshContact email={email} resume={resume} links={socialLinks} footerLine={footerLine} />
        <figure className="tm-contact-ph">
          <div className="hp-close-frame">
            <Image
              src="/photos/print-dark.webp"
              alt="Andrei Sanchez in a black suit"
              width={896}
              height={1187}
              sizes="(max-width: 820px) 156px, 210px"
            />
          </div>
          <figcaption className="hp-lbl">
            <span className="hp-dot" aria-hidden="true" />
            <span>Davao City · UTC+8</span>
          </figcaption>
        </figure>
      </div>
    </TemryshSection>
  );
}

export function HomeFooter() {
  // Footer ledger is integrated cleanly into TemryshContact's bottom hairline bar.
  return null;
}
