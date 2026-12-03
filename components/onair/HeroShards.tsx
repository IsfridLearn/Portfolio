"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContentImage } from "@/components/ui/ContentImage";
import { prints } from "@/data/photos";
import { profile } from "@/data/profile";

// The code side of the portrait is drawn from this site's own source.
const CODE =
  'const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false }); const reveal = new IntersectionObserver((entries) => { for (const entry of entries) { if (!entry.isIntersecting) continue; entry.target.classList.replace("wipe-wait", "wipe-in"); reveal.unobserve(entry.target); } }); export function ContactWord() { const wordRef = useRef(null); const pointer = { x: 0, y: 0, active: false }; const lean = letters.map(() => ({ x: 0, y: 0 })); return null; } ';
const KEYWORD = /\b(const|new|for|of|if|continue|export|function|return|true|false|null)\b/g;
const SHARDS = 9;
const SLANT = 0.0882; // half of tan(10°): every edge leans on the slash angle
const DEPTH = [0.6, 1.4, 0.9, 1.8, 0.7, 1.5, 1.1, 1.9, 0.8];
const HOLD_MS = 750;

/**
 * The hero is the portrait cut into glass shards on the slash angle. Each shard sits at
 * its own depth and shifts with the cursor. Pass over a shard and it flips from camera
 * (the red print) to code (the same portrait drawn in this site's source), leaving a
 * trail that settles back. On load the shards snap together; scrolling away shatters them.
 */
