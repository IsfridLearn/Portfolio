"use client";

import { Fragment, useEffect, useRef } from "react";
import { ContentImage } from "@/components/ui/ContentImage";
import { contact } from "@/data/contact";
import { prints } from "@/data/photos";

type Pulse = { x: number; t: number; dir: 1 | -1; a: number };

/**
 * The close, on black. The address sits on a live signal line: the line listens when the
 * pointer comes near, beats while the address is pointed at, and sends a red pulse when it
 * is copied. Then the other ways to reach me, numbered like the scenes on the first screen.
 */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const email = contact.email.trim();
  const resume = contact.resume.trim();
  const links = [
    ...contact.links.filter((link) => link.href.trim() !== "").map((link) => ({ label: link.label, href: link.href })),
    ...(resume ? [{ label: "Resume PDF", href: resume }] : []),
  ];

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const sig = root.querySelector<HTMLCanvasElement>("[data-sig]");
    const addr = root.querySelector<HTMLAnchorElement>("[data-addr]");
    const state = root.querySelector<HTMLElement>("[data-state]");
    const copy = root.querySelector<HTMLButtonElement>("[data-copy]");
    const print = root.querySelector<HTMLElement>("[data-print]");
    const ctx = sig?.getContext("2d");

    if (!sig || !ctx || !addr || !state || !copy) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0;
    let H = 0;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = sig.clientWidth;
      H = sig.clientHeight;
      sig.width = Math.round(W * dpr);
      sig.height = Math.round(H * dpr);
    };
    const resize = new ResizeObserver(size);
    resize.observe(sig);
    size();

    const now = () => performance.now() / 1000;
    const pulses: Pulse[] = [];
    const near = { x: -1e4, on: 0, target: 0 };
    // The portrait leans a few pixels away from the pointer (mouse only); its marks follow it.
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let overMail = false;
    let nextBeat = 0;
    let sentUntil = 0;
    let ambient = 0;
    let raf = 0;
    let resetLabel = 0;

    const say = (text: string, tone: "" | "live" | "sent") => {
      if (state.textContent !== text) state.textContent = text;
      state.dataset.tone = tone;
    };
    const xOf = (clientX: number) => clientX - sig.getBoundingClientRect().left;
    const burst = (x: number, a: number) => {
      const t = now();
      pulses.push({ x, t, dir: 1, a }, { x, t, dir: -1, a });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        lean.tx = (e.clientX / window.innerWidth) * 2 - 1;
        lean.ty = (e.clientY / window.innerHeight) * 2 - 1;
      }
      const r = sig.getBoundingClientRect();
      near.x = e.clientX - r.left;
      near.target = Math.abs(e.clientY - (r.top + r.height / 2)) < r.height * 1.2 ? 1 : 0;
    };
    const onLeave = () => {
      lean.tx = lean.ty = 0;
      near.target = 0;
      overMail = false;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      burst(xOf(e.clientX), 20);
    };
    const onMailEnter = () => {
      overMail = true;
      nextBeat = 0;
    };
    const onMailLeave = () => {
      overMail = false;
    };
    const onCopy = async () => {
      try {
        await navigator.clipboard.writeText(email);
        say("Copied to clipboard", "sent");
      } catch {
        // The clipboard can be blocked; select the address so it can be copied by hand.
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(addr);
        selection?.removeAllRanges();
        selection?.addRange(range);
        say("Selected: press Ctrl+C", "sent");
      }
      copy.textContent = "✓ Copied";
      const b = copy.getBoundingClientRect();
      burst(xOf(b.left + b.width / 2), 34);
      sentUntil = now() + 2.4;
      window.clearTimeout(resetLabel);
      resetLabel = window.setTimeout(() => {
        copy.textContent = "Copy email";
      }, 2400);
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    addr.addEventListener("pointerenter", onMailEnter);
    addr.addEventListener("pointerleave", onMailLeave);
    copy.addEventListener("click", onCopy);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const t = now();
      const still = motion.matches;
      near.on += (near.target - near.on) * 0.08;
      if (print && !still) {
        lean.x += (lean.tx - lean.x) * 0.06;
        lean.y += (lean.ty - lean.y) * 0.06;
        print.style.setProperty("--lx", lean.x.toFixed(4));
        print.style.setProperty("--ly", lean.y.toFixed(4));
      }
      if (!still && t > ambient) {
        pulses.push({ x: -40, t, dir: 1, a: 7 });
        ambient = t + 3.4;
      }
      if (!still && overMail && t > nextBeat) {
        pulses.push({ x: xOf(addr.getBoundingClientRect().left), t, dir: 1, a: 13 });
        nextBeat = t + 1.05;
      }
      if (t > sentUntil) {
        const listening = overMail || near.on > 0.5;
        say(listening ? "Listening" : "Line open", listening ? "live" : "");
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const mid = H / 2;
      const step = 3;
      const ys: number[] = [];
      const energy: number[] = [];
      for (let x = 0; x <= W + step; x += step) {
        let y = still ? 0 : Math.sin(x * 0.021 + t * 1.3) * 1.1 + Math.sin(x * 0.057 - t * 2.1) * 0.6;
        let e = 0;
        if (!still) {
          const g = Math.exp(-((x - near.x) ** 2) / (2 * 120 * 120)) * near.on;
          y += g * 15 * Math.sin(x * 0.08 - t * 7);
          e += g * 15;
        }
        for (const p of pulses) {
          const age = t - p.t;
          const d = x - (p.x + p.dir * age * 760);
          const k = Math.exp(-(d * d) / (2 * 28 * 28));
          const A = p.a * Math.exp(-age * 0.8);
          y += A * k * Math.sin(d * 0.2);
          e += A * k;
        }
        ys.push(mid + y);
        energy.push(e);
      }
      for (let i = pulses.length - 1; i >= 0; i--) if (t - pulses[i].t > 3.5) pulses.splice(i, 1);

      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(244,242,237,.5)";
      ctx.beginPath();
      ys.forEach((y, i) => (i ? ctx.lineTo(i * step, y) : ctx.moveTo(0, y)));
      ctx.stroke();
      ctx.strokeStyle = "#E50920";
      ctx.lineWidth = 1.8;
      for (let i = 1; i < ys.length; i++) {
        const e = Math.max(energy[i], energy[i - 1]);
        if (e < 0.5) continue;
        ctx.globalAlpha = Math.min(1, e / 7);
        ctx.beginPath();
        ctx.moveTo((i - 1) * step, ys[i - 1]);
        ctx.lineTo(i * step, ys[i]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    // Draw only while the section is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    seen.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resetLabel);
      seen.disconnect();
      resize.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      addr.removeEventListener("pointerenter", onMailEnter);
      addr.removeEventListener("pointerleave", onMailLeave);
      copy.removeEventListener("click", onCopy);
    };
  }, [email]);

  return (
    <section id="contact" ref={ref} className="ct" data-ground="black" aria-labelledby="contact-title">
      <div className="ct-top t-meta">
        <span>Contact</span>
      </div>

      {/* Word by word, each out of its own mask (base.css, .rise-words). */}
      <h2 id="contact-title" className="ct-title rise-words" data-rise>
        {["Write", "to", "me."].map((word, i) => (
          <Fragment key={word}>
            {i > 0 && " "}
            <span>
              <span>{word}</span>
            </span>
          </Fragment>
        ))}
      </h2>
      <p className="ct-lead" data-fade>
        {contact.lead}
      </p>

      {email && (
        <div className="ct-line">
          <a className="ct-addr" href={`mailto:${email}`} data-addr>
            {email}
          </a>
          <div className="ct-wire">
            <canvas data-sig aria-hidden="true" />
          </div>
          <div className="ct-act">
            <button type="button" className="ct-btn ct-btn-red" data-copy>
              Copy email
            </button>
            <a className="ct-btn" href={`mailto:${email}`}>
              Open mail app <span aria-hidden="true">↗</span>
            </a>
            <span className="ct-state t-meta" data-state aria-live="polite">
              Line open
            </span>
          </div>
        </div>
      )}

      {/* The white-suit print, beside the title on wide screens, after the address on phones. */}
      <figure className="ct-print" data-print aria-hidden="true">
        <div className="ct-print-frame" data-wipe>
          <ContentImage image={prints.light} sizes="(max-width: 900px) 78vw, 24vw" />
        </div>
        <i />
        <i />
      </figure>

      {links.length > 0 && (
        <nav className="ct-idx" aria-label="Elsewhere">
          {links.map((link, i) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
              <b>{String(i + 1).padStart(2, "0")}</b>
              <small>
                {link.label} <span aria-hidden="true">↗</span>
              </small>
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}
