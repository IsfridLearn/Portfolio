"use client";

import { useEffect, useRef } from "react";
import { ContentImage } from "@/components/ui/ContentImage";
import { prints } from "@/data/photos";
import { profile } from "@/data/profile";

// The portrait's code side is drawn from this site's own source.
const CODE =
  'const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false }); const reveal = new IntersectionObserver((entries) => { for (const entry of entries) { if (!entry.isIntersecting) continue; entry.target.classList.replace("wipe-wait", "wipe-in"); reveal.unobserve(entry.target); } }); export function ContactWord() { const wordRef = useRef(null); const pointer = { x: 0, y: 0, active: false }; const lean = letters.map(() => ({ x: 0, y: 0 })); return null; } ';
const KEYWORD = /\b(const|new|for|of|if|continue|export|function|return|true|false|null)\b/g;
const GLYPHS = "{}[]()<>=+-*/;:._#$%&01";
const CW = 6.6;
const CH = 11;
const SLANT = 0.0882; // tan(10°) / 2: the slash leans the same 10° everywhere

/**
 * The hero is one stage cut by the red slash. Left of it, the camera: the portrait as a
 * red print under a studio light. Right of it, the code: the same portrait drawn in the
 * site's own source over a field of it. The slash follows the cursor (or a drag on touch),
 * the code decodes along its edge while it moves, and scrolling away cuts to code.
 */
