"use client";

import { useActiveSection } from "@/hooks/useActiveSection";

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
 * Minimal top wordmark (navigation lives on the right-edge PageRail):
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
      </div>
    </header>
  );
}
