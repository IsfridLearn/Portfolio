"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type CSSProperties } from "react";
import { contact } from "@/data/contact";
import { navSections } from "@/data/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";

// How long the menu takes to close (header.css, menu-shut).
const SHUT_MS = 520;
// "home" is tracked too, so no section is marked while the hero is on screen.
const IDS = ["home", ...navSections.map((section) => section.id)];
type Ground = "black" | "paper" | "red";
type LenisLike = { stop: () => void; start: () => void; scrollTo: (target: Element, options: { offset: number; force: boolean }) => void };
const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;

type HeaderProps = {
  /** Marks this section instead of following the scroll position (case-study pages). */
  active?: string;
  /** "/" on other pages, so section links lead back to the homepage. */
  base?: string;
};

/**
 * The bar on every page: the name, the sections, the resume and a way to write.
 * It takes the ground of whatever section is under it, so it never sits on the page
 * as a separate box. The current section carries the red mark. Below 900px the
 * sections move into a full-screen menu.
 */
export function Header({ active, base = "" }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const shutTimer = useRef(0);
  const [ground, setGround] = useState<Ground>("black");
  const scrolled = useActiveSection(IDS);
  const current = active ?? scrolled;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const resume = contact.resume.trim();
  const email = contact.email.trim();

  // Follow the ground of the section under the bar.
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const y = 32;
      // Sections can overlap while one slides over another (components/home/Transitions.tsx);
      // the later one is on top, so the last match wins.
      let found: Ground | null = null;
      for (const section of document.querySelectorAll<HTMLElement>("main [data-ground]")) {
        const box = section.getBoundingClientRect();
        if (box.top <= y && box.bottom > y) found = (section.dataset.ground as Ground) ?? "black";
      }
      if (found) setGround(found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The open menu holds the page still and takes focus.
  useEffect(() => {
    if (!open) return;
    lenis()?.stop();
    document.documentElement.classList.add("menu-open");
    menuRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    return () => {
      lenis()?.start();
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(shutTimer.current), []);

  // Closing plays the opening backwards (the curtain lifts, the items drop away), then hides.
  const close = (returnFocus: boolean) => {
    if (!open || closing) return;
    const finish = () => {
      setClosing(false);
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setClosing(true);
    shutTimer.current = window.setTimeout(finish, SHUT_MS);
  };

  // A section link on this page: free the page and glide there while the curtain lifts.
  const go = (event: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    const target = base ? null : document.getElementById(id);
    close(false);
    if (!target) return;
    event.preventDefault();
    document.documentElement.classList.remove("menu-open");
    const offset = id === "home" ? 0 : -64;
    const glide = lenis();
    if (glide) {
      glide.start();
      glide.scrollTo(target, { offset, force: true });
    } else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
    history.pushState(null, "", `#${id}`);
  };

  const onMenuKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (event.key !== "Tab") return;
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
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
  };

  return (
    <header className="hdr" data-ground={open ? "black" : ground} style={{ viewTransitionName: "site-header" }}>
      <a className="hdr-name" href={`${base}#home`}>
        Andrei Sanchez
      </a>
      <nav className="hdr-nav" aria-label="Sections">
        <ul>
          {navSections.map((section) => (
            <li key={section.id}>
              <a href={`${base}#${section.id}`} aria-current={current === section.id ? "true" : undefined}>
                <span className="roll">
                  <span>{section.label}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="hdr-right">
        {resume && (
          <a className="hdr-resume" href={resume} target="_blank" rel="noreferrer">
            Resume <span className="hdr-pdf" aria-hidden="true">↗</span>
            <span className="sr-only"> (PDF)</span>
          </a>
        )}
        {email && (
          <a className="hdr-write" href={`${base}#contact`}>
            Write to me
          </a>
        )}
        <button
          ref={triggerRef}
          type="button"
          className="hdr-menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => (open ? close(true) : setOpen(true))}
        >
          {open && !closing ? "Close" : "Menu"}
        </button>
      </div>

      <div id="site-menu" ref={menuRef} className="menu" hidden={!open} data-state={closing ? "out" : "in"} role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={onMenuKey}>
        <nav aria-label="Sections">
          <ul className="menu-list">
            {navSections.map((section, i) => (
              <li key={section.id} style={{ "--i": i } as CSSProperties}>
                <a href={`${base}#${section.id}`} aria-current={current === section.id ? "true" : undefined} onClick={(event) => go(event, section.id)}>
                  <span className="menu-n t-meta" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="menu-t">
                    <span>{section.label}</span>
                  </span>
                  <span className="menu-arw" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-foot">
          {email && (
            <a className="menu-mail" href={`mailto:${email}`}>
              {email}
            </a>
          )}
          {contact.links
            .filter((link) => link.href.trim() !== "")
            .map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            ))}
          {resume && (
            <a href={resume} target="_blank" rel="noreferrer">
              Resume (PDF)
            </a>
          )}
          <button type="button" className="menu-close" onClick={() => close(true)}>
            Close menu
          </button>
        </div>
      </div>
    </header>
  );
}
