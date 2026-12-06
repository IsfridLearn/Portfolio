import { Fragment } from "react";
import { Statement } from "@/components/home/Statement";
import { experience } from "@/data/experience";
import { about, profile, stage } from "@/data/profile";
import { skillGroups } from "@/data/skills";

/**
 * About, on black and led by the words: one centred column with the two-line headline,
 * the first paragraph filling in as it is read and the rest of the story, then what I
 * bring as an index of big lines and the rest of the stack. The portrait belongs to Contact.
 */
// The ribbon across the seam between the work and About: the headline, what I bring and
// where, all from the data, so it never says anything the page doesn't.
const RIBBON = [stage.headline.join(" ").replace(/\.$/, ""), ...experience.lines.map((line) => line.title), profile.location];

export function About() {
  const [first, ...rest] = about.paragraphs;

  return (
    <section id="about" className="about" data-ground="black" aria-labelledby="about-title">
      {/* Runs sideways with the scroll (components/home/Transitions.tsx). */}
      <div className="ribbon" aria-hidden="true">
        <p className="ribbon-track" data-ribbon>
          {Array.from({ length: 4 }, (_, copy) => (
            <span key={copy}>
              {RIBBON.map((item) => (
                <Fragment key={item}>
                  {item}
                  <i />
                </Fragment>
              ))}
            </span>
          ))}
        </p>
      </div>
      <div className="about-top">
        <div className="about-copy">
          <p className="t-label">About</p>
          <h2 id="about-title" className="about-title t-title" data-rise>
            <span>
              <span>{about.headline[0]}</span>
            </span>{" "}
            <span>
              <span>{about.headline[1]}</span>
            </span>
          </h2>
          <Statement text={first} underline="hours of unseen work behind it." />
          <div className="about-more">
            {rest.map((paragraph) => (
              <p key={paragraph} className="t-body" data-fade>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* What I bring, as an index: each skill one big line with its real picture set into
          it. Pointing at a line opens its picture and dims the others (home.css). */}
      <div className="bring">
        <p className="pill">What I bring</p>
        <p className="bring-note">{experience.note}</p>
        <ul className="bring-list">
          {experience.lines.map((line) => (
            <li key={line.title} className="bring-row">
              <h3 className="bring-big" aria-label={line.title} data-rise>
                <span>
                  <span>
                    <span className="bring-nw">
                      {line.display[0]}{" "}
                      <span className="bring-chip" data-fit={line.chip.fit ?? "cover"} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small picture set into a line of type */}
                        <img src={line.chip.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: line.chip.position }} />
                      </span>
                    </span>{" "}
                    <span className="bring-nw">{line.display[1]}</span>
                  </span>
                </span>
              </h3>
              <p className="bring-text" data-fade>
                {line.text}
              </p>
              <p className="bring-tools" data-fade>
                {line.tools.join(" / ")}
                {line.proof && (
                  <>
                    {" · "}
                    <a href={line.proof.href}>
                      {line.proof.label} <span aria-hidden="true">→</span>
                    </a>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* The rest of the stack: one line of large type per group, centred. */}
      <div className="stack">
        <h3 className="pill">My stack</h3>
        <dl className="stack-list">
          {skillGroups.map((group) => (
            <div key={group.category} className="stack-row" data-level={group.level} data-fade>
              <dt>{group.category}</dt>
              <dd>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
