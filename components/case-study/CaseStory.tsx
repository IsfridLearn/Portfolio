import type { ReactNode } from "react";
import { CaseStudyPager } from "@/components/case-study/CaseStudyPager";
import { HomeContact } from "@/components/hp/Contact";
import { CaseStudyFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { ContentImage } from "@/components/ui/ContentImage";
import { contact } from "@/data/contact";
import { projects } from "@/data/projects";
import { stories } from "@/data/stories";
import type { CaseShot } from "@/types";

const CHAPTERS = [
  { id: "problem", title: "The problem" },
  { id: "approach", title: "The approach" },
  { id: "decisions", title: "The decisions" },
  { id: "outcome", title: "The outcome" },
] as const;

function Figure({ shot, sizes, className }: { shot: CaseShot; sizes: string; className?: string }) {
  return (
    <figure className={`fig${className ? ` ${className}` : ""}`} data-reveal="">
      <div className="fig-frame">
        <ContentImage image={shot} sizes={sizes} />
      </div>
      <figcaption className="t-meta">{shot.caption}</figcaption>
    </figure>
  );
}

function Chapter({ n, children, sub }: { n: number; children: ReactNode; sub?: string }) {
  const { id, title } = CHAPTERS[n];
  return (
    <section id={id} className="ch" aria-labelledby={`${id}-title`} data-reveal="">
      <div className="ch-head">
        <span className="ch-idx t-meta" aria-hidden="true">
          <i />
          <span>0{n + 1} / 04</span>
        </span>
        <h2 id={`${id}-title`} className="ch-title">
          {title}
        </h2>
        {sub && <p className="ch-sub">{sub}</p>}
      </div>
      <div className="ch-body">{children}</div>
    </section>
  );
}

function Block({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`blk${className ? ` ${className}` : ""}`}>
      <h3 className="blk-h t-meta">{title}</h3>
      {children}
    </div>
  );
}

function Ledger({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className="ledger">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </List>
  );
}

/**
 * A case study unified onto the #090909 Host Grotesk + Martian Mono system:
 * cover, problem, approach, decisions, outcome, a direct email CTA, and the pager.
 */
