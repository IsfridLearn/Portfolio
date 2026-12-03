"use client";

import { useEffect, useLayoutEffect, useRef, type MouseEvent as ReactMouseEvent } from "react";
import type { AceHandle } from "./ace/scene";

const SEEN = "ace-opened";

// Runs while the page is still being parsed, before the first paint: the first visit of a session
// (not arriving at a section link) marks <html data-ace="on">, which shows the intro and holds the
// hero's entrance. Without JavaScript the attribute never appears and the intro stays hidden.
const DECIDE = `(function(){try{if(location.hash||sessionStorage.getItem("${SEEN}")==="1")return;sessionStorage.setItem("${SEEN}","1");document.documentElement.setAttribute("data-ace","on");window.__aceShow=1}catch(e){}})()`;

type AceWindow = Window & { __aceShow?: number; __lenis?: { stop: () => void; start: () => void; scrollTo: (target: number, options?: object) => void } };

/** The inline script is live in the server HTML only; on the client it is inert text. */
function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * The opening, once per visit: an Ace drops out of the dark and floats; clicking it, tapping it or
 * pressing Enter shatters it onto the homepage. Esc or "Skip intro" goes straight in.
 * The 3D scene (three.js) is loaded only on the visits that show it.
 */
export function AceIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const verbRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLAnchorElement>(null);
  const handleRef = useRef<AceHandle | null>(null);
  const finishRef = useRef<() => void>(() => {});

  // React's development remount resets <html> attributes; put the flag back before paint.
  useLayoutEffect(() => {
    if ((window as AceWindow).__aceShow && !document.documentElement.hasAttribute("data-ace")) {
      document.documentElement.setAttribute("data-ace", "on");
    }
  }, []);

  useEffect(() => {
    const w = window as AceWindow;
    const html = document.documentElement;
    const root = rootRef.current, canvas = canvasRef.current, hit = hitRef.current, prompt = promptRef.current;
    if (!w.__aceShow || !root || !canvas || !hit || !prompt) return;

    let cancelled = false, finished = false;
    // The visitor lands on the hero: no restored scroll position from an earlier load.
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (window.matchMedia("(hover: none)").matches && verbRef.current) verbRef.current.textContent = "Tap the";

    // Nothing behind the intro scrolls while it is up: no wheel, no touch drag, no scroll keys, no page shortcuts.
    const block = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        const items = [skipRef.current, hit.classList.contains("on") ? hit : null].filter(Boolean) as HTMLElement[];
        const at = items.indexOf(document.activeElement as HTMLElement);
        event.preventDefault();
        items[(at + (event.shiftKey ? items.length - 1 : 1)) % items.length]?.focus();
        return;
      }
      event.stopPropagation();
      if (event.key === "Escape") { event.preventDefault(); skip(); return; }
      if ((event.key === "Enter" || event.key === " ") && document.activeElement !== skipRef.current) {
        event.preventDefault();
        if (handleRef.current) handleRef.current.enter(); else finish();
        return;
      }
      if ([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) event.preventDefault();
    };
    root.addEventListener("wheel", block, { passive: false });
    root.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", onKey, true);
    // The smooth scroller starts in the same commit; pause it as soon as it exists.
    let lenisFrame = requestAnimationFrame(function pause() {
      if (w.__lenis) w.__lenis.stop(); else lenisFrame = requestAnimationFrame(pause);
    });

    const release = () => { if (html.getAttribute("data-ace") === "on") html.setAttribute("data-ace", "out"); };
    const finish = () => {
      if (finished) return;
      finished = true;
      html.removeAttribute("data-ace");
      w.__aceShow = 0;
      cleanup();
      window.scrollTo(0, 0);
      w.__lenis?.start();
      w.__lenis?.scrollTo(0, { immediate: true, force: true });
      history.scrollRestoration = restoration;
      handleRef.current?.destroy();
      handleRef.current = null;
    };
    const skip = () => { if (handleRef.current) handleRef.current.enter(true); else finish(); };
    finishRef.current = skip;
    const cleanup = () => {
      cancelAnimationFrame(lenisFrame);
      root.removeEventListener("wheel", block);
      root.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", onKey, true);
    };

    // The card is printed with the site's own faces, so wait (briefly) for them.
    const css = getComputedStyle(html);
    const fonts = {
      poster: css.getPropertyValue("--font-poster").trim() || "Impact, sans-serif",
      mono: css.getPropertyValue("--font-mono").trim() || "ui-monospace, monospace",
    };
    const fontsReady = Promise.race([
      Promise.all([document.fonts.load(`400 100px ${fonts.poster}`), document.fonts.load(`500 20px ${fonts.mono}`)]),
      new Promise((resolve) => window.setTimeout(resolve, 1500)),
    ]).catch(() => undefined);

    Promise.all([import("./ace/scene"), fontsReady])
      .then(([{ startAce }]) => {
        if (cancelled || finished) return;
        handleRef.current = startAce({ root, canvas, hit, prompt, page: document.getElementById("main") }, fonts, { onBreak: release, onDone: finish });
        // No WebGL: straight to the page.
        if (!handleRef.current) finish();
      })
      .catch(finish);

    return () => {
      cancelled = true;
      cleanup();
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, []);

  const onSkip = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    finishRef.current();
  };

  return (
    <>
      <InlineScript html={DECIDE} />
      <div ref={rootRef} className="ace" role="dialog" aria-modal="true" aria-label="Opening">
        <canvas ref={canvasRef} className="ace-gl" aria-hidden="true" />
        <div className="ace-ui">
          <div className="ace-top">
            <span>Andrei Sanchez · Portfolio</span>
            <a ref={skipRef} href="#main" onClick={onSkip}>
              Skip intro →
            </a>
          </div>
          <button ref={hitRef} className="ace-hit" type="button" aria-label="Enter the portfolio of Andrei Sanchez" />
          <div ref={promptRef} className="ace-prompt" aria-hidden="true">
            <div className="ace-cta">
              <span ref={verbRef} className="a">
                Click the
              </span>
              <span className="b">Ace</span>
              <span className="c">to enter</span>
            </div>
            <small>or press Enter</small>
          </div>
        </div>
      </div>
    </>
  );
}