export function HeroStage() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLCanvasElement>(null);
  const scrRef = useRef<HTMLCanvasElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const worldCam = useRef<HTMLParagraphElement>(null);
  const worldCode = useRef<HTMLParagraphElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const code = codeRef.current;
    const scr = scrRef.current;
    const photo = camRef.current?.querySelector("img");
    if (!hero || !stage || !code || !scr || !photo) return;
    document.documentElement.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine && hintRef.current) hintRef.current.textContent = "Drag across: camera on one side of the slash, code on the other.";

    const keyword = new Array(CODE.length).fill(false);
    for (const match of CODE.matchAll(KEYWORD)) for (let i = match.index; i < match.index + match[0].length; i++) keyword[i] = true;

    let cells: number[] = [];
    let W = 0;
    let H = 0;
    const draw = () => {
      if (!photo.naturalWidth) return;
      W = stage.clientWidth;
      H = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const canvas of [code, scr]) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const c = code.getContext("2d");
      if (!c) return;
      c.clearRect(0, 0, W, H);
      c.textBaseline = "top";
      c.font = '400 12px "Geist Mono", Consolas, monospace';
      c.fillStyle = "rgba(255,255,255,0.06)";
      const span = Math.ceil(W / 7.2) + 2;
      const loop = CODE + CODE + CODE;
      for (let y = 14, k = 0; y < H; y += 21, k++) c.fillText(loop.substr((k * 53) % CODE.length, span), 6 - (k % 4) * 9, y);
      const sr = stage.getBoundingClientRect();
      const pr = photo.getBoundingClientRect();
      const cols = Math.floor(pr.width / CW);
      const rows = Math.floor(pr.height / CH);
      if (cols < 2 || rows < 2) return;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d");
      if (!o) return;
      o.drawImage(photo, 0, 0, cols, rows);
      let px: Uint8ClampedArray;
      try {
        px = o.getImageData(0, 0, cols, rows).data;
      } catch {
        return;
      }
      c.font = '500 10.5px "Geist Mono", Consolas, monospace';
      cells = [];
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const i = (r * cols + q) * 4;
          if (px[i + 3] < 70) continue;
          const light = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
          const alpha = 0.16 + 0.84 * Math.pow(light, 0.75);
          const x = pr.left - sr.left + q * CW;
          const y = pr.top - sr.top + r * CH;
          const j = k++ % CODE.length;
          c.fillStyle = "#080808";
          c.fillRect(x, y, CW, CH);
          c.fillStyle = keyword[j] ? `rgba(229,9,32,${Math.min(1, alpha + 0.25).toFixed(3)})` : `rgba(255,255,255,${alpha.toFixed(3)})`;
          c.fillText(CODE[j], x, y);
          cells.push(x, y, alpha);
        }
      }
    };

    let sx = reduce ? 0.5 : 1.12;
    let pointerX = 0.5;
    let exit = 0;
    let intro = !reduce;
    let frame = 0;
    const target = () => pointerX * (1 - exit) + 0.06 * exit;

    const scramble = (moving: boolean) => {
      const c = scr.getContext("2d");
      if (!c) return;
      c.clearRect(0, 0, W, H);
      if (!moving || reduce) return;
      const X = sx * W;
      const o = H * SLANT;
      c.font = '500 10.5px "Geist Mono", Consolas, monospace';
      c.textBaseline = "top";
      for (let i = 0; i < cells.length; i += 3) {
        const x = cells[i];
        const y = cells[i + 1];
        const d = x - (X + o - (2 * o * (y + CH / 2)) / H);
        if (d < 4 || d > 52) continue;
        c.fillStyle = "#080808";
        c.fillRect(x, y, CW, CH);
        c.fillStyle = Math.random() < 0.3 ? "rgba(229,9,32,0.95)" : `rgba(255,255,255,${cells[i + 2].toFixed(3)})`;
        c.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
      }
    };
    const apply = () => {
      stage.style.setProperty("--x", `${(sx * 100).toFixed(2)}%`);
      stage.style.setProperty("--o", `${(stage.clientHeight * SLANT).toFixed(1)}px`);
      worldCam.current?.style.setProperty("--a", (0.35 + 0.65 * Math.min(1, Math.max(0, (sx - 0.25) / 0.5))).toFixed(2));
      worldCode.current?.style.setProperty("--a", (0.35 + 0.65 * Math.min(1, Math.max(0, (0.75 - sx) / 0.5))).toFixed(2));
    };
    const step = () => {
      const goal = target();
      sx += (goal - sx) * (reduce ? 1 : intro ? 0.045 : 0.1);
      if (intro && Math.abs(goal - sx) < 0.01) intro = false;
      apply();
      const moving = Math.abs(goal - sx) > 0.0008;
      scramble(moving);
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.buttons === 0) return;
      if ((event.target as HTMLElement).closest("a, button")) return;
      pointerX = Math.min(0.92, Math.max(0.08, event.clientX / window.innerWidth));
      intro = false;
      wake();
    };
    const onLeave = () => {
      pointerX = 0.5;
      wake();
    };
    // Scrolling away cuts from camera to code.
    const onScroll = () => {
      const next = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight * 0.8)));
      if (Math.abs(next - exit) < 0.002) return;
      exit = next;
      wake();
    };

    const start = () => {
      draw();
      apply();
      hero.classList.add("ready");
      wake();
    };
    if (photo.complete && photo.naturalWidth) start();
    else photo.addEventListener("load", start, { once: true });
    document.fonts?.ready.then(draw);
    let resizeFrame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        draw();
        apply();
      });
    });
    resize.observe(stage);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      resize.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section ref={heroRef} id="home" className="ox-hero" aria-labelledby="home-title">
      <div
        ref={stageRef}
        className="ox-stage"
        role="img"
        aria-label="Portrait of Andrei Sanchez in a black suit. Left of a red slash it is a red-tinted photograph; right of it the same portrait is drawn in lines of this site's code."
      >
        <canvas ref={codeRef} aria-hidden="true" />
        <div ref={camRef} className="ox-cam" aria-hidden="true">
          <ContentImage className="ox-portrait" image={prints.dark} sizes="(max-width: 899px) 96vw, 50vw" preload />
          <span className="ox-duo" />
        </div>
        <canvas id="ox-scr" ref={scrRef} aria-hidden="true" />
        <span className="ox-slash" aria-hidden="true" />
      </div>

      <p ref={worldCam} className="ox-world cam" aria-hidden="true">
        {"/* on camera */"}
      </p>
      <p ref={worldCode} className="ox-world code" aria-hidden="true">
        {"/* in code */"}
      </p>
      <p ref={hintRef} className="ox-hint">
        Move across the screen: camera on one side of the slash, code on the other.
      </p>

      <h1 id="home-title" className="ox-name">
        <span className="ln">
          <span>{profile.first}</span>
        </span>
        <span className="ln">
          <span>{profile.last}</span>
        </span>
      </h1>

      <div className="ox-side">
        <p>
          <b>Developer and creative technologist, {profile.location}.</b> I build web and Android apps, and I work in front of
          the camera as a model and pageant titleholder.
        </p>
        <div className="ox-actions">
          <a className="ox-btn ox-btn-red" href="#work">
            See the takes
          </a>
          <a className="ox-btn" href="#beyond">
            Beyond the screen
          </a>
        </div>
      </div>
    </section>
  );
}