export function CaseStory({ id }: { id: string }) {
  const story = stories[id];
  const index = projects.findIndex((entry) => entry.id === id);
  const project = projects[index];
  if (!story || !project) throw new Error(`No case story for "${id}"`);
  const { problem, approach, decisions, outcome } = story;
  const inline = project.title.startsWith("This ") ? project.title.toLowerCase() : project.title;
  const email = contact.email.trim();

  return (
    <PageShell activeSection="projects" navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className="cv">
        <div className="cv-pills t-meta">
          <span className="cv-status">{project.label}</span>
          <span>{project.category}</span>
          <span>
            {index + 1} of {projects.length}
          </span>
        </div>
        <h1 className="cv-title">{project.title}</h1>
        <p className="cv-tag">{story.tagline}</p>

        <dl className="cv-facts">
          <div>
            <dt className="t-meta">My part</dt>
            <dd>{story.part}</dd>
          </div>
          <div>
            <dt className="t-meta">Built with</dt>
            <dd translate="no">{project.stack.join(", ")}</dd>
          </div>
          <div>
            <dt className="t-meta">Status</dt>
            <dd>{project.label}</dd>
          </div>
          <div>
            <dt className="t-meta">Links</dt>
            <dd className="cv-links">
              {project.href && (
                <a href={project.href} target="_blank" rel="noreferrer">
                  Visit the site <span className="arw-ne" aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {project.source && (
                <a href={project.source} target="_blank" rel="noreferrer">
                  GitHub <span className="arw-ne" aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {!project.href && !project.source && <span>Private repository</span>}
            </dd>
          </div>
        </dl>

        <nav className="cv-chapters" aria-label="Chapters">
          {CHAPTERS.map((chapter, idx) => (
            <a key={chapter.id} href={`#${chapter.id}`}>
              <span>0{idx + 1}</span>
              {chapter.title}
            </a>
          ))}
        </nav>

        {story.lead ? (
          <figure className="cv-lead">
            <div className="cv-lead-frame">
              <ContentImage image={story.lead} sizes="(max-width: 960px) 100vw, 960px" preload />
            </div>
            <figcaption className="t-meta">Fig. 01 — {story.lead.caption}</figcaption>
          </figure>
        ) : (
          project.cover.kind === "logo" && (
            <div className="cv-art">
              <ContentImage image={{ ...project.cover, alt: project.cover.alt }} sizes="(max-width: 899px) 160px, 220px" preload />
              {project.pitch.list && (
                <ul>
                  {project.pitch.list.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          )
        )}
      </header>

      <Chapter n={0} sub={`Why ${inline} exists, and who it is for.`}>
        <p className="ch-lead">{problem.lead}</p>
        {problem.notes.length > 0 && (
          <dl className="notes">
            {problem.notes.map((note) => (
              <div key={note.label}>
                <dt className="t-meta">{note.label}</dt>
                <dd>{note.text}</dd>
              </div>
            ))}
          </dl>
        )}
        {problem.goals && (
          <Block title={problem.goalsLabel ?? "Goals"}>
            <Ledger items={problem.goals} ordered />
          </Block>
        )}
      </Chapter>

      <Chapter n={1} sub="How I went about building it.">
        {approach.role.length > 0 && (
          <Block title="My part" className="prose">
            {approach.role.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Block>
        )}
        {approach.flow && (
          <Block title="User flow" className="prose">
            <ol className="flow">
              {approach.flow.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>{approach.flow.text}</p>
            {approach.flow.structure && <p>{approach.flow.structure}</p>}
          </Block>
        )}
        <Block title="Built with" className="prose">
          <p className="tech" translate="no">
            {approach.tech.map((tool, i) => (
              <span key={tool}>
                {i > 0 && <i aria-hidden="true"> / </i>}
                {tool}
              </span>
            ))}
          </p>
          {approach.techNote && <p>{approach.techNote}</p>}
        </Block>
        <Block title="Design">
          <Ledger items={approach.direction} />
        </Block>
        {approach.features && (
          <Block title="What it does">
            <Ledger items={approach.features} />
          </Block>
        )}
        {approach.split && (
          <div className="split">
            {approach.split.map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <p>{column.note}</p>
                <Ledger items={column.items} />
              </div>
            ))}
          </div>
        )}
        {approach.shots.length > 0 && (
          <div className="shots">
            {approach.shots.map((shot) => (
              <Figure key={shot.src} shot={shot} sizes="(max-width: 899px) 100vw, 820px" />
            ))}
          </div>
        )}
      </Chapter>

      <Chapter n={2} sub={`What I had to decide while building ${inline}, and why.`}>
        {decisions.items.map((item) => (
          <article key={item.title} className="dec">
            <h3 className="dec-title">{item.title}</h3>
            <div className="dec-cols">
              <div>
                <p className="t-meta">The problem</p>
                <p>{item.problem}</p>
              </div>
              <div className="dec-call">
                <p className="t-meta">
                  <b>How I handled it</b>
                </p>
                <p>{item.call}</p>
              </div>
            </div>
            {item.shot && <Figure shot={item.shot} sizes="(max-width: 899px) 100vw, 760px" className={item.shot.height > item.shot.width ? "tall" : undefined} />}
          </article>
        ))}
        {decisions.choices && (
          <Block title="The calls">
            <Ledger items={decisions.choices} ordered />
          </Block>
        )}
        <Block title="How it's built">
          <dl className="spec">
            {decisions.build.map((entry) => (
              <div key={entry.label}>
                <dt>{entry.label}</dt>
                <dd>{entry.text}</dd>
              </div>
            ))}
          </dl>
        </Block>
        {decisions.code && (
          <figure className="code">
            <figcaption className="t-meta">{decisions.code.caption}</figcaption>
            <pre tabIndex={0} aria-label={decisions.code.caption}>
              <code translate="no">{decisions.code.source}</code>
            </pre>
          </figure>
        )}
      </Chapter>

      <Chapter n={3} sub="Where it stands, and what it taught me.">
        <p className="ch-lead">{outcome.status}</p>
        {outcome.timeline && <p className="t-meta out-time">{outcome.timeline}</p>}
        {outcome.learnings.length > 0 && (
          <Block title="What I learned" className="prose">
            {outcome.learnings.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Block>
        )}
        {outcome.approach && (
          <Block title={outcome.approach.title} className="prose">
            {outcome.approach.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Block>
        )}
        {outcome.future && (
          <Block title="What comes next" className="prose">
            {outcome.futureIntro && <p>{outcome.futureIntro}</p>}
            <Ledger items={outcome.future} />
            {outcome.closing && <p>{outcome.closing}</p>}
          </Block>
        )}
        <div className="out-links">
          {project.href && (
            <a className="btn" href={project.href} target="_blank" rel="noreferrer">
              Visit the site <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {project.source && (
            <a className={project.href ? "lnk" : "btn"} href={project.source} target="_blank" rel="noreferrer">
              GitHub <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {outcome.linkNote && <p className="t-meta">{outcome.linkNote}</p>}
        </div>
      </Chapter>

      {email && (
        <section className="cs-contact" aria-labelledby="cs-contact-h" data-reveal="">
          <div className="cs-contact-card">
            <h2 id="cs-contact-h" className="cs-contact-h">
              Get in touch
            </h2>
            <HomeContact email={email} />
          </div>
        </section>
      )}

      <CaseStudyPager id={project.id} />
    </PageShell>
  );
}
