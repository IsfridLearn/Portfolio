"use client";

import { useEffect, useRef, useState } from "react";

/** The close: availability note, the address set large, a Copy button and a way to open the mail app. */
export function HomeContact({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      // Some browsers block the clipboard; the address stays on screen to copy by hand.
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
