import type { CSSProperties, ReactNode } from "react";
import { CaseStudyPager } from "@/components/case-study/CaseStudyPager";
import { CaseStudyFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { ContentImage } from "@/components/ui/ContentImage";
import { projects } from "@/data/projects";
import { stories } from "@/data/stories";
import type { CaseShot } from "@/types";

const pad = (value: number) => String(value).padStart(2, "0");
// Each chapter sets its ground, so a long case study keeps the homepage's black and paper rhythm.
const CHAPTERS = [
  { id: "problem", title: "The problem", ground: "black" },
  { id: "approach", title: "The approach", ground: "paper" },
  { id: "decisions", title: "The decisions", ground: "black" },
  { id: "outcome", title: "The outcome", ground: "paper" },
] as const;

/** Display type that rises once, one masked line per word group. */
function Rise({ lines }: { lines: string[] }) {
  return lines.map((line) => (
    <span key={line}>
      <span>{line}</span>
    </span>
  ));
}

function Figure({ shot, sizes, className }: { shot: CaseShot; sizes: string; className?: string }) {
  return (
    <figure className={`fig${className ? ` ${className}` : ""}`}>
      <ContentImage image={shot} sizes={sizes} />
      <figcaption className="t-meta">{shot.caption}</figcaption>
    </figure>
  );
}

function Chapter({ n, children, sub }: { n: number; children: ReactNode; sub?: string }) {
  const { id, title, ground } = CHAPTERS[n];
  const [first, ...rest] = title.split(" ");
  return (
    <section id={id} className="ch" data-ground={ground} aria-labelledby={`${id}-title`}>
      <div className="ch-head">
        <p className="ch-n" aria-hidden="true">
          {pad(n + 1)}
        </p>
        <h2 id={`${id}-title`} className="ch-title" data-rise>
          <Rise lines={[first, rest.join(" ")]} />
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
 * A case study told as a story: the cover with the product and the facts, then the
 * problem, the approach, the decisions and the outcome. Every word comes from the
 * case-study files through data/stories.ts.
 */
export function CaseStory({ id }: { id: string }) {
  const story = stories[id];
  const index = projects.findIndex((entry) => entry.id === id);
  const project = projects[index];
  if (!story || !project) throw new Error(`No case story for "${id}"`);
  const { problem, approach, decisions, outcome } = story;
  // The name as it reads inside a sentence ("this portfolio", not "This portfolio").
  const inline = project.title.startsWith("This ") ? project.title.toLowerCase() : project.title;

  return (
    <PageShell activeSection="work" navBase="/" mainClassName="story-page" footer={<CaseStudyFooter />}>
      <header className={`cv${story.lead ? "" : " cv-poster"}`} data-ground="black">
        <p className="cv-ix t-meta">
          <span>Case {pad(index + 1)}</span>
          <span>{project.category}</span>
          <span>
            {index + 1} of {projects.length}
          </span>
        </p>
        <h1 className="cv-title" data-rise style={{ "--fit": Math.max(...project.title.split(" ").map((word) => word.length)) } as CSSProperties}>
          <Rise lines={[project.title]} />
        </h1>
        <div className="cv-side">
          <p className="cv-tag">{story.tagline}</p>
          <dl className="cv-facts">
            <div>
              <dt className="t-meta">My part</dt>
              <dd>{story.part}</dd>
            </div>
            <div>
              <dt className="t-meta">Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
            <div>
              <dt className="t-meta">Status</dt>
              <dd className="cv-status">{project.label}</dd>
            </div>
            <div>
              <dt className="t-meta">Links</dt>
              <dd className="cv-links">
                {project.href && (
                  <a href={project.href} target="_blank" rel="noreferrer">
                    Visit the site <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.source && (
                  <a href={project.source} target="_blank" rel="noreferrer">
                    Source <span aria-hidden="true">↗</span>
                  </a>
                )}
                {!project.href && !project.source && <span>Private repository</span>}
              </dd>
            </div>
          </dl>
        </div>
        <nav className="cv-chapters" aria-label="Chapters">
          {CHAPTERS.map((chapter, i) => (
            <a key={chapter.id} href={`#${chapter.id}`}>
              <b>{pad(i + 1)}</b>
              <small>{chapter.title}</small>
            </a>
          ))}
        </nav>
        {story.lead ? (
          <div className="cv-lead">
            <ContentImage image={story.lead} sizes="100vw" preload />
          </div>
        ) : (
          <div className="cv-art" aria-hidden="true">
            <ContentImage image={{ ...project.cover, alt: "" }} sizes="(max-width: 899px) 60vw, 30vw" />
            {project.pitch.list && (
              <ul>
                {project.pitch.list.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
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
          <p className="tech">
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
              <Figure key={shot.src} shot={shot} sizes="(max-width: 899px) 100vw, 60vw" />
            ))}
          </div>
        )}
      </Chapter>

      <Chapter n={2} sub={`What I had to decide while building ${inline}, and why.`}>
        {decisions.items.map((item, i) => (
          <article key={item.title} className="dec">
            <p className="dec-n t-meta">03.{i + 1}</p>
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
            {item.shot && <Figure shot={item.shot} sizes="(max-width: 899px) 100vw, 60vw" className={item.shot.height > item.shot.width ? "tall" : undefined} />}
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
            <pre tabIndex={0}>
              <code>{decisions.code.source}</code>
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
              Visit the site <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {project.source && (
            <a className={project.href ? "lnk" : "btn"} href={project.source} target="_blank" rel="noreferrer">
              View the code <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {outcome.linkNote && <p className="t-meta">{outcome.linkNote}</p>}
        </div>
      </Chapter>

      <CaseStudyPager id={project.id} />
    </PageShell>
  );
}
