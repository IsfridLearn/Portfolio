"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { contact } from "@/data/contact";
import { navSections } from "@/data/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";

const LABELS: Record<string, string> = { home: "Opening", work: "Selected work", beyond: "Beyond the screen" };
const SCENES = [{ id: "home", label: "Home" }, ...navSections].map((section) => ({
  id: section.id,
  label: LABELS[section.id] ?? section.label,
}));
const SCENE_IDS = SCENES.map((scene) => scene.id);
const pad = (value: number) => String(value).padStart(2, "0");
// A scene lands just below the overlay's bar.
const SCENE_OFFSET = 64;

type LenisLike = { stop: () => void; start: () => void };
const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;

type HudProps = {
  /** Shows this scene instead of following the scroll position (case-study pages). */
  active?: string;
  /** "/" on other pages, so scene links lead back to the homepage. */
  base?: string;
};

/**
 * The recording overlay that frames every page: a tally light, the real time spent
 * on the site as a timecode, the current scene, and the scene-select menu.
 * At the contact section the tally goes out and the readout says the take is a wrap.
 */
export function Hud({ active, base = "" }: HudProps) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const scrolled = useActiveSection(SCENE_IDS);
  const current = active ?? scrolled;
  const index = Math.max(0, SCENES.findIndex((scene) => scene.id === current));
  const wrap = !active && current === "contact";
  const hudRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const resume = contact.resume.trim();
  const email = contact.email.trim();

  // The timecode: time on the site, hours to frames at 24 fps. It freezes on the wrap.
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    let last = "";
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const text = `${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor(elapsed / 60) % 60)}:${pad(Math.floor(elapsed) % 60)}:${pad(Math.floor((elapsed % 1) * 24))}`;
      if (text !== last && timeRef.current && hudRef.current?.dataset.live !== "false") {
        timeRef.current.textContent = text;
        last = text;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // How far down the page you are, as a thin red line along the top edge.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      hudRef.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const openMenu = () => {
    setShown(true);
    setOpen(true);
  };

  // Opening and closing: the panel stays mounted long enough to wipe out.
  useEffect(() => {
    if (open) {
      lenis()?.stop();
      document.documentElement.classList.add("menu-open");
      return;
    }
    lenis()?.start();
    document.documentElement.classList.remove("menu-open");
    const timer = window.setTimeout(() => setShown(false), 560);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !shown) return;
    const frame = requestAnimationFrame(() => {
      panelRef.current?.closest(".menu")?.classList.add("open");
      panelRef.current?.querySelectorAll<HTMLElement>(".menu-link")[index]?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
    // Focus the current scene only when the menu opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, shown]);

  // Choosing a scene: unfreeze the page first, then glide there. On another page, a normal link.
  const goToScene = (event: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    if (base) {
      close(false);
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    close(false);
    const smooth = lenis() as (LenisLike & { scrollTo: (target: HTMLElement, options?: object) => void }) | undefined;
    smooth?.start();
    document.documentElement.classList.remove("menu-open");
    const offset = id === "home" ? 0 : -SCENE_OFFSET;
    const arrived = () => Math.abs(target.getBoundingClientRect().top + offset) < 24;
    // If the page re-measures mid-glide (fonts or images still landing), finish the move.
    const settle = () => {
      if (arrived()) return;
      if (smooth) smooth.scrollTo(target, { offset, immediate: true, force: true });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset });
    };
    requestAnimationFrame(() => {
      if (smooth) smooth.scrollTo(target, { offset, force: true, onComplete: settle });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset });
      history.pushState(null, "", `#${id}`);
      window.setTimeout(settle, 2200);
    });
  };

  const close = (returnFocus: boolean) => {
    panelRef.current?.closest(".menu")?.classList.remove("open");
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
  };

  // M opens the menu from anywhere outside a text field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      if (!open && (event.key === "m" || event.key === "M") && !event.metaKey && !event.ctrlKey && !event.altKey) {
        openMenu();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const onPanelKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    const number = Number(event.key);
    if (Number.isInteger(number) && number >= 1 && number <= SCENES.length) {
      event.preventDefault();
      panelRef.current?.querySelectorAll<HTMLAnchorElement>(".menu-link")[number - 1]?.click();
      return;
    }
    if (event.key === "Tab") {
      const items = [...(panelRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <>
      <div ref={hudRef} className="hud" data-live={wrap ? "false" : "true"}>
        <span className="hud-progress" aria-hidden="true" />
        <span className="corner tl" aria-hidden="true" />
        <span className="corner tr" aria-hidden="true" />
        <span className="corner bl" aria-hidden="true" />
        <span className="corner br" aria-hidden="true" />
        <div className="hud-bar">
          <p className="hud-rec" aria-hidden="true">
            <span className="tally" />
            <span>{wrap ? "Wrap" : "Rec"}</span>
            <span ref={timeRef}>00:00:00:00</span>
          </p>
          <p className="hud-scene" aria-live="polite">
            <span>Scene {pad(index)}</span>
            <span>{SCENES[index].label}</span>
          </p>
          <div className="hud-right">
            {resume && (
              <a className="hud-btn hud-btn-resume" href={resume} target="_blank" rel="noreferrer">
                Résumé
              </a>
            )}
            <button
              ref={triggerRef}
              type="button"
              className="hud-btn hud-btn-menu"
              aria-expanded={open}
              aria-controls="scene-menu"
              onClick={() => (open ? close(true) : openMenu())}
            >
              Menu
            </button>
          </div>
        </div>
      </div>

      <div id="scene-menu" className="menu" hidden={!shown}>
        <div className="menu-veil" onClick={() => close(true)} aria-hidden="true" />
        <div
          ref={panelRef}
          className="menu-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Scene select"
          onKeyDown={onPanelKey}
        >
          <div className="menu-top">
            <span>Scene select, 1 to {SCENES.length}</span>
            <button type="button" className="menu-close" onClick={() => close(true)}>
              Close
            </button>
          </div>
          <ol className="menu-list">
            {SCENES.map((scene, i) => (
              <li key={scene.id}>
                <a
                  className="menu-link"
                  href={`${base}#${scene.id}`}
                  aria-current={i === index}
                  style={{ "--i": i } as CSSProperties}
                  onClick={(event) => goToScene(event, scene.id)}
                >
                  <span className="n">{pad(i)}</span>
                  <span className="t">{scene.label}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="menu-foot">
            {email && (
              <a className="mail" href={`mailto:${email}`}>
                {email}
              </a>
            )}
            {contact.links
              .filter((link) => link.href.trim() !== "")
              .map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}, {link.handle}
                </a>
              ))}
          </div>
        </div>
      </div>
    </>
  );
}
