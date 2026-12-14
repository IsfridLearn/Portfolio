"use client";

import { useEffect, useRef, useState } from "react";
import { DavaoClock } from "@/components/hp/DavaoClock";
import type { ContactDetails } from "@/types";

/** Shared contact block kept intact for /work/[id] case studies. */
export function HomeContact({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <>
      <p className="hp-ct-note">
        Open to software development internships and freelance web or Android projects. Based in Davao City (UTC+8).
      </p>
      <a className="hp-mail" href={`mailto:${email}`} data-copied={state === "copied" || undefined}>
        {email}
      </a>
      <div className="hp-ct">
        <button type="button" className="hp-btn" onClick={copy}>
          {state === "copied" ? "Copied" : state === "failed" ? "Select address above to copy" : "Copy email"}
        </button>
        <a className="hp-btn hp-btn-o" href={`mailto:${email}`}>
          Open mail app <span className="hp-arw-ne" aria-hidden="true">↗</span>
        </a>
        <span className="sr-only" aria-live="polite">
          {state === "copied"
            ? "Email address copied"
            : state === "failed"
              ? "Could not copy automatically. Select the email address above to copy."
              : ""}
        </span>
      </div>
    </>
  );
}

type TemryshContactProps = {
  email: string;
  resume: string;
  links: ContactDetails["links"];
  footerLine: string;
};

/**
 * Monumental Temrysh-architecture Contact close:
 * Massive split-line display email with cursor-lit monochrome sheen + hairline bottom action ledger.
 */
export function TemryshContact({ email, resume, links, footerLine }: TemryshContactProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const atIndex = email.indexOf("@");
  const localPart = atIndex > -1 ? email.slice(0, atIndex) : email;
  const domainPart = atIndex > -1 ? email.slice(atIndex) : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <>
      <div className="tm-contact-main">
        <p className="tm-contact-note">
          Open to software development internships and freelance web or Android projects. Based in Davao City (UTC+8).
        </p>
        <a
          className="tm-mail"
          href={`mailto:${email}`}
          data-lit=""
          data-copied={state === "copied" || undefined}
          translate="no"
        >
          <span>{localPart}</span>
          {domainPart && <span>{domainPart}</span>}
        </a>
      </div>

      <div className="tm-contact-links hp-lbl">
        <div className="tm-contact-left">
          <button
            type="button"
            className="tm-copy-inline"
            data-copied={state === "copied" || undefined}
            onClick={copy}
          >
            {state === "copied" ? "Copied" : state === "failed" ? "Copy unavailable" : "Copy email"}
          </button>
          {links.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
              {link.label} <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
          {resume && (
            <a href={resume} target="_blank" rel="noreferrer">
              Resume <span className="arw-ne" aria-hidden="true">↗</span>
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          )}
        </div>

        <div className="tm-contact-right">
          <span>{footerLine}</span>
          <DavaoClock />
          <a href="#top">
            Top <span className="arw-u" aria-hidden="true">↑</span>
          </a>
        </div>

        <span className="sr-only" aria-live="polite">
          {state === "copied"
            ? "Email address copied"
            : state === "failed"
              ? "Could not copy automatically. Select the email address above to copy."
              : ""}
        </span>
      </div>
    </>
  );
}
