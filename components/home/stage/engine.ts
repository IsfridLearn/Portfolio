import {
  TAU, add, beam, clamp, clockTime, cross, dot, ease, easeOut, identity, length, lookAt, mul, normalize, perspective, point,
  RX, RY, RZ, S, scale, sub, T, transform, type M4, type V3,
} from "./math";

/*
 * The first screen: the portrait, then three machines you can play with, drawn in WebGL
 * with no libraries. Solid, lit parts with their edges on top, light pools on the floor.
 *
 *   00 Portrait  the black-suit print, untouched
 *   01 Arm       stack three blocks on the red pad
 *   02 Camera    five sharp frames of a moving orb, with a live viewfinder
 *   03 Drone     fly through eight gates against the clock
 *
 * The wheel changes scene while the page is at the top; after the drone it lets go and
 * the page scrolls on. Touch screens scroll the page normally and play by tapping.
 * The React component owns the markup; this file finds its parts by data attributes.
 */

type Label = [V3, string, boolean?];
type Ray = { o: V3; d: V3 };
type Geo = { b: WebGLBuffer; n: number };
type Prog = { prog: WebGLProgram } & Record<string, WebGLUniformLocation | number | WebGLProgram | null>;
type Block = { x: number; y: number; z: number; s: number; vy: number; rot: number; held: boolean; tx: number; tz: number };

const SCENE_COUNT = 4;
const WIPE_MS = 900;

