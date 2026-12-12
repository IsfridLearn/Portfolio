"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { contact } from "@/data/contact";
import { navSections } from "@/data/navigation";
import { useScrolled } from "@/hooks/useActiveSection";

const SHUT_MS = 190;

type HeaderProps = {
  /** Marks this section in the navigation bar (e.g. "projects" on /work pages). */
  active?: string;
  /** "/" on secondary pages, so section links lead back to the homepage. */
  base?: string;
};

/**
 * The slim dark bar shared by /work, case studies and 404: matches the homepage's
 * typography and restraint. Below 820px, navigation moves into an accessible full-screen drawer.
 */
export function Header({ active, base = "/" }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const scrolled = useScrolled(16);
  const shutTimer = useRef(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const resume = contact.resume.trim();
  const email = contact.email.trim();

  const close = useCallback((returnFocus: boolean) => {
    setClosing((alreadyClosing) => {
      if (alreadyClosing) return alreadyClosing;
      const finish = () => {
        setClosing(false);
        setOpen(false);
        if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
      };
      if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return false;
      }
      shutTimer.current = window.setTimeout(finish, SHUT_MS);
      return true;
    });
  }, []);

  // Lock background scroll, take focus, and listen for Escape globally while open.
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("menu-open");
    menuRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const onDocKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      document.removeEventListener("keydown", onDocKey);
    };
  }, [open, close]);

  useEffect(() => () => window.clearTimeout(shutTimer.current), []);

  const onMenuKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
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
    <header className="hdr" data-scrolled={scrolled || undefined}>
      <div className="hdr-in">
        <Link className="hdr-name" href={base} translate="no">
          Andrei<span className="hdr-name-last"> Sanchez</span>
        </Link>
        <nav className="hdr-nav" aria-label="Sections">
          <ul>
            {navSections.map((section) => (
              <li key={section.id}>
                <Link href={`${base}#${section.id}`} aria-current={active === section.id ? "true" : undefined}>
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hdr-right">
          {resume && (
            <a className="hdr-resume" href={resume} target="_blank" rel="noreferrer">
              Resume <span className="hdr-pdf" aria-hidden="true">↗</span>
              <span className="sr-only"> (PDF, opens in a new tab)</span>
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
      </div>

      <div id="site-menu" ref={menuRef} className="menu" hidden={!open} data-state={closing ? "out" : "in"} role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={onMenuKey}>
        <nav aria-label="Sections">
          <ul className="menu-list">
            {navSections.map((section) => (
              <li key={section.id}>
                <Link href={`${base}#${section.id}`} aria-current={active === section.id ? "true" : undefined} onClick={() => close(false)}>
                  {section.label}
                </Link>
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
                {link.label} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          {resume && (
            <a href={resume} target="_blank" rel="noreferrer">
              Resume (PDF) <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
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
