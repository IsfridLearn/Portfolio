"use client";

import { useActiveSection } from "@/hooks/useActiveSection";

type PageRailProps = {
  beat: number;
  inPage: boolean;
  onJumpAct: (target: number) => void;
};

const FILM_ACTS = [
  { num: "01", label: "Liquid", target: 0 },
  { num: "02", label: "Sculpture", target: 0.50 },
  { num: "03", label: "Pisces", target: 0.96 },
] as const;

const PAGE_STOPS = [
  { id: "projects", label: "Work", sub: false },
  { id: "plate-isfridia", label: "Isfridia", sub: true },
  { id: "plate-dabashare", label: "DabaShare", sub: true },
  { id: "plate-rentdavao", label: "RentDavao", sub: true },
  { id: "about", label: "About", sub: false },
  { id: "experience", label: "Experience", sub: false },
  { id: "stack", label: "Stack", sub: false },
  { id: "certifications", label: "Certifications", sub: false },
  { id: "github", label: "GitHub", sub: false },
  { id: "contact", label: "Contact", sub: false },
] as const;

const TRACKED_IDS = PAGE_STOPS.map((s) => s.id);

/**
 * Continuous Temrysh-architecture right-edge hairline index rail.
 * Unifies the 3 WebGL hero acts (01 Liquid, 02 Sculpture, 03 Pisces) with every editorial plate
 * and section down to Contact, using #E50920 as the sole active signal.
 */
export function PageRail({ beat, inPage, onJumpAct }: PageRailProps) {
  const activeSection = useActiveSection(TRACKED_IDS);

  return (
    <nav
      className={inPage ? "tm-rail is-page" : "tm-rail is-film"}
      aria-label="Page index"
    >
      {FILM_ACTS.map((act, idx) => {
        const isOn = !inPage && beat === idx;
        return (
          <button
            key={act.num}
            type="button"
            className={isOn ? "tm-rail-item is-film is-on" : "tm-rail-item is-film"}
            aria-current={isOn ? "step" : undefined}
            aria-label={`Jump to ${act.num} ${act.label}`}
            onClick={() => onJumpAct(act.target)}
          >
            <span className="tm-rail-lbl">
              <b>{act.num}</b>
              {act.label}
            </span>
            <i aria-hidden="true" />
          </button>
        );
      })}

      <hr aria-hidden="true" />

      {PAGE_STOPS.map((stop) => {
        const isOn =
          inPage &&
          (activeSection === stop.id ||
            (stop.id === "projects" && activeSection.startsWith("plate-")));
        return (
          <a
            key={stop.id}
            href={`#${stop.id}`}
            className={[
              "tm-rail-item is-sec",
              stop.sub ? "is-sub" : "",
              isOn ? "is-on" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={isOn ? "true" : undefined}
          >
            <span className="tm-rail-lbl">{stop.label}</span>
            <i aria-hidden="true" />
          </a>
        );
      })}
    </nav>
  );
}