export function mountStage(root: HTMLElement, portraitSrc: string): () => void {
  const q = <E extends Element = HTMLElement>(sel: string) => root.querySelector<E>(sel);
  const cv = q<HTMLCanvasElement>("[data-gl]");
  if (!cv) return () => {};
  const flashEl = q("[data-flash]"), outEl = q("[data-out]"), hintEl = q("[data-hint]"), xyEl = q("[data-xy]");
  const taskEl = q("[data-task]"), tkT = q("[data-task-title]"), tkS = q("[data-task-status]"), resetBtn = q("[data-task-reset]");
  const vfEl = q("[data-vf]"), vfSt = q("[data-vf-status]"), stripEl = q("[data-strip]");
  const prevBtn = q("[data-prev]"), nextBtn = q("[data-next]");
  const idxBtns = [...root.querySelectorAll<HTMLButtonElement>("[data-scene-index]")];
  const labelEls = [...root.querySelectorAll<HTMLElement>("[data-label]")];

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const names = ["Portrait", "Arm", "Camera rig", "Drone"];
  const hints = coarse
    ? ["Use the numbers to meet the machines.", "Tap a block, then tap the red pad.", "Tap the orb to aim and shoot.", "Tap where the drone should fly."]
    : ["Scroll to start.", "Press on a block, drag it to the red pad, let go.", "Steer with the mouse. Click when the orb is in the crosshair.", "Fly into the red gate. Click to flip. Scroll on for the work."];

  const cleanups: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window | null, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
    if (!el) return;
    el.addEventListener(type, fn as EventListener, opts);
    cleanups.push(() => el.removeEventListener(type, fn as EventListener, opts));
  };

  /* ---------------- scene changes ---------------- */
  let cur = 0, from = 0, tp = 1, tStart = 0, now = 0;
  const label = (k: number) => {
    idxBtns.forEach((b, i) => {
      b.classList.toggle("on", i === k);
      b.setAttribute("aria-current", i === k ? "true" : "false");
    });
    if (outEl) outEl.textContent = `${String(k).padStart(2, "0")} ${names[k]}`;
    if (hintEl) hintEl.textContent = hints[k];
    root.dataset.scene = String(k);
    // The readouts roll in with the new scene; the side panels arrive once it has settled.
    if (!reduce) {
      const roll = [{ transform: "translateY(70%)", opacity: 0 }, { transform: "none", opacity: 1 }];
      outEl?.animate(roll, { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" });
      hintEl?.animate(roll, { duration: 520, delay: 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      root.querySelector(".stage-side")?.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: WIPE_MS * 0.55, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
    }
  };
  const go = (k: number) => {
    k = clamp(k, 0, SCENE_COUNT - 1);
    if (k === cur) return;
    release();
    from = cur;
    cur = k;
    tp = reduce ? 1 : 0;
    tStart = performance.now();
    label(k);
  };
  idxBtns.forEach((b, i) => on(b, "click", () => go(i)));
  on(prevBtn, "click", () => go(cur - 1));
  on(nextBtn, "click", () => go(cur + 1));
  on(root, "keydown", (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });

  // The wheel belongs to the stage only while the page sits at the top and there is a
  // scene left to go to; then the smooth scroll is told to keep out. Momentum that runs
  // on after a change, or arrives from scrolling back up, is swallowed, not acted on.
  let acc = 0, lastWheel = 0, lockUntil = 0, lastFree = 0;
  on(root, "wheel", (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY) return;
    // Without a drawing context the machines are hidden, so the wheel just scrolls the page.
    const live = !root.classList.contains("no-gl") && !root.classList.contains("gl-lost");
    const n = performance.now(), dir = Math.sign(e.deltaY), atTop = live && window.scrollY <= 2;
    const locked = atTop && n < lockUntil;
    const engaged = atTop && n - lastFree > 380 && (dir > 0 ? cur < SCENE_COUNT - 1 : cur > 0);
    if (!locked && !engaged) {
      root.removeAttribute("data-lenis-prevent-wheel");
      lastFree = n;
      acc = 0;
      return;
    }
    root.setAttribute("data-lenis-prevent-wheel", "");
    e.preventDefault();
    if (locked) return;
    if (n - lastWheel > 260) acc = 0;
    lastWheel = n;
    acc += e.deltaY;
    if (Math.abs(acc) > 70) {
      go(cur + (acc > 0 ? 1 : -1));
      acc = 0;
      lockUntil = n + 850;
    }
  }, { passive: false });

  /* ---------------- pointer ---------------- */
  const mouse = { tx: 0.66, ty: 0.5, on: 0 };
  let pressing = false, mousePress = false;
  const setPointer = (e: PointerEvent) => {
    const b = root.getBoundingClientRect();
    mouse.tx = (e.clientX - b.left) / b.width;
    mouse.ty = 1 - (e.clientY - b.top) / b.height;
    mouse.on = 1;
  };
  const press: (() => void)[] = [];
  const tap: (() => void)[] = [];
  const releaseFns: (() => void)[] = [];
  const resets: (() => void)[] = [];
  function release() {
    if (!pressing) return;
    pressing = false;
    root.classList.remove("grabbing");
    if (mousePress) releaseFns[cur]?.();
  }
  on(root, "pointermove", (e: PointerEvent) => { if (e.pointerType === "mouse") setPointer(e); });
  on(root, "pointerleave", (e: PointerEvent) => { if (e.pointerType === "mouse" && !pressing) mouse.on = 0; });
  on(root, "pointerdown", (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a") || e.button > 0) return;
    setPointer(e);
    pressing = true;
    mousePress = e.pointerType === "mouse";
    if (mousePress) {
      try { root.setPointerCapture(e.pointerId); } catch { /* not every pointer can be captured */ }
      if (cur === 1) root.classList.add("grabbing");
      press[cur]?.();
    } else tap[cur]?.();
  });
  on(root, "pointerup", release);
  on(root, "pointercancel", release);
  on(resetBtn, "click", () => resets[cur]?.());

  const gl = cv.getContext("webgl", { antialias: true, premultipliedAlpha: false });
  label(0);
  // No WebGL, or a context the GPU has dropped: the printed portrait stays and the machines wait.
  if (!gl || gl.isContextLost()) {
    root.classList.add("no-gl");
    return () => cleanups.forEach((fn) => fn());
  }

  /* ---------------- programs ---------------- */
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = (vs: string, fs: string, attrs: string[], unis: string[]): Prog => {
    const p = gl.createProgram()!;
    gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    const u: Prog = { prog: p };
    for (const a of attrs) u[a] = gl.getAttribLocation(p, a);
    for (const n of unis) u[n] = gl.getUniformLocation(p, n);
    return u;
  };
  const U = (u: Prog, k: string) => u[k] as WebGLUniformLocation;
  const A = (u: Prog, k: string) => u[k] as number;

  // 00: the portrait, as it is, standing on the bottom edge.
  const qp = program(
    "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}",
    `precision highp float; varying vec2 v; uniform vec2 R, AS; uniform sampler2D A;
void main(){ float ca = R.x/R.y, ia = AS.x/AS.y; float cx = ca > 1. ? .68 : .5, hg = ca > 1. ? .97 : .62;
  vec2 q = vec2((v.x - cx)*ca/(ia*hg) + .5, v.y/hg); vec4 a = vec4(0.);
  if (q.x >= 0. && q.x <= 1. && q.y >= 0. && q.y <= 1.) a = texture2D(A, q);
  gl_FragColor = vec4(mix(vec3(.039), a.rgb, a.a), 1.); }`,
    ["p"], ["R", "AS", "A"],
  );
  const lp = program(
    `attribute vec3 p; uniform mat4 PV, MD; uniform vec2 O; varying float vz;
void main(){ vec4 g = PV*MD*vec4(p, 1.); vz = g.w; g.xy += O*g.w; gl_Position = g; }`,
    `precision mediump float; uniform vec4 C; uniform vec2 F; varying float vz;
void main(){ gl_FragColor = vec4(C.rgb, C.a*(1. - smoothstep(F.x, F.y, vz)*.9)); }`,
    ["p"], ["PV", "MD", "O", "C", "F"],
  );
  const sp = program(
    `attribute vec3 p, n; uniform mat4 PV, MD; uniform vec2 O; varying vec3 vn; varying float vz;
void main(){ vec4 g = PV*MD*vec4(p, 1.); vz = g.w; vn = (MD*vec4(n, 0.)).xyz; g.xy += O*g.w; gl_Position = g; }`,
    `precision mediump float; uniform vec4 C; uniform vec2 F; varying vec3 vn; varying float vz;
void main(){ vec3 n = normalize(vn);
  float key = max(dot(n, normalize(vec3(-.45, .85, .6))), 0.), back = max(dot(n, normalize(vec3(.75, .15, -.65))), 0.);
  vec3 c = C.rgb*(.3 + .85*key) + vec3(.9, .04, .12)*pow(back, 2.)*.22 + vec3(.04)*max(n.y, 0.);
  gl_FragColor = vec4(mix(c, vec3(.039), smoothstep(F.x, F.y, vz)*.85), C.a); }`,
    ["p", "n"], ["PV", "MD", "O", "C", "F"],
  );
  const pp = program(
    `attribute vec2 p; uniform mat4 PV, MD; uniform vec2 O; varying vec2 u;
void main(){ u = p; vec4 g = PV*MD*vec4(p.x, 0., p.y, 1.); g.xy += O*g.w; gl_Position = g; }`,
    `precision mediump float; uniform vec4 C; varying vec2 u;
void main(){ float a = 1. - smoothstep(0., 1., length(u)); gl_FragColor = vec4(C.rgb, C.a*a*a); }`,
    ["p"], ["PV", "MD", "O", "C"],
  );

  /* ---------------- geometry ---------------- */
  const buf = (arr: number[]) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    return b;
  };
  const LG = (pts: number[]): Geo => ({ b: buf(pts), n: pts.length / 3 });
  const SG = (pn: number[]): Geo => ({ b: buf(pn), n: pn.length / 6 });
  const C8 = [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]];
  const BOX = LG([[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].flatMap(([a, b]) => [...C8[a], ...C8[b]]));
  const SBOX = SG((() => {
    const o: number[] = [];
    for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const u = n[0] ? [0, 1, 0] : [1, 0, 0], v = cross(n, u);
      const c = (a: number, b: number) => n.map((x, i) => x * 0.5 + u[i] * a * 0.5 + v[i] * b * 0.5);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(...c(a, b), ...n);
    }
    return o;
  })());
  const SCYL = SG((() => {
    const o: number[] = [], N = 32;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, b = ((i + 1) / N) * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      o.push(ca, 0, sa, ca, 0, sa, cb, 0, sb, cb, 0, sb, cb, 1, sb, cb, 0, sb, ca, 0, sa, ca, 0, sa, cb, 1, sb, cb, 0, sb, ca, 1, sa, ca, 0, sa);
      o.push(0, 1, 0, 0, 1, 0, ca, 1, sa, 0, 1, 0, cb, 1, sb, 0, 1, 0, 0, 0, 0, 0, -1, 0, cb, 0, sb, 0, -1, 0, ca, 0, sa, 0, -1, 0);
    }
    return o;
  })());
  const SSPH = SG((() => {
    const o: number[] = [], A2 = 20, B = 12;
    const P = (i: number, j: number) => {
      const th = (j / B) * Math.PI, ph = (i / A2) * TAU;
      return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    };
    for (let i = 0; i < A2; i++) for (let j = 0; j < B; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      for (const v of [a, b, c, a, c, d]) o.push(...v, ...v);
    }
    return o;
  })());
  const TRUSS = LG((() => {
    const o: number[] = [], n = 8;
    for (const z of [-0.5, 0.5]) for (let i = 0; i < n; i++) {
      const y0 = -0.5 + i / n, y1 = -0.5 + (i + 1) / n, xa = i % 2 ? 0.5 : -0.5;
      o.push(xa, y0, z, -xa, y1, z);
    }
    return o;
  })());
  const ring = (n: number) => {
    const o: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 1) / n) * TAU;
      o.push(Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b));
    }
    return o;
  };
  const CYL = LG((() => { const r = ring(32); return [...r, ...r.map((v, i) => (i % 3 === 1 ? 1 : v))]; })());
  const RING = LG(ring(48));
  const DIAL = LG((() => {
    const o: number[] = [], n = 36;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, r = i % 9 === 0 ? 0.62 : 0.84;
      o.push(Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b), Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(a), 0, Math.sin(a));
    }
    return o;
  })());
  const GRID = LG((() => {
    const o: number[] = [];
    for (let i = -12; i <= 12; i++) o.push(i * 0.5, 0, -6, i * 0.5, 0, 6, -6, 0, i * 0.5, 6, 0, i * 0.5);
    return o;
  })());
  const CROSS = LG([-0.14, 0, 0, 0.14, 0, 0, 0, -0.14, 0, 0, 0.14, 0, 0, 0, -0.14, 0, 0, 0.14]);
  const QUAD = buf([-1, -1, 1, -1, -1, 1, 1, 1]);
  const dyn = gl.createBuffer()!;

  const W = [0.93, 0.92, 0.9, 0.92], MID = [0.93, 0.92, 0.9, 0.45], DIM = [0.93, 0.92, 0.9, 0.13];
  const R = [0.898, 0.035, 0.125, 1], RD = [0.898, 0.035, 0.125, 0.5];
  const FILL = [0.14, 0.14, 0.148, 1], FILL2 = [0.2, 0.2, 0.21, 1], RFILL = [0.5, 0.03, 0.07, 1], RLIT = [1, 0.1, 0.16, 1];

  /* ---------------- drawing ---------------- */
  let PV = identity(), OXY = [0, 0], FOG = [6, 16];
  let CAM = { eye: [0, 0, 1] as V3, at: [0, 0, 0] as V3, fov: 0.6 };
  // During a scene change the camera pushes into the old scene and settles back into the
  // new one: a share of the way from the eye to the target (set in frame()).
  let DOLLY = 0;
  const common = (u: Prog) => {
    gl.useProgram(u.prog);
    gl.uniformMatrix4fv(U(u, "PV"), false, PV);
    gl.uniform2f(U(u, "O"), OXY[0], OXY[1]);
    if (u.F) gl.uniform2f(U(u, "F"), FOG[0], FOG[1]);
  };
  const line = (g: Geo, M: M4, c: number[], mode: number = gl.LINES) => {
    common(lp);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(A(lp, "p"));
    gl.vertexAttribPointer(A(lp, "p"), 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(U(lp, "MD"), false, M);
    gl.uniform4f(U(lp, "C"), c[0], c[1], c[2], c[3]);
    gl.drawArrays(mode, 0, g.n);
    gl.disableVertexAttribArray(A(lp, "p"));
  };
  const solid = (g: Geo, M: M4, c: number[]) => {
    common(sp);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(A(sp, "p"));
    gl.enableVertexAttribArray(A(sp, "n"));
    gl.vertexAttribPointer(A(sp, "p"), 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(A(sp, "n"), 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(U(sp, "MD"), false, M);
    gl.uniform4f(U(sp, "C"), c[0], c[1], c[2], c[3]);
    gl.drawArrays(gl.TRIANGLES, 0, g.n);
    gl.disableVertexAttribArray(A(sp, "p"));
    gl.disableVertexAttribArray(A(sp, "n"));
  };
  const pool = (M: M4, c: number[]) => {
    common(pp);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, QUAD);
    gl.enableVertexAttribArray(A(pp, "p"));
    gl.vertexAttribPointer(A(pp, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(U(pp, "MD"), false, M);
    gl.uniform4f(U(pp, "C"), c[0], c[1], c[2], c[3]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(A(pp, "p"));
    gl.depthMask(true);
  };
  const floorPool = (x: number, z: number, r: number, c: number[]) => pool(mul(T(x, 0.002, z), S(r, 1, r)), c);
  const path = (pts: number[], c: number[], mode: number = gl.LINE_STRIP) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, dyn);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW);
    line({ b: dyn, n: pts.length / 3 }, identity(), c, mode);
  };
  const dashes = (a: V3, b: V3, n: number, c: number[]) => {
    const o: number[] = [];
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 0.5) / n;
      o.push(...a.map((v, k) => v + (b[k] - v) * t0), ...a.map((v, k) => v + (b[k] - v) * t1));
    }
    path(o, c, gl.LINES);
  };
  const box = (M: M4, fill = FILL, ec = W) => { solid(SBOX, M, fill); line(BOX, M, ec); };
  const cyl = (M: M4, fill = FILL, ec = W) => { solid(SCYL, M, fill); line(CYL, M, ec); };
  const begin = () => {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.2, 2);
  };
  const wide = () => cv.width > cv.height;
  const camera = (eye0: V3, at: V3, fov: number, ox: number, oy: number) => {
    const eye = DOLLY ? (eye0.map((v, i) => v + (at[i] - v) * DOLLY) as V3) : eye0;
    CAM = { eye, at, fov };
    OXY = wide() ? [ox, oy] : [0, -0.1 + oy];
    const d = length(sub(eye, at));
    FOG = [d + 0.5, d + 9];
    PV = mul(perspective(fov, cv.width / cv.height, 0.1, 60), lookAt(eye, at));
  };
  // The pointer as a ray into the scene, so every machine works at the cursor itself.
  const ray = (mx: number, my: number): Ray => {
    const { eye, at, fov } = CAM, asp = cv.width / cv.height, tn = Math.tan(fov / 2);
    const x = mx * 2 - 1 - OXY[0], y = my * 2 - 1 - OXY[1];
    const f = normalize(sub(at, eye)), r = normalize(cross(f, [0, 1, 0])), u = cross(r, f);
    return { o: eye, d: normalize(f.map((v, i) => v + x * tn * asp * r[i] + y * tn * u[i])) };
  };
  const hitZ = (r: Ray, c: number): V3 => { const k = (c - r.o[2]) / r.d[2]; return r.o.map((v, i) => v + r.d[i] * k); };
  const hitFloor = (r: Ray): V3 => { const dy = Math.min(r.d[1], -0.035), k = -r.o[1] / dy; return [r.o[0] + r.d[0] * k, 0, r.o[2] + r.d[2] * k]; };
  const toScreen = (p: V3) => {
    const c = transform(PV, [p[0], p[1], p[2], 1]);
    const x = c[0] / c[3] + OXY[0], y = c[1] / c[3] + OXY[1];
    return { x: (x * 0.5 + 0.5) * 100, y: (0.5 - y * 0.5) * 100 };
  };
  const deg = (a: number) => `${((a * 180) / Math.PI).toFixed(1)}°`;
  const floor = (r = 3.4) => { floorPool(0, 0, r, [1, 1, 1, 0.07]); line(GRID, identity(), DIM); };
  let taskKey = "";
  const setTask = (title: string, status: string, done: boolean) => {
    const key = title + status + done;
    if (key === taskKey) return;
    taskKey = key;
    if (tkT) tkT.textContent = title;
    if (tkS) tkS.innerHTML = status;
    taskEl?.classList.toggle("done", done);
  };

  /* ---------------- 00 portrait texture ---------------- */
  const tex = gl.createTexture();
  let AS = [896, 1187];
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 10, 0]));
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    AS = [img.naturalWidth, img.naturalHeight];
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    root.classList.add("gl-ready");
  };
  img.src = portraitSrc;
  const drawPortrait = () => {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(qp.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, QUAD);
    gl.enableVertexAttribArray(A(qp, "p"));
    gl.vertexAttribPointer(A(qp, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U(qp, "R"), cv.width, cv.height);
    gl.uniform2f(U(qp, "AS"), AS[0], AS[1]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(U(qp, "A"), 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(A(qp, "p"));
  };

  /* ======== 01 the arm: stack three blocks on the pad ======== */
  const L1 = 1.45, L2 = 1.25, SH = 0.72;
  const arm = {
    y: 0.5, a: 0.3, b: 1.3, w: 1.5, gap: 0.18, tip: [1, 1, 1] as V3, aim: [1, 0, 1] as V3,
    phase: "hover" as "hover" | "down", held: null as Block | null, off: 0, trail: [] as number[],
    pick: null as Block | null, lockB: null as Block | null, tapPending: false, dropPending: false,
  };
  const PAD = { x: 0.1, z: 1.55, s: 0.46 };
  const START: [number, number, number][] = [[1.5, 0.45, 0.36], [-1.25, 0.9, 0.31], [1.0, 1.65, 0.27]];
  let blocks: Block[] = [];
  let game1 = { t0: 0, done: 0 };
  resets[1] = () => {
    blocks = START.map(([x, z, s], i) => ({ x, y: s / 2, z, s, vy: 0, rot: i * 0.5 + 0.2, held: false, tx: x, tz: z }));
    Object.assign(arm, { held: null, phase: "hover", lockB: null, dropPending: false });
    game1 = { t0: 0, done: 0 };
    taskKey = "";
  };
  resets[1]();
  // The highest top under a footprint. Only blocks lower than `below` count, so two blocks in
  // a stack never both claim to rest on each other (which threw them both into the sky).
  const supportY = (x: number, z: number, s: number, skip: Block | null, below = Infinity) => {
    let top = 0;
    for (const c of blocks) {
      if (c === skip || c.held || c.y >= below) continue;
      if (Math.hypot(c.x - x, c.z - z) < (c.s + s) * 0.42) top = Math.max(top, c.y + c.s / 2);
    }
    return top;
  };
  const drop = () => {
    arm.lockB = null;
    arm.dropPending = false;
    const h = arm.held;
    if (h) {
      h.held = false;
      h.vy = 0;
      h.tx = h.x;
      h.tz = h.z;
      // Settle square: onto the top of a stack it overlaps, else onto the pad when it is over it.
      let best: Block | null = null;
      for (const c of blocks) {
        if (c === h || c.y >= h.y) continue;
        if (Math.hypot(c.x - h.x, c.z - h.z) < (c.s + h.s) * 0.5 && (!best || c.y > best.y)) best = c;
      }
      if (best) { h.tx = best.x; h.tz = best.z; }
      else if (Math.hypot(h.x - PAD.x, h.z - PAD.z) < PAD.s * 0.9) { h.tx = PAD.x; h.tz = PAD.z; }
      arm.held = null;
    }
    arm.phase = "hover";
  };
  press[1] = () => { arm.phase = "down"; arm.lockB = arm.pick; };
  releaseFns[1] = drop;
  tap[1] = () => { arm.tapPending = true; };
  const drawArm = (t: number, dt: number): Label[] => {
    camera([1.6, 3.9, wide() ? 6.9 : 11.6], [0.2, 0.7, 0.5], 0.6, 0.3, 0.02);
    const pr = mouse.on ? ray(mouse.tx, mouse.ty) : null;
    let aim: V3 = pr ? hitFloor(pr) : [0.9 + Math.sin(t * 0.5) * 0.7, 0, 0.95 + Math.cos(t * 0.37) * 0.45];
    // The block nearest the pointer's ray is the one you are pointing at; the arm snaps to it.
    let pick: Block | null = null;
    if (!arm.held) {
      if (arm.phase === "down") pick = arm.lockB;
      else if (pr) {
        let best = 1e9;
        for (const c of blocks) {
          if (c.held) continue;
          const v = sub([c.x, c.y, c.z], pr.o), along = dot(v, pr.d), dd = length(sub(v, scale(pr.d, along)));
          if (dd < c.s * 1.1 && dd < best) { best = dd; pick = c; }
        }
      }
      if (pick) aim = [pick.x, 0, pick.z];
    }
    arm.pick = pick;
    if (arm.tapPending) {
      arm.tapPending = false;
      if (arm.held) arm.dropPending = true;
      else if (pick) { arm.phase = "down"; arm.lockB = pick; }
    }
    const rho = Math.hypot(aim[0], aim[2]), rc = clamp(rho, 0.85, 2.25);
    aim = [(aim[0] * rc) / (rho || 1), 0, (aim[2] * rc) / (rho || 1)];
    const ka = reduce ? 1 : 1 - Math.pow(0.00005, dt);
    arm.aim = arm.aim.map((v, i) => v + (aim[i] - v) * ka);
    const [fx, , fz] = arm.aim;
    const under = arm.held ? null : pick;
    let ty = 1.1;
    if (arm.held) ty = Math.max(1.0, supportY(fx, fz, arm.held.s, arm.held) + arm.held.s + 0.35);
    else if (arm.phase === "down") ty = under ? under.y - under.s * 0.15 : 0.06;
    // Inverse kinematics for the wrist; the gripper always hangs straight down.
    const wy = ty + 0.5, dx = Math.hypot(fx, fz), dyy = wy - SH, D = clamp(Math.hypot(dx, dyy), 0.4, L1 + L2 - 0.02);
    const al = Math.atan2(dx, dyy), be = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const Cc = Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    const goal = { y: Math.atan2(fz, -fx), a: al - be, b: Math.PI - Cc, w: 0 };
    goal.w = Math.PI - (goal.a + goal.b);
    const k = reduce ? 1 : 1 - Math.pow(0.0006, dt);
    for (const key of ["y", "a", "b", "w"] as const) {
      let d = goal[key] - arm[key];
      if (key === "y") d = Math.atan2(Math.sin(d), Math.cos(d));
      arm[key] += d * k;
    }
    const gapGoal = arm.held ? arm.held.s / 2 + 0.012 : arm.phase === "down" ? (under ? under.s / 2 + 0.09 : 0.02) : 0.2;
    arm.gap += (gapGoal - arm.gap) * (reduce ? 1 : 1 - Math.pow(0.0005, dt));
    const MY = RY(arm.y), MS = mul(MY, T(0, SH, 0), RZ(arm.a)), ME = mul(MS, T(0, L1, 0), RZ(arm.b)), MW = mul(ME, T(0, L2, 0), RZ(arm.w));
    arm.tip = point(MW, [0, 0.5, 0]);
    // Grip when the open fingers reach down around a block.
    if (arm.phase === "down" && !arm.held && under && arm.tip[1] < under.y + under.s * 0.05 && Math.hypot(arm.tip[0] - under.x, arm.tip[2] - under.z) < under.s * 0.5) {
      arm.held = under;
      under.held = true;
      arm.off = under.y - arm.tip[1];
      if (!game1.t0) game1.t0 = t;
    }
    if (arm.held) {
      const h = arm.held;
      h.x = arm.tip[0];
      h.z = arm.tip[2];
      h.y = arm.tip[1] + arm.off;
      let d = arm.y - h.rot;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      h.rot += d * (1 - Math.pow(0.001, dt));
      if (arm.dropPending && Math.hypot(arm.tip[0] - aim[0], arm.tip[2] - aim[2]) < 0.1) drop();
    }
    for (const c of [...blocks].sort((a, b) => a.y - b.y)) {
      if (c.held) continue;
      // Lost somewhere it cannot be reached: back to where it started.
      if (c.y > 6 || Math.hypot(c.x, c.z) > 3.2) {
        const [sx, sz] = START[blocks.indexOf(c)];
        Object.assign(c, { x: sx, z: sz, tx: sx, tz: sz, y: c.s / 2 + 1.2, vy: 0 });
      }
      const ks = reduce ? 1 : 1 - Math.pow(0.0005, dt);
      c.x += (c.tx - c.x) * ks;
      c.z += (c.tz - c.z) * ks;
      const base = supportY(c.x, c.z, c.s, c, c.y - 1e-3) + c.s / 2;
      if (c.y > base + 1e-4 || c.vy > 0) {
        c.vy -= 14 * dt;
        c.y += c.vy * dt;
        if (c.y <= base) { c.y = base; c.vy = c.vy < -2.2 ? -c.vy * 0.22 : 0; }
      } else { c.y = base; c.vy = 0; }
    }
    const onPad = blocks.filter((c) => !c.held && c.vy === 0 && Math.hypot(c.x - PAD.x, c.z - PAD.z) < PAD.s * 0.75).length;
    if (onPad === 3 && !game1.done && game1.t0) game1.done = t;

    floor();
    floorPool(PAD.x, PAD.z, 0.8, [0.9, 0.05, 0.13, onPad === 3 ? 0.5 : 0.22]);
    const h = PAD.s / 2;
    path([PAD.x - h, 0.004, PAD.z - h, PAD.x + h, 0.004, PAD.z - h, PAD.x + h, 0.004, PAD.z + h, PAD.x - h, 0.004, PAD.z + h, PAD.x - h, 0.004, PAD.z - h], R);
    floorPool(0, 0, 1.05, [0, 0, 0, 0.75]);
    for (const c of blocks) floorPool(c.x, c.z, c.s * (1.25 + c.y * 0.4), [0, 0, 0, clamp(0.8 - c.y * 0.25, 0.2, 0.8)]);
    line(RING, mul(T(fx, 0.004, fz), S(0.2, 1, 0.2)), arm.held ? R : MID);
    line(CROSS, T(fx, 0.004, fz), MID);
    dashes(arm.tip, [arm.tip[0], 0, arm.tip[2]], 10, DIM);
    // Base and turntable.
    cyl(S(0.66, 0.24, 0.66));
    cyl(mul(T(0, 0.24, 0), S(0.54, 0.05, 0.54)), FILL2, MID);
    line(DIAL, mul(MY, T(0, 0.3, 0), S(0.6, 1, 0.6)), R);
    box(mul(MY, T(0, 0.5, 0), S(0.6, 0.42, 0.6)));
    line(BOX, mul(MY, T(0, 0.5, 0), S(0.42, 0.3, 0.42)), DIM);
    // Shoulder, upper link, elbow, forearm, wrist, gripper.
    const joint = (M: M4, r: number, w: number, ang: number) => {
      cyl(mul(M, RX(Math.PI / 2), T(0, -w / 2, 0), S(r, w, r)), RFILL, R);
      line(DIAL, mul(M, T(0, 0, w / 2 + 0.005), RX(Math.PI / 2), RY(ang), S(r * 1.05, 1, r * 1.05)), W);
    };
    joint(MS, 0.2, 0.5, arm.a * 3);
    box(mul(MS, T(0, L1 / 2, 0), S(0.24, L1 - 0.2, 0.24)));
    line(TRUSS, mul(MS, T(0, L1 / 2, 0), S(0.24, L1 - 0.2, 0.24)), MID);
    joint(ME, 0.16, 0.4, arm.b * 3);
    box(mul(ME, T(0, L2 / 2, 0), S(0.18, L2 - 0.16, 0.18)));
    line(TRUSS, mul(ME, T(0, L2 / 2, 0), S(0.18, L2 - 0.16, 0.18)), MID);
    cyl(mul(MW, T(0, -0.07, 0), S(0.12, 0.16, 0.12)), RFILL, R);
    box(mul(MW, T(0, 0.15, 0), S(0.12, 0.1, 0.12)), FILL2);
    box(mul(MW, T(0, 0.22, 0), S(0.42, 0.07, 0.15)));
    for (const s of [-1, 1]) {
      box(mul(MW, T(s * arm.gap, 0.37, 0), S(0.045, 0.28, 0.12)));
      box(mul(MW, T(s * (arm.gap - 0.03), 0.47, 0), S(0.018, 0.07, 0.1)), RLIT, R);
    }
    // The cable down the back of the arm.
    const clips = [point(MY, [0, 0.55, -0.32]), point(MS, [0, 0.15, -0.15]), point(MS, [0, L1 * 0.6, -0.15]), point(ME, [0, 0.12, -0.12]), point(ME, [0, L2 * 0.7, -0.12]), point(MW, [0, 0.12, -0.08])];
    const cable: number[] = [];
    for (let i = 0; i < clips.length - 1; i++) {
      const a = clips[i], b = clips[i + 1];
      for (let s = 0; s <= 8; s++) {
        const u = s / 8, sag = Math.sin(u * Math.PI) * 0.07;
        cable.push(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag, a[2] + (b[2] - a[2]) * u);
      }
    }
    path(cable, RD);
    for (const c of blocks) {
      const M = mul(T(c.x, c.y, c.z), RY(c.rot), S(c.s, c.s, c.s)), hot = c === arm.held || c === under;
      box(M, c === arm.held ? [0.32, 0.05, 0.08, 1] : FILL2, hot ? R : W);
      line(BOX, mul(M, S(0.62, 1.002, 0.62)), hot ? RD : DIM);
    }
    if (!reduce) {
      arm.trail.push(...arm.tip);
      if (arm.trail.length > 3 * 40) arm.trail.splice(0, 3);
      path(arm.trail, [0.898, 0.035, 0.125, 0.35]);
    }
    const el = game1.done ? game1.done - game1.t0 : game1.t0 ? t - game1.t0 : 0;
    setTask(game1.done ? `Stacked in ${clockTime(el)}.` : "Stack all three blocks on the red pad.", `On pad <b>${onPad}/3</b> · Time <b>${clockTime(el)}</b>`, Boolean(game1.done));
    return [
      [point(MY, [0, 0.5, 0.34]), `J1 ${deg(arm.y)}`], [point(MS, [0, 0, 0]), `J2 ${deg(arm.a)}`], [point(ME, [0, 0, 0]), `J3 ${deg(arm.b)}`], [point(MW, [0, 0, 0]), `J4 ${deg(arm.w)}`],
      [[PAD.x + PAD.s / 2, 0, PAD.z], `PAD ${onPad}/3`, onPad === 3],
      [arm.tip, arm.held ? "GRIP held" : under ? "GRIP ready" : "GRIP open", Boolean(arm.held || under)],
    ];
  };

  /* ======== 02 the camera rig: five sharp frames of a moving orb ======== */
  const rig = { pan: 0, tilt: 0, focus: 3, shot: 0, want: false, sharp: 0, shots: 0, t0: 0, done: 0, lock: false, glass: [0, 2, 0.6] as V3, fwd: [0, 0, 1] as V3, n: 0, pendingShot: 0 };
  const orbAt = (t: number): V3 => [Math.sin(t * 0.43) * 1.5 + 0.1, 1.45 + Math.sin(t * 0.71 + 1) * 0.6, 2.0 + Math.sin(t * 0.31) * 0.45];
  resets[2] = () => {
    Object.assign(rig, { sharp: 0, shots: 0, t0: 0, done: 0, n: 0, pendingShot: 0 });
    stripEl?.replaceChildren();
    taskKey = "";
  };
  const shoot = () => {
    if (rig.done) { resets[2](); return; }
    rig.shot = 1;
    rig.want = true;
    rig.shots++;
    if (!rig.t0) rig.t0 = now;
    if (rig.lock) {
      rig.sharp++;
      if (rig.sharp >= 5) rig.done = now;
    }
  };
  press[2] = shoot;
  tap[2] = () => { if (rig.done) resets[2](); else rig.pendingShot = now + 0.45; };
  const drawOrb = (t: number, o: V3) => {
    solid(SSPH, mul(T(o[0], o[1], o[2]), S(0.13, 0.13, 0.13)), RLIT);
    for (const [a, b] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2]]) line(RING, mul(T(o[0], o[1], o[2]), RY(t * 0.8 + b), RX(a), S(0.24, 0.24, 0.24)), W);
    line(DIAL, mul(T(o[0], o[1], o[2]), RX(0.4), RY(-t * 0.5), S(0.34, 1, 0.34)), MID);
  };
  const drawRig = (t: number, dt: number): Label[] => {
    camera([1.8, 2.7, wide() ? 7.2 : 11.8], [-0.1, 1.35, 0.7], 0.6, 0.2, 0.02);
    const orb = orbAt(t);
    const hit = mouse.on ? hitZ(ray(mouse.tx, mouse.ty), orb[2]) : add(orb, [Math.sin(t * 1.3) * 0.25, Math.cos(t * 1.1) * 0.15, 0]);
    const target = [clamp(hit[0], -3, 3), clamp(hit[1], 0.2, 3.4), hit[2]];
    const head = [0, 1.95, 0], v = sub(target, head), dist = length(v);
    const k = reduce ? 1 : 1 - Math.pow(0.01, dt);
    rig.pan += (Math.atan2(v[0], v[2]) - rig.pan) * k;
    rig.tilt += (Math.asin(v[1] / dist) - rig.tilt) * k;
    rig.shot = Math.max(0, rig.shot - dt * 2.4);
    const MP = mul(T(0, 1.55, 0), RY(rig.pan)), MT = mul(MP, T(0, 0.4, 0), RX(-rig.tilt));
    rig.glass = point(MT, [0, 0.02, 0.7]);
    rig.fwd = normalize(sub(point(MT, [0, 0.02, 1.7]), rig.glass));
    const toOrb = sub(orb, rig.glass), ang = Math.acos(clamp(dot(rig.fwd, normalize(toOrb)), -1, 1));
    rig.lock = ang < 0.1;
    rig.focus += (length(toOrb) - rig.focus) * k;
    if (rig.pendingShot && now >= rig.pendingShot) { rig.pendingShot = 0; shoot(); }
    floor();
    floorPool(orb[0], orb[2], 0.5, [1, 1, 1, 0.05]);
    floorPool(0, 0, 1.2, [0, 0, 0, 0.7]);
    const hub = [0, 1.42, 0];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5, foot = [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0];
      box(beam(hub, foot, 0.05));
      box(mul(T(foot[0], foot[1], foot[2]), S(0.12, 0.04, 0.12)), FILL2, MID);
      box(beam([0, 0.8, 0], [foot[0] * 0.5, 0.62, foot[2] * 0.5], 0.025), FILL2, MID);
    }
    cyl(mul(T(0, 0.7, 0), S(0.07, 0.85, 0.07)), FILL2);
    cyl(mul(T(0, 1.36, 0), S(0.14, 0.12, 0.14)));
    cyl(mul(MP, S(0.3, 0.12, 0.3)));
    line(DIAL, mul(MP, T(0, 0.125, 0), S(0.34, 1, 0.34)), R);
    for (const s of [-1, 1]) box(mul(MP, T(s * 0.37, 0.3, 0), S(0.06, 0.46, 0.2)));
    box(mul(MP, T(0, 0.15, 0), S(0.8, 0.06, 0.22)));
    for (const s of [-1, 1]) line(DIAL, mul(MT, T(s * 0.41, 0, 0), RZ(Math.PI / 2), RY(rig.tilt * 4), S(0.15, 1, 0.15)), R);
    box(mul(MT, T(0, 0.02, -0.06), S(0.52, 0.38, 0.6)));
    box(mul(MT, T(0, 0.27, -0.12), S(0.22, 0.12, 0.28)), FILL2);
    box(mul(MT, T(0.2, -0.02, -0.06), S(0.14, 0.3, 0.4)), FILL2, MID);
    for (const [r, h, z] of [[0.17, 0.2, 0.32], [0.19, 0.16, 0.48], [0.215, 0.12, 0.6]]) cyl(mul(MT, T(0, 0.02, z - h / 2), RX(Math.PI / 2), T(0, -h / 2, 0), S(r, h, r)));
    cyl(mul(MT, T(0, 0.02, 0.66), RX(Math.PI / 2), T(0, -0.02, 0), S(0.19, 0.04, 0.19)), RFILL, R);
    line(DIAL, mul(MT, T(0, 0.02, 0.44), RX(Math.PI / 2), RY(rig.focus * 2), S(0.2, 1, 0.2)), W);
    // The view: a fixed-length cone to a frame, white once the orb is in it.
    const right = normalize(cross(rig.fwd, [0, 1, 0])), up = cross(right, rig.fwd), far = add(rig.glass, scale(rig.fwd, 1.5));
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => far.map((x, i) => x + right[i] * a * 0.4 + up[i] * b * 0.27));
    for (const c of corners) path([...rig.glass, ...c], rig.lock ? MID : [0.898, 0.035, 0.125, 0.3]);
    path([...corners[0], ...corners[1], ...corners[2], ...corners[3], ...corners[0]], rig.lock ? W : [0.898, 0.035, 0.125, 0.55]);
    drawOrb(t, orb);
    dashes(orb, [orb[0], 0, orb[2]], 12, DIM);
    if (flashEl) flashEl.style.opacity = (Math.pow(rig.shot, 3) * 0.3).toFixed(3);
    vfEl?.classList.toggle("lock", rig.lock);
    if (vfSt) vfSt.textContent = rig.lock ? "Viewfinder · locked" : "Viewfinder · searching";
    const el = rig.done ? rig.done - rig.t0 : rig.t0 ? t - rig.t0 : 0;
    setTask(
      rig.done ? `Five sharp frames in ${clockTime(el)}. ${coarse ? "Tap" : "Click"} to go again.` : "Get five sharp frames of the moving orb.",
      `Sharp <b>${rig.sharp}/5</b> · Shots <b>${rig.shots}</b> · Time <b>${clockTime(el)}</b>`,
      Boolean(rig.done),
    );
    return [
      [point(MP, [0.34, 0.06, 0]), `PAN ${deg(rig.pan)}`], [point(MT, [0.45, 0, 0]), `TILT ${deg(rig.tilt)}`],
      [point(MT, [0.26, 0.02, 0.44]), `FOCUS ${rig.focus.toFixed(2)} m`], [add(orb, [0.36, 0, 0]), rig.lock ? "SUBJECT locked" : "SUBJECT", rig.lock],
    ];
  };
  // What the rig's own camera sees, drawn into the viewfinder box; a shot keeps that frame.
  const drawViewfinder = (t: number) => {
    if (!vfEl || !stripEl) return;
    const r = vfEl.getBoundingClientRect(), c = cv.getBoundingClientRect();
    if (!r.width || !c.width) return;
    const s = cv.width / c.width, w = Math.round(r.width * s), h = Math.round(r.height * s);
    const x = Math.round((r.left - c.left) * s), y = Math.round(cv.height - (r.top - c.top) * s - h);
    const keep = { PV, OXY, FOG };
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, y, w, h);
    gl.viewport(x, y, w, h);
    gl.clearColor(0.03, 0.03, 0.032, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    PV = mul(perspective(0.5, w / h, 0.05, 40), lookAt(rig.glass, add(rig.glass, rig.fwd)));
    OXY = [0, 0];
    FOG = [2, 11];
    begin();
    floor(5);
    drawOrb(t, orbAt(t));
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, cv.width, cv.height);
    ({ PV, OXY, FOG } = keep);
    if (!rig.want) return;
    rig.want = false;
    rig.n++;
    const thumb = document.createElement("canvas");
    thumb.width = 150;
    thumb.height = 100;
    thumb.getContext("2d")?.drawImage(cv, x, cv.height - y - h, w, h, 0, 0, 150, 100);
    const fig = document.createElement("figure");
    if (rig.lock) fig.className = "ok";
    const cap = document.createElement("figcaption");
    cap.textContent = `${String(rig.n).padStart(2, "0")} ${rig.lock ? "Sharp" : "Soft"}`;
    fig.append(thumb, cap);
    stripEl.append(fig);
    while (stripEl.children.length > 5) stripEl.firstElementChild?.remove();
  };

  /* ======== 03 the drone: fly through eight gates ======== */
  const dr = { p: [0, 1.6, 0] as V3, v: [0, 0, 0] as V3, roll: 0, pitch: 0, flip: 0, spin: 0 };
  const GN = 8;
  const G = { list: [] as V3[], i: 0, t0: 0, done: 0, best: 0, bursts: [] as { p: V3; t: number }[], wide: true };
  resets[3] = () => {
    const isWide = wide(), xr = isWide ? [-2.1, 1.7] : [-0.8, 0.8];
    let prev = [0, 1.6];
    G.wide = isWide;
    G.list = [];
    for (let i = 0; i < GN; i++) {
      let p = prev, n = 0;
      do {
        p = [xr[0] + Math.random() * (xr[1] - xr[0]), 0.8 + Math.random() * 1.5];
        n++;
      } while (n < 30 && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < (isWide ? 1.4 : 0.9));
      G.list.push([p[0], p[1], 0]);
      prev = p;
    }
    Object.assign(G, { i: 0, t0: 0, done: 0, bursts: [] });
    taskKey = "";
  };
  press[3] = () => {
    if (G.done) { resets[3](); return; }
    if (dr.flip <= 0) { dr.flip = 1; dr.v[1] += 2.2; }
  };
  tap[3] = () => { if (G.done) resets[3](); };
  const drawDrone = (t: number, dt: number): Label[] => {
    const isWide = wide();
    camera([0, 3.5, isWide ? 6.4 : 10.4], [0, 1.3, 0], 0.6, 0.04, 0.03);
    if (G.wide !== isWide || !G.list.length) resets[3]();
    const hit = mouse.on ? hitZ(ray(mouse.tx, mouse.ty), 0) : [Math.sin(t * 0.45) * 1.3, 1.6 + Math.sin(t * 0.8) * 0.4, 0];
    const goal = [clamp(hit[0], isWide ? -2.5 : -1, isWide ? 2.1 : 1), clamp(hit[1], 0.55, 2.8), 0];
    const acc3 = goal.map((g, i) => (g - dr.p[i]) * 7 - dr.v[i] * 3.8);
    if (reduce) { dr.p = goal.slice(); dr.v = [0, 0, 0]; }
    else for (let i = 0; i < 3; i++) { dr.v[i] += acc3[i] * dt; dr.p[i] += dr.v[i] * dt; }
    const kr = 1 - Math.pow(0.01, dt);
    dr.roll += (clamp(-acc3[0] * 0.06, -0.6, 0.6) - dr.roll) * kr;
    dr.pitch += (clamp(acc3[2] * 0.06 + dr.v[1] * -0.05, -0.5, 0.5) - dr.pitch) * kr;
    let flipA = 0;
    if (dr.flip > 0) {
      dr.flip = Math.max(0, dr.flip - dt * 1.4);
      flipA = dr.flip > 0 ? (1 - easeOut(dr.flip)) * TAU : 0;
    }
    dr.spin += dt * (reduce ? 0 : 40);
    const bob = reduce ? 0 : Math.sin(t * 2.2) * 0.03, alt = dr.p[1] + bob;
    const gate = G.list[G.i];
    if (gate && Math.hypot(dr.p[0] - gate[0], alt - gate[1]) < 0.42) {
      G.bursts.push({ p: gate, t });
      G.i++;
      if (G.i === 1) G.t0 = t;
      if (G.i === GN) {
        G.done = t;
        const el = t - G.t0;
        G.best = G.best ? Math.min(G.best, el) : el;
      }
    }
    floor();
    floorPool(dr.p[0], 0, 1.1, [1, 1, 1, 0.05]);
    const sh = clamp(1.15 - alt * 0.2, 0.3, 1);
    floorPool(dr.p[0], dr.p[2], 0.8 * sh + 0.2, [0, 0, 0, 0.75 * sh]);
    if (!reduce && alt < 1.8) for (let i = 0; i < 3; i++) {
      const ph = (t * 1.4 + i / 3) % 1;
      line(RING, mul(T(dr.p[0], 0.004, dr.p[2]), S(0.3 + ph * 1.1, 1, 0.3 + ph * 1.1)), [0.93, 0.92, 0.9, ((1 - ph) * (1.8 - alt)) / 1.8 * 0.3]);
    }
    dashes([dr.p[0], alt - 0.15, dr.p[2]], [dr.p[0], 0, dr.p[2]], 12, RD);
    const next = G.list[G.i + 1];
    if (next) line(RING, mul(T(next[0], next[1], next[2]), RX(Math.PI / 2), S(0.55, 0.55, 0.55)), DIM);
    if (gate) {
      pool(mul(T(gate[0], gate[1], gate[2]), RX(Math.PI / 2), S(0.55, 1, 0.55)), [0.9, 0.05, 0.13, 0.28]);
      for (const z of [-0.04, 0.04]) line(RING, mul(T(gate[0], gate[1], z), RX(Math.PI / 2), S(0.55, 0.55, 0.55)), R);
      line(DIAL, mul(T(gate[0], gate[1], gate[2]), RX(Math.PI / 2), RY(t * 0.6), S(0.66, 1, 0.66)), RD);
      dashes([dr.p[0], alt, 0], gate, 14, DIM);
    }
    G.bursts = G.bursts.filter((b) => t - b.t < 0.6);
    for (const b of G.bursts) {
      const k2 = (t - b.t) / 0.6;
      line(RING, mul(T(b.p[0], b.p[1], b.p[2]), RX(Math.PI / 2), S(0.55 + k2 * 0.9, 1, 0.55 + k2 * 0.9)), [0.898, 0.035, 0.125, 1 - k2]);
    }
    const dsc = isWide ? 1.15 : 0.9, MB = mul(T(dr.p[0], alt, dr.p[2]), RZ(dr.roll + flipA), RX(dr.pitch), S(dsc, dsc, dsc));
    box(mul(MB, S(0.46, 0.14, 0.5)));
    box(mul(MB, T(0, 0.1, -0.02), S(0.28, 0.07, 0.32)), FILL2);
    box(mul(MB, T(0, -0.11, 0), S(0.2, 0.08, 0.34)), FILL2, MID);
    cyl(mul(MB, T(0, -0.02, 0.25), RX(Math.PI / 2), S(0.05, 0.06, 0.05)), RFILL, R);
    const blink = Math.sin(t * 6) > 0, motors: V3[] = [];
    for (let i = 0; i < 4; i++) {
      const ang = Math.PI / 4 + (i * Math.PI) / 2, ex = Math.cos(ang) * 0.76, ez = Math.sin(ang) * 0.76;
      box(mul(MB, RY(-ang), T(0.42, 0, 0), S(0.6, 0.05, 0.07)));
      const MM = mul(MB, T(ex, 0, ez));
      cyl(mul(MM, T(0, -0.05, 0), S(0.075, 0.14, 0.075)), FILL2);
      cyl(mul(MM, T(0, 0.09, 0), S(0.03, 0.03, 0.03)), RFILL, R);
      const dir = i % 2 ? 1 : -1;
      pool(mul(MM, T(0, 0.12, 0), S(0.42, 1, 0.42)), [1, 1, 1, 0.07]);
      line(RING, mul(MM, T(0, 0.12, 0), S(0.42, 1, 0.42)), [0.93, 0.92, 0.9, 0.14]);
      for (const off of [0, Math.PI]) {
        const b = dr.spin * dir + off + i;
        path([...point(MM, [0, 0.12, 0]), ...point(MM, [Math.cos(b) * 0.4, 0.12, Math.sin(b) * 0.4])], W);
      }
      box(mul(MM, T(0, -0.13, 0), S(0.04, 0.04, 0.04)), ez > 0 ? RLIT : blink ? [1, 1, 1, 1] : FILL2, ez > 0 ? R : W);
      motors.push(point(MM, [0, 0.14, 0]));
    }
    for (const s of [-1, 1]) path([...point(MB, [s * 0.14, -0.07, 0.12]), ...point(MB, [s * 0.24, -0.3, 0.14]), ...point(MB, [s * 0.24, -0.3, -0.14]), ...point(MB, [s * 0.14, -0.07, -0.12])], MID);
    const el = G.done ? G.done - G.t0 : G.t0 ? t - G.t0 : 0;
    setTask(
      G.done ? `${GN} gates in ${clockTime(el)}. ${coarse ? "Tap" : "Click"} to fly again.` : `Fly through ${GN} gates as fast as you can.`,
      `Gate <b>${Math.min(G.i + (G.done ? 0 : 1), GN)}/${GN}</b> · Time <b>${clockTime(el)}</b>${G.best ? ` · Best <b>${clockTime(G.best)}</b>` : ""}`,
      Boolean(G.done),
    );
    const rpm = (7200 + length(dr.v) * 900 + (dr.flip > 0 ? 2400 : 0)).toFixed(0);
    const out: Label[] = [[[dr.p[0] + 0.12, alt * 0.5, dr.p[2]], `ALT ${alt.toFixed(2)} m`], [motors[1], `M1 ${rpm} rpm`], [point(MB, [0.32, 0.08, 0]), `ROLL ${deg(dr.roll + flipA)}`]];
    if (gate) out.push([add(gate, [0.62, 0.1, 0]), `GATE ${G.i + 1}`, true]);
    return out;
  };

  /* ---------------- the loop ---------------- */
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    // Sharp on any screen, without asking a 4K display to fill four million pixels.
    const d = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(3.2e6 / Math.max(1, w * h)));
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  };
  const sizer = new ResizeObserver(size);
  sizer.observe(cv);
  size();
  let visible = true;
  const seen = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  seen.observe(root);

  const scene = (k: number, t: number, dt: number) => {
    gl.clearColor(0.039, 0.039, 0.039, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (k === 0) { drawPortrait(); return []; }
    begin();
    const out = k === 1 ? drawArm(t, dt) : k === 2 ? drawRig(t, dt) : drawDrone(t, dt);
    return out.map(([p, text, hot]) => ({ ...toScreen(p), text, hot: Boolean(hot) }));
  };
  let raf = 0, last = performance.now();
  const t0 = last;
  let labels: { x: number; y: number; text: string; hot: boolean }[] = [];
  const frame = (n: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden || gl.isContextLost()) { last = n; return; }
    const dt = Math.min(0.05, (n - last) / 1000), t = (n - t0) / 1000;
    last = n;
    now = t;
    if (xyEl) xyEl.textContent = `x ${mouse.tx.toFixed(3)} y ${mouse.ty.toFixed(3)}`;
    if (cur !== 2 && flashEl) flashEl.style.opacity = "0";
    if (tp < 1) tp = clamp((n - tStart) / WIPE_MS);
    gl.viewport(0, 0, cv.width, cv.height);
    if (tp >= 1) {
      gl.disable(gl.SCISSOR_TEST);
      labels = scene(cur, t, dt);
      if (cur === 2) drawViewfinder(t);
    } else {
      // The change: the next scene wipes up behind a red line.
      const y = Math.round(ease(tp) * cv.height), up = from < cur, edge = up ? y : cv.height - y;
      gl.enable(gl.SCISSOR_TEST);
      const pushOut = 0.16 * ease(tp), settleIn = 0.16 * (1 - ease(tp));
      if (up) {
        gl.scissor(0, edge, cv.width, cv.height - edge); DOLLY = pushOut; scene(from, t, dt);
        gl.scissor(0, 0, cv.width, edge); DOLLY = settleIn; labels = scene(cur, t, dt);
      } else {
        gl.scissor(0, 0, cv.width, edge); DOLLY = pushOut; scene(from, t, dt);
        gl.scissor(0, edge, cv.width, cv.height - edge); DOLLY = settleIn; labels = scene(cur, t, dt);
      }
      DOLLY = 0;
      const band = Math.max(2, Math.round(3 * (window.devicePixelRatio || 1)));
      gl.scissor(0, Math.max(0, edge - band), cv.width, band * 2);
      gl.clearColor(0.898, 0.035, 0.125, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.SCISSOR_TEST);
      if (tp < 0.6) labels = [];
    }
    labelEls.forEach((el, i) => {
      const j = labels[i];
      const was = el.style.display === "block";
      el.style.display = j ? "block" : "none";
      if (!j) return;
      // A label arriving draws its line and slides its text in, rather than popping on.
      if (!was && !reduce) el.animate([{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { duration: 480, delay: i * 50, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      el.style.left = `${j.x}%`;
      el.style.top = `${j.y}%`;
      if (el.textContent !== j.text) el.textContent = j.text;
      el.classList.toggle("hot", j.hot);
    });
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    sizer.disconnect();
    seen.disconnect();
    cleanups.forEach((fn) => fn());
    root.removeAttribute("data-lenis-prevent-wheel");
    img.onload = null;
    root.classList.remove("gl-ready", "grabbing");
    // The context is left alive on purpose: React mounts twice in development, and a
    // second mount on the same canvas would get a lost context back (a white screen).
  };
}
