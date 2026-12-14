"use client";

import { useEffect, useId, useRef, useState } from "react";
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
 * Unified navigation index:
 * - Desktop (>= 1080px): Temrysh-style fixed right-edge hairline rail.
 * - Mobile / Tablet (< 1080px): Compact floating bottom-right jump pill + popover sheet.
 */
export function PageRail({ beat, inPage, onJumpAct }: PageRailProps) {
  const activeSection = useActiveSection(TRACKED_IDS);
  const [open, setOpen] = useState(false);
  const sheetId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const currentLabel = !inPage
    ? `${FILM_ACTS[beat]?.num ?? "01"} ${FILM_ACTS[beat]?.label ?? "Liquid"}`
    : (PAGE_STOPS.find((s) => s.id === activeSection)?.label ?? "Work");

  const jumpActMobile = (target: number) => {
    setOpen(false);
    onJumpAct(target);
  };

  return (
    <>
      {/* Desktop right-edge hairline index rail */}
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

      {/* Compact mobile / tablet section-jump control (< 1080px) */}
      <div className="tm-mjump">
        {open && (
          <div
            className="tm-mjump-scrim"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
        )}

        <nav
          id={sheetId}
          className={open ? "tm-msheet is-open" : "tm-msheet"}
          aria-label="Jump to section"
          aria-hidden={!open}
        >
          <div className="tm-msheet-group">
            {FILM_ACTS.map((act, idx) => {
              const isOn = !inPage && beat === idx;
              return (
                <button
                  key={act.num}
                  type="button"
                  tabIndex={open ? 0 : -1}
                  className={isOn ? "tm-msheet-item is-on" : "tm-msheet-item"}
                  aria-current={isOn ? "step" : undefined}
                  onClick={() => jumpActMobile(act.target)}
                >
                  <span className="tm-msheet-num hp-lbl">{act.num}</span>
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>

          <div className="tm-msheet-group">
            {PAGE_STOPS.map((stop) => {
              const isOn =
                inPage &&
                (activeSection === stop.id ||
                  (stop.id === "projects" && activeSection.startsWith("plate-")));
              return (
                <a
                  key={stop.id}
                  href={`#${stop.id}`}
                  tabIndex={open ? 0 : -1}
                  className={[
                    "tm-msheet-item",
                    stop.sub ? "is-sub" : "",
                    isOn ? "is-on" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={isOn ? "true" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{stop.label}</span>
                </a>
              );
            })}
          </div>
        </nav>

        <button
          ref={triggerRef}
          type="button"
          className={open ? "tm-mjump-btn hp-lbl is-open" : "tm-mjump-btn hp-lbl"}
          aria-expanded={open}
          aria-controls={sheetId}
          aria-label={open ? "Close section menu" : `Jump to section (current: ${currentLabel})`}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="hp-dot" aria-hidden="true" />
          <span className="tm-mjump-cur">{open ? "Close" : currentLabel}</span>
          <span className="tm-mjump-ic" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
