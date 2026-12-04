import { Statement } from "@/components/home/Statement";
import { ContentImage } from "@/components/ui/ContentImage";
import { experience } from "@/data/experience";
import { photos } from "@/data/photos";
import { about } from "@/data/profile";
import { skillGroups } from "@/data/skills";

/**
 * About, on black: the two-line headline, the first paragraph filling in as it is read,
 * the profile photograph, the rest of the story, then what I bring as a ruled list.
 */
export function About() {
  const [first, ...rest] = about.paragraphs;

  return (
    <section id="about" className="about" data-ground="black" aria-labelledby="about-title">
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
              <p key={paragraph} className="t-body">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        <div className="about-photo" data-wipe>
          <ContentImage image={photos.profile} sizes="(max-width: 899px) 92vw, 38vw" />
        </div>
      </div>

      <div className="bring">
        <div className="bring-head">
          <h3 id="bring-title" className="t-head">
            What I bring
          </h3>
          <p className="t-label">{experience.note}</p>
        </div>
        <ul className="bring-list">
          {experience.lines.map((line) => (
            <li key={line.title} className="bring-row">
              <h4 className="bring-title">{line.title}</h4>
              <p className="bring-text">{line.text}</p>
              <p className="bring-tools t-meta">{line.tools.join(" · ")}</p>
              {line.proof ? (
                <a className="lnk bring-proof" href={line.proof.href}>
                  {line.proof.label} <span className="arw" aria-hidden="true">→</span>
                </a>
              ) : (
                <span className="bring-proof" />
              )}
            </li>
          ))}
        </ul>
        <div className="workflow">
          <h4 className="t-label">Also in my workflow</h4>
          <dl className="workflow-list t-meta">
            {skillGroups.map((group) => (
              <div key={group.category}>
                <dt>{group.category}</dt>
                <dd>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
