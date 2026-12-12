import Link from "next/link";
import type { ReactNode } from "react";
import { HomeContact } from "@/components/hp/Contact";
import { DavaoClock } from "@/components/hp/DavaoClock";
import { Deck, type DeckCardProps } from "@/components/hp/Deck";
import { GithubGraph } from "@/components/hp/GithubGraph";
import { contact } from "@/data/contact";
import { certificates, deck, footerLine, githubUser, stackRows, timeline } from "@/data/home";
import { tint } from "@/lib/tint";

/** A section with its heading row and an optional secondary link on the right. */
function Section({ id, title, side, children }: { id: string; title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section className="hp-sec" id={id} aria-labelledby={`${id}-h`}>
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
  // Only what the deck shows goes to the browser.
  const cards: DeckCardProps[] = deck.map(({ project, kind, line, tools, live, ascii, source }) => ({
    id: project.id,
    title: project.title,
    kind,
    line,
    tools,
    live,
    logo: project.cover.src,
    shot: project.shots[0],
    ascii,
    site: project.href,
    source: project.source,
    code: { file: source.file, lines: source.lines, href: source.href, tokens: tint(source.code, source.keywords) },
  }));
  return (
    <Section
      id="projects"
      title="Projects"
      side={
        <Link className="hp-u hp-side" href="/work">
          All case studies <span aria-hidden="true">→</span>
        </Link>
      }
    >
      <Deck cards={cards} />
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
            Resume <span aria-hidden="true">↗</span>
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
                  {row.title} <span aria-hidden="true">→</span>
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
    <Section id="stack" title="Stack">
      <dl className="hp-stack">
        {stackRows.map((row) => (
          <div key={row.label} className="hp-grp">
            <dt className="hp-lbl">{row.label}</dt>
            <dd>
              {row.items.map((item) => (
                <span key={item} translate="no">
                  {item}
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
                    Verify <span aria-hidden="true">↗</span>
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
          <span translate="no">@{githubUser}</span> <span aria-hidden="true">↗</span>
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
  if (!email) return null;
  return (
    <Section id="contact" title="Get in touch">
      <HomeContact email={email} />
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
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