export function HeroShards() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const [codeUrl, setCodeUrl] = useState("");

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const photo = stage?.querySelector<HTMLImageElement>(".hx-cam img");
    if (!hero || !stage || !photo) return;
    document.documentElement.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine && hintRef.current) hintRef.current.textContent = "Drag across the portrait to turn it into code.";
    const shards = [...stage.querySelectorAll<HTMLElement>(".hx-shard")];
    const keyword = new Array(CODE.length).fill(false);
    for (const match of CODE.matchAll(KEYWORD)) for (let i = match.index; i < match.index + match[0].length; i++) keyword[i] = true;

    // Shard outlines: vertical slices on the slash angle, with a hairline gap between them.
    const cut = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const o = H * SLANT;
      const step = W / SHARDS;
      stage.style.setProperty("--seam", `${(6 * step).toFixed(1)}px`);
      shards.forEach((shard, k) => {
        const x0 = k === 0 ? -o * 2 : k * step + 1.5;
        const x1 = k === SHARDS - 1 ? W + o * 2 : (k + 1) * step - 1.5;
        shard.style.clipPath = `polygon(${x0 + o}px 0, ${x1 + o}px 0, ${x1 - o}px ${H}px, ${x0 - o}px ${H}px)`;
      });
    };

    // The code drawing: a faint field of source behind the portrait, the portrait in source on top.
    const draw = () => {
      if (!photo.naturalWidth) return;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const c = canvas.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = "#080808";
      c.fillRect(0, 0, W, H);
      c.textBaseline = "top";
      c.font = '400 12px "Geist Mono", Consolas, monospace';
      c.fillStyle = "rgba(255,255,255,0.07)";
      const span = Math.ceil(W / 7.2) + 2;
      const loop = CODE + CODE + CODE;
      for (let y = 14, k = 0; y < H; y += 21, k++) c.fillText(loop.substr((k * 53) % CODE.length, span), 6 - (k % 4) * 9, y);
      const h = Math.min(H * 0.92, window.innerWidth * 0.66);
      const w = (h * photo.naturalWidth) / photo.naturalHeight;
      const left = (W - w) / 2;
      const top = H - h;
      const CW = 6.6;
      const CH = 11;
      const cols = Math.floor(w / CW);
      const rows = Math.floor(h / CH);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d");
      if (!o || cols < 2 || rows < 2) return;
      o.drawImage(photo, 0, 0, cols, rows);
      let px: Uint8ClampedArray;
      try {
        px = o.getImageData(0, 0, cols, rows).data;
      } catch {
        return;
      }
      c.font = '500 10.5px "Geist Mono", Consolas, monospace';
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const i = (r * cols + q) * 4;
          if (px[i + 3] < 70) continue;
          const light = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
          const alpha = 0.16 + 0.84 * Math.pow(light, 0.75);
          const x = left + q * CW;
          const y = top + r * CH;
          const j = k++ % CODE.length;
          c.fillStyle = "#080808";
          c.fillRect(x, y, CW, CH);
          c.fillStyle = keyword[j] ? `rgba(229,9,32,${Math.min(1, alpha + 0.25).toFixed(3)})` : `rgba(255,255,255,${alpha.toFixed(3)})`;
          c.fillText(CODE[j], x, y);
        }
      }
      setCodeUrl(canvas.toDataURL("image/webp", 0.86));
    };

    // Depth: each shard follows the cursor by its own amount, so the glass separates.
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const place = () => {
      now.x += (goal.x - now.x) * 0.09;
      now.y += (goal.y - now.y) * 0.09;
      shards.forEach((shard, k) => {
        shard.style.setProperty("--px", `${(now.x * DEPTH[k] * 14).toFixed(2)}px`);
        shard.style.setProperty("--py", `${(now.y * DEPTH[k] * 9).toFixed(2)}px`);
      });
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002 ? requestAnimationFrame(place) : 0;
    };

    // The trail: a shard under the pointer turns to code and settles back a beat after it leaves.
    const timers = new Map<HTMLElement, number>();
    const flip = (shard: HTMLElement) => {
      shard.classList.add("is-code");
      window.clearTimeout(timers.get(shard));
      timers.set(shard, window.setTimeout(() => shard.classList.remove("is-code"), HOLD_MS));
    };
    const shardAt = (clientX: number, clientY: number) => {
      const box = stage.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      const o = box.height * SLANT;
      const shifted = x - (o - (2 * o * y) / box.height); // undo the lean at this height
      const k = Math.floor(shifted / (box.width / SHARDS));
      return shards[Math.max(0, Math.min(SHARDS - 1, k))];
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.buttons === 0) return;
      if ((event.target as HTMLElement).closest("a, button")) return;
      const box = hero.getBoundingClientRect();
      if (!reduce) {
        goal.x = ((event.clientX - box.left) / box.width) * 2 - 1;
        goal.y = ((event.clientY - box.top) / box.height) * 2 - 1;
        if (!frame) frame = requestAnimationFrame(place);
      }
      flip(shardAt(event.clientX, event.clientY));
    };
    const onLeave = () => {
      goal.x = 0;
      goal.y = 0;
      if (!reduce && !frame) frame = requestAnimationFrame(place);
    };
    const onTap = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || (event.target as HTMLElement).closest("a, button")) return;
      flip(shardAt(event.clientX, event.clientY));
    };

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // The snap together: shards arrive along the slash from alternating ends.
      gsap.fromTo(
        shards,
        { yPercent: (k: number) => (k % 2 ? 110 : -110), opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, ease: "expo.out", stagger: { each: 0.055, from: "center" }, delay: 0.15 },
      );
      // The shatter: scrolling away sends them apart at their own depths.
      gsap.to(shards, {
        yPercent: (k: number) => (k % 2 ? 1 : -1) * DEPTH[k] * 22,
        rotate: (k: number) => (k % 2 ? 1 : -1) * DEPTH[k] * 1.6,
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
      });
    });

    const start = () => {
      cut();
      draw();
      hero.classList.add("ready");
    };
    if (photo.complete && photo.naturalWidth) start();
    else photo.addEventListener("load", start, { once: true });
    document.fonts?.ready.then(draw);
    let resizeFrame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        cut();
        draw();
      });
    });
    resize.observe(stage);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("pointerdown", onTap);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      timers.forEach((timer) => window.clearTimeout(timer));
      resize.disconnect();
      media.revert();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("pointerdown", onTap);
    };
  }, []);

  return (
    <section ref={heroRef} id="home" className="ox-hero hx" aria-labelledby="home-title">
      <div
        ref={stageRef}
        className="hx-stage"
        role="img"
        aria-label="Portrait of Andrei Sanchez in a black suit, cut into glass shards. Each shard is a red-tinted photograph that turns into the same portrait drawn in this site's code when the cursor passes over it."
      >
        {Array.from({ length: SHARDS }, (_, k) => (
          <div key={k} className="hx-shard" style={{ "--k": k } as CSSProperties} aria-hidden="true">
            <div className="hx-cam">
              <ContentImage className="hx-portrait" image={prints.dark} sizes="(max-width: 899px) 96vw, 50vw" preload={k === 0} />
              <span className="hx-duo" />
            </div>
            <div className="hx-code" style={codeUrl ? { backgroundImage: `url(${codeUrl})` } : undefined} />
          </div>
        ))}
        <span className="hx-seam" aria-hidden="true" />
      </div>

      <p className="ox-world cam" aria-hidden="true">
        {"/* on camera */"}
      </p>
      <p className="ox-world code" aria-hidden="true">
        {"/* in code */"}
      </p>
      <p ref={hintRef} className="ox-hint">
        Move across the portrait to turn it into code.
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
            See the work
          </a>
          <a className="ox-btn" href="#beyond">
            Beyond the screen
          </a>
        </div>
      </div>
    </section>
  );
}
