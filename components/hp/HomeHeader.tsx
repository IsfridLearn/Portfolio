"use client";

import { useActiveSection, useScrolled } from "@/hooks/useActiveSection";

const LINKS = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];
// "top", about, certifications and github are tracked too, so nothing is marked while they are in view.
const IDS = ["top", "projects", "about", "experience", "stack", "certifications", "github", "contact"];

/** The slim bar, on the same column as the page: the name, and four links with the current one underlined in red. */
export function HomeHeader() {
  const current = useActiveSection(IDS);
  const scrolled = useScrolled(16);
  return (
    <header className="hp-hd" data-scrolled={scrolled || undefined}>
      <div className="hp-col">
        <a className="hp-me hp-u" href="#top" translate="no">
          Andrei<span className="hp-me-last"> Sanchez</span>
        </a>
        <nav className="hp-nav" aria-label="Sections">
          {LINKS.map((link) => (
            <a key={link.id} className="hp-u" href={`#${link.id}`} aria-current={current === link.id ? "true" : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
