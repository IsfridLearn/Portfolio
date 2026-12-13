"use client";

import { useActiveSection } from "@/hooks/useActiveSection";

const LINKS = [
  { id: "projects", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

const IDS = [
  "top",
  "projects",
  "plate-isfridia",
  "plate-dabashare",
  "plate-rentdavao",
  "about",
  "experience",
  "stack",
  "certifications",
  "github",
  "contact",
];

/**
 * Slim Temrysh-grade top header:
 * Transparent over the 3-act WebGL hero; softly masked backdrop blur once Selected Work enters.
 */
export function HomeHeader() {
  const current = useActiveSection(IDS);
  const pastHero = current !== "top";

  return (
    <header className="hp-hd" data-solid={pastHero || undefined}>
      <div className="hp-hd-inner">
        <a className="hp-me hp-u" href="#top" translate="no">
          Andrei<span className="hp-me-last"> Sanchez</span>
          <span className="hp-me-role hp-lbl" aria-hidden="true">
            — Software developer
          </span>
        </a>
        <nav className="hp-nav" aria-label="Sections">
          {LINKS.map((link) => {
            const isActive =
              current === link.id ||
              (link.id === "projects" && current.startsWith("plate-"));
            return (
              <a
                key={link.id}
                className="hp-u"
                href={`#${link.id}`}
                aria-current={isActive ? "true" : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
