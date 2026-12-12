import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { HomeContact } from "@/components/hp/Contact";
import { DavaoClock } from "@/components/hp/DavaoClock";
import { Deck, type DeckCardProps } from "@/components/hp/Deck";
import { GithubGraph } from "@/components/hp/GithubGraph";
import { contact } from "@/data/contact";
import { about, certificates, deck, footerLine, githubUser, stackRows, timeline } from "@/data/home";
import { projects } from "@/data/projects";
import { tintLines } from "@/lib/tint";

// Compact monochrome brand marks for verified core technologies (kept strictly in off-white).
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

/** A section with its heading row and an optional secondary link on the right. */
function Section({ id, title, side, children }: { id: string; title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section className="hp-sec" id={id} aria-labelledby={`${id}-h`} data-reveal="">
      <div className="hp-sh">
        <h2 id={`${id}-h`} className="hp-h2">
          {title}
        </h2>
        {side}
      </div>
      {children}
    </section>
  );
}

export function Projects() {
  // Only what the deck and technical readout show goes to the browser.
  const cards: DeckCardProps[] = deck.map(({ project, kind, line, tools, live, ascii, source }) => {
    const startMatch = source.lines.match(/\d+/);
    const startLine = startMatch ? Number(startMatch[0]) : 1;
    return {
      id: project.id,
      title: project.title,
      kind,
      category: project.category,
      line,
      why: project.why,
      decision: project.pitch.call,
      stack: project.stack,
      tools,
      live,
      logo: project.cover.src,
      shots: project.shots,
      categories: project.pitch.list?.items,
      ascii,
      site: project.href,
      source: project.source,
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
  return (
    <Section
      id="projects"
      title="Selected work"
      side={
        <Link className="hp-u hp-side" href="/work">
          All {projects.length} projects <span className="arw" aria-hidden="true">→</span>
        </Link>
      }
    >
      <Deck cards={cards} />
      {portfolioProject && (
        <div className="hp-also">
          <div className="hp-also-main">
            <span className="hp-lbl hp-also-k">Also shipped</span>
            <Link className="hp-also-link" href="/work/portfolio">
              <span>{portfolioProject.title}</span>
              <span className="hp-also-arw" aria-hidden="true">→</span>
            </Link>
            <p className="hp-also-line">{portfolioProject.blurb}</p>
          </div>
          <span className="hp-also-meta hp-lbl" translate="no">
            {portfolioProject.stack.join(" · ")}
          </span>
        </div>
      )}
    </Section>
  );
}

export function About() {
  return (
    <Section id="about" title="About">
      <div className="hp-about">
        <dl className="hp-about-meta">
          {about.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="hp-lbl">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="hp-about-body">
          {about.summary.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function Experience() {
  const resume = contact.resume.trim();
  return (
    <Section
      id="experience"
      title="Experience & education"
      side={
        resume && (
          <a className="hp-u hp-side" href={resume} target="_blank" rel="noreferrer">
            Resume <span className="arw-ne" aria-hidden="true">↗</span>
            <span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        )
      }
    >
      <ol className="hp-rows">
        {timeline.map((row) => (
          <li key={`${row.when}-${row.title}`} className="hp-r">
            <span className="hp-when hp-lbl">{row.when}</span>
            <span className="hp-what">
              {row.href ? (
                <Link href={row.href}>
                  {row.title} <span className="arw" aria-hidden="true">→</span>
                </Link>
              ) : (
                row.title
              )}
              <span> · {row.state}</span>
            </span>
            <span className="hp-o">{row.detail}</span>
          </li>
        ))}
      </ol>
      <p className="hp-fine">Project dates are when each repository was created on GitHub.</p>
    </Section>
  );
}

export function Stack() {
  return (
    <Section id="stack" title="Technology stack">
      <dl className="hp-stack">
        {stackRows.map((row) => (
          <div key={row.label} className="hp-grp">
            <dt className="hp-lbl">{row.label}</dt>
            <dd>
              {row.items.map((item) => (
                <span key={item.name} className={item.primary ? "hp-stk is-core" : "hp-stk"} translate="no">
                  <StackMark name={item.name} />
                  <span>{item.name}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Certifications() {
  return (
    <Section id="certifications" title="Certifications">
      <ul className="hp-certs">
        {certificates.map((cert) => {
          const body = (
            <>
              <span className="hp-lbl">{cert.issuer}</span>
              <b>{cert.title}</b>
              <span className="hp-cert-f">
                <span>{cert.date}</span>
                {cert.verify ? (
                  <span className="hp-verify">
                    Verify <span className="arw-ne" aria-hidden="true">↗</span>
                  </span>
                ) : (
                  <span className="hp-cert-done">Completed</span>
                )}
              </span>
            </>
          );
          return (
            <li key={cert.title}>
              {cert.verify ? (
                <a
                  className="hp-cert"
                  href={cert.verify}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${cert.title}, ${cert.issuer}, ${cert.date}. Verify certificate (opens in a new tab)`}
                >
                  {body}
                </a>
              ) : (
                <div className="hp-cert is-static">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Github() {
  return (
    <Section
      id="github"
      title="GitHub"
      side={
        <a className="hp-u hp-side" href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer">
          <span translate="no">@{githubUser}</span> <span className="arw-ne" aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      }
    >
      <GithubGraph />
    </Section>
  );
}

export function GetInTouch() {
  const email = contact.email.trim();
  const resume = contact.resume.trim();
  const socialLinks = contact.links.filter((link) => link.href.trim() !== "");
  if (!email) return null;
  return (
    <Section id="contact" title="Get in touch">
      <div className="hp-close">
        <div className="hp-close-main">
          <HomeContact email={email} />
          <div className="hp-close-links" aria-label="Social and resume links">
            {socialLinks.map((link) => (
              <a key={link.label} className="hp-u hp-close-lnk" href={link.href} target="_blank" rel="noreferrer">
                <span>{link.label}</span>
                <span className="hp-close-handle hp-lbl" translate="no">
                  {link.handle}
                </span>
                <span className="hp-arw-ne" aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
            {resume && (
              <a className="hp-u hp-close-lnk" href={resume} target="_blank" rel="noreferrer">
                <span>Resume</span>
                <span className="hp-close-handle hp-lbl">PDF</span>
                <span className="hp-arw-ne" aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
        <figure className="hp-close-ph">
          <div className="hp-close-frame">
            <Image
              src="/photos/print-dark.webp"
              alt="Andrei Sanchez in a black suit"
              width={896}
              height={1187}
              sizes="(max-width: 719px) 160px, 184px"
            />
          </div>
          <figcaption className="hp-lbl">
            <span className="hp-dot" aria-hidden="true" />
            <span>Davao City · UTC+8</span>
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}

export function HomeFooter() {
  return (
    <footer className="hp-ft">
      <div className="hp-col">
        <span className="hp-tag">{footerLine}</span>
        <div className="hp-ft-r">
          <DavaoClock />
          <a className="hp-u" href="#top">
            Back to top <span className="arw-u" aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
