import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { drawBack, drawFace, type Fonts } from "./print";

export type AceElements = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  hit: HTMLButtonElement;
  prompt: HTMLElement;
  /** The page behind, which sharpens as the card breaks. */
  page: HTMLElement | null;
};

export type AceCallbacks = {
  /** The card has cracked: the page is showing through, its entrance can start. */
  onBreak: () => void;
  /** The intro is over and can be removed. */
  onDone: () => void;
};

export type AceHandle = { enter: (instant?: boolean) => void; destroy: () => void };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const inCubic = (t: number) => t * t * t;
const outBack = (t: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// The card: 2.5 by 3.5 units, a little thicker than paper so its red foil edge reads.
const CW = 2.5, CH = 3.5, CT = 0.035, CR = 0.17;
const HOVER = 2.2;

/**
 * The Ace: dropped out of the dark, caught in mid-air above a pool of felt, a burst slammed in behind it.
 * Clicked, it spins toward the visitor until it fills the screen, cracks like glass and bursts onto the page.
 * Returns null when WebGL is not available, so the caller can go straight to the page.
 */
export function startAce(el: AceElements, fonts: Fonts, cb: AceCallbacks): AceHandle | null {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none)").matches;
  // A test hook: a fixed clock makes every frame repeatable. Unset, it is the real clock.
  const clock = (raf?: number) => (window as unknown as { __aceClock?: number }).__aceClock ?? raf ?? performance.now();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x060606, 1);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.22;
  const fog = () => new THREE.Fog(0x060606, 13, 30);
  scene.fog = fog();
  const disposables: { dispose: () => void }[] = [pmrem, envTarget];
  const keep = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

  /* ---------- the card's print, as colour and as a roughness/metal map ---------- */
  const tex = (cnv: HTMLCanvasElement, srgb: boolean) => {
    const t = keep(new THREE.CanvasTexture(cnv));
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const faceMat = keep(new THREE.MeshPhysicalMaterial({ map: tex(drawFace("color", fonts), true), roughnessMap: tex(drawFace("pbr", fonts), false), metalness: 1, roughness: 1, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.6 }));
  faceMat.metalnessMap = faceMat.roughnessMap;
  const backMat = keep(new THREE.MeshPhysicalMaterial({ map: tex(drawBack("color", fonts), true), roughnessMap: tex(drawBack("pbr", fonts), false), metalness: 1, roughness: 1, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.6 }));
  backMat.metalnessMap = backMat.roughnessMap;
  const edgeMat = keep(new THREE.MeshStandardMaterial({ color: 0xe50920, roughness: 0.35, metalness: 0.6 }));
  const hiddenMat = keep(new THREE.MeshBasicMaterial({ visible: false }));

  /* ---------- the card: a thin rounded slab with a red foil edge ---------- */
  const shape = new THREE.Shape();
  shape.moveTo(-CW / 2 + CR, -CH / 2); shape.lineTo(CW / 2 - CR, -CH / 2); shape.quadraticCurveTo(CW / 2, -CH / 2, CW / 2, -CH / 2 + CR);
  shape.lineTo(CW / 2, CH / 2 - CR); shape.quadraticCurveTo(CW / 2, CH / 2, CW / 2 - CR, CH / 2); shape.lineTo(-CW / 2 + CR, CH / 2);
  shape.quadraticCurveTo(-CW / 2, CH / 2, -CW / 2, CH / 2 - CR); shape.lineTo(-CW / 2, -CH / 2 + CR); shape.quadraticCurveTo(-CW / 2, -CH / 2, -CW / 2 + CR, -CH / 2);
  const edgeGeo = keep(new THREE.ExtrudeGeometry(shape, { depth: CT, bevelEnabled: false, curveSegments: 10 }));
  edgeGeo.translate(0, 0, -CT / 2);
  const faceGeo = keep(new THREE.ShapeGeometry(shape, 10));
  {
    const p = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + CW / 2) / CW, (p.getY(i) + CH / 2) / CH);
  }
  const card = new THREE.Group();
  {
    const edge = new THREE.Mesh(edgeGeo, [hiddenMat, edgeMat]); edge.castShadow = true; card.add(edge);
    const front = new THREE.Mesh(faceGeo, faceMat); front.position.z = CT / 2 + 0.0005; front.castShadow = true; card.add(front);
    const back = new THREE.Mesh(faceGeo, backMat); back.rotation.y = Math.PI; back.position.z = -CT / 2 - 0.0005; back.castShadow = true; card.add(back);
  }
  scene.add(card);

  /* ---------- the shatter: the same card cut into glass-like pieces, denser toward the middle ---------- */
  type Shard = THREE.Mesh & { userData: { home: THREE.Vector3; out: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3; grav: THREE.Vector3; r: number } };
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shards = new THREE.Group(); shards.visible = false; scene.add(shards);
  {
    const NX = 7, NY = 9, warp = (s: number) => Math.sign(s) * Math.pow(Math.abs(s), 1.35);
    const pts: THREE.Vector2[][] = [];
    for (let j = 0; j <= NY; j++) {
      pts[j] = [];
      for (let i = 0; i <= NX; i++) {
        let sx = (i / NX) * 2 - 1, sy = (j / NY) * 2 - 1;
        if (i > 0 && i < NX) sx += ((rand() - 0.5) * 0.7 / NX) * 2;
        if (j > 0 && j < NY) sy += ((rand() - 0.5) * 0.7 / NY) * 2;
        pts[j][i] = new THREE.Vector2((warp(clamp(sx, -1, 1)) * CW) / 2, (warp(clamp(sy, -1, 1)) * CH) / 2);
      }
    }
    const z = CT / 2;
    const addShard = (a: THREE.Vector2, b: THREE.Vector2, c: THREE.Vector2) => {
      const ctr = new THREE.Vector2().add(a).add(b).add(c).divideScalar(3);
      const pos: number[] = [], uv: number[] = [];
      const P = (p: THREE.Vector2, zz: number) => [p.x - ctr.x, p.y - ctr.y, zz];
      const U = (p: THREE.Vector2, back = false) => { const u = (p.x + CW / 2) / CW, v = (p.y + CH / 2) / CH; return [back ? 1 - u : u, v]; };
      // front, back, then the three cut sides
      [a, b, c].forEach((p) => { pos.push(...P(p, z)); uv.push(...U(p)); });
      [a, c, b].forEach((p) => { pos.push(...P(p, -z)); uv.push(...U(p, true)); });
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        for (const [r, zz] of [[p, z], [p, -z], [q, -z], [p, z], [q, -z], [q, z]] as [THREE.Vector2, number][]) { pos.push(...P(r, zz)); uv.push(0, 0); }
      }
      const geo = keep(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geo.addGroup(0, 3, 0); geo.addGroup(3, 3, 1); geo.addGroup(6, 18, 2);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, [faceMat, backMat, edgeMat]) as unknown as Shard;
      m.userData.home = new THREE.Vector3(ctr.x, ctr.y, 0);
      shards.add(m);
    };
    const ccw = (a: THREE.Vector2, b: THREE.Vector2, c: THREE.Vector2): [THREE.Vector2, THREE.Vector2, THREE.Vector2] =>
      (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0 ? [a, b, c] : [a, c, b];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const p00 = pts[j][i], p10 = pts[j][i + 1], p01 = pts[j + 1][i], p11 = pts[j + 1][i + 1];
      if (rand() > 0.5) { addShard(...ccw(p00, p10, p11)); addShard(...ccw(p00, p11, p01)); }
      else { addShard(...ccw(p00, p10, p01)); addShard(...ccw(p10, p11, p01)); }
    }
  }
  const shardList = shards.children as Shard[];

  /* ---------- the stage: a pool of felt under the light that fades into the dark ---------- */
  const canvasTex = (size: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas"); c.width = c.height = size;
    draw(c.getContext("2d") as CanvasRenderingContext2D);
    return keep(new THREE.CanvasTexture(c));
  };
  const dots = canvasTex(64, (g) => { g.fillStyle = "#151515"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#222"; g.beginPath(); g.arc(32, 32, 5, 0, Math.PI * 2); g.fill(); });
  dots.wrapS = dots.wrapT = THREE.RepeatWrapping; dots.repeat.set(63, 63); dots.colorSpace = THREE.SRGBColorSpace; dots.anisotropy = 8;
  const pool = canvasTex(256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "#fff"); r.addColorStop(0.3, "#fff"); r.addColorStop(0.78, "#000"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const table = new THREE.Mesh(keep(new THREE.PlaneGeometry(36, 36)), keep(new THREE.MeshStandardMaterial({ map: dots, alphaMap: pool, transparent: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 })));
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

  /* ---------- the burst: a red and black star cut out of paper, slammed in behind the card when it is caught ---------- */
  const burstTex = canvasTex(2048, (g) => {
    const m = 1024;
    let s = 11; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const star = (n: number, rin: number, rout: number, rot: number) => {
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = rot + (i / (n * 2)) * Math.PI * 2 + (rr() - 0.5) * 0.14;
        const r = (i % 2 ? rin * (0.86 + rr() * 0.26) : rout * (0.74 + rr() * 0.26)) * m;
        if (i) g.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); else g.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r);
      }
      g.closePath();
    };
    star(13, 0.6, 1.0, 0.1); g.fillStyle = "#E50920"; g.fill();
    star(11, 0.52, 0.9, 0.42); g.strokeStyle = "#f0f0f0"; g.lineWidth = 10; g.stroke();
    star(17, 0.46, 0.72, 0.25); g.fillStyle = "#070707"; g.fill();
    star(17, 0.4, 0.62, 0.61); g.strokeStyle = "#E50920"; g.lineWidth = 5; g.stroke();
  });
  burstTex.colorSpace = THREE.SRGBColorSpace; burstTex.anisotropy = 8;
  const burst = new THREE.Mesh(keep(new THREE.PlaneGeometry(10, 10)), keep(new THREE.MeshBasicMaterial({ map: burstTex, color: 0xd6d6d6, transparent: true, depthWrite: false, fog: false, toneMapped: false })));
  burst.visible = false; scene.add(burst);
  let burstOn = false, burstAt = 0;
  const BURST_SIZE = 0.88;

  /* ---------- light: a stage spot, a red rim from behind, and a glint that follows the pointer across the foil ---------- */
  const spot = new THREE.SpotLight(0xffffff, 0, 0, 0.4, 0.8, 1.4);
  spot.position.set(2.4, 14, 5); spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0003; spot.shadow.normalBias = 0.02; spot.shadow.camera.near = 4; spot.shadow.camera.far = 30;
  scene.add(spot, spot.target);
  const rim = new THREE.PointLight(0xe50920, 0, 14, 1.6); rim.position.set(-3.6, 3.4, -3.2); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.06));
  const glint = new THREE.PointLight(0xffffff, 0, 7, 2); scene.add(glint);
  const SPOT_MAX = 150, RIM_MAX = 16, GLINT_MAX = 9;

  /* ---------- the camera: square to the floating card, drifting with the pointer ---------- */
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
  const LOOK = new THREE.Vector3(0, HOVER, 0);
  const CAM_DIR = new THREE.Vector3(0, 3.2, 7).normalize();
  const EL0 = Math.asin(CAM_DIR.y);
  const UP = new THREE.Vector3(0, 1, 0).addScaledVector(CAM_DIR, -CAM_DIR.y).normalize(), RIGHT = new THREE.Vector3(1, 0, 0);
  const qFace = new THREE.Quaternion();
  let W = 0, H = 0, camDist = 10, vis = 1;
  const par = { x: 0, y: 0 }, parT = { x: 0, y: 0 };
  let dolly = 1, shakeT = -1e9, shakeA = 0, impactT = -1e9, frozen = false;

  /* ---------- the finish: a vignette, fine grain, and a punch on impact ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uVig: { value: 1 }, uGrain: { value: 1 }, uPunch: { value: 0 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uVig, uGrain, uPunch, uTime; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 d = vUv - 0.5;
        vec4 c = texture2D(tDiffuse, 0.5 + d * (1.0 - uPunch * 0.035));
        float v = smoothstep(1.0, 0.3, length(d * vec2(1.0, 0.82)));
        c.rgb *= mix(1.0, v, uVig);
        // film grain that lives in the mid-tones and never lifts the blacks
        c.rgb *= 1.0 + (hash(floor(vUv * uRes) + floor(uTime * 24.0)) - 0.5) * 0.16 * uGrain;
        c.rgb = clamp(c.rgb, 0.0, 1.0);
        gl_FragColor = vec4(c.rgb * c.a, c.a);
      }`,
  });
  composer.addPass(finish);
  const U = finish.uniforms as { uVig: { value: number }; uGrain: { value: number }; uPunch: { value: number }; uTime: { value: number }; uRes: { value: THREE.Vector2 } };

  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    const pr = renderer.getPixelRatio();
    composer.setPixelRatio(pr); composer.setSize(W, H);
    U.uRes.value.set(W * pr, H * pr);
    camera.aspect = W / H;
    vis = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    // about 56% of the height on a wide screen, 74% of the width on a phone
    camDist = Math.max(CH / (0.56 * vis), CW / (0.74 * vis * camera.aspect));
    camera.position.copy(CAM_DIR).multiplyScalar(camDist).add(LOOK);
    camera.lookAt(LOOK);
    camera.updateProjectionMatrix();
    qFace.setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position, LOOK, camera.up));
    spot.target.position.set(0, HOVER * 0.4, 0.4);
    burst.position.set(0, 1.1, -5.2);
  };
  const placeCamera = (now: number, t: number) => {
    if (!frozen) {
      const drift = reduce ? 0 : 0.22;
      const tx = clamp(parT.x, -1, 1) + drift * Math.sin(now / 3300), ty = clamp(parT.y, -1, 1) + drift * 0.6 * Math.sin(now / 4100 + 1);
      par.x = lerp(par.x, reduce ? 0 : tx, 0.045); par.y = lerp(par.y, reduce ? 0 : ty, 0.045);
      dolly = reduce ? 1 : lerp(1.12, 1, inOut(clamp(t / 2.6, 0, 1)));
    }
    const az = par.x * 0.085, el = EL0 - par.y * 0.05;
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(camDist * dolly).add(LOOK);
    const a = shakeA * Math.exp(-(now - shakeT) / 110);
    if (a > 0.0005) camera.position.add(new THREE.Vector3(Math.sin(now * 0.093), Math.sin(now * 0.071 + 1), Math.sin(now * 0.057 + 2)).multiplyScalar(a));
    camera.lookAt(LOOK);
    U.uPunch.value = Math.exp(-(now - impactT) / 130);
  };

  /* ---------- the fall: gravity, then a levitation field catches it ---------- */
  // Simulated once at 240 Hz, then read back by time, so every frame is exact and repeatable.
  const SIM_DT = 1 / 240, SIM_T = 2.4, sim: [number, number, number][] = [];
  {
    let y = HOVER + 6.2, v = -1.5, th = -0.35, w = 15.5, ph = 0.9, pw = -2.2, target: number | null = null;
    const G = -30, K = 80, C = 12, FIELD = 1.8, KA = 70, CA = 11;
    for (let t = 0; t <= SIM_T + SIM_DT; t += SIM_DT) {
      sim.push([y, th, ph]);
      const f = clamp((HOVER + FIELD - y) / 0.6, 0, 1);
      v += (G + f * (-G + K * (HOVER - y) - C * v)) * SIM_DT; y += v * SIM_DT;
      // the tumble is caught on the next whole turn, so it always settles face out
      if (f > 0 && target === null) target = Math.ceil(th / (Math.PI * 2) + 0.15) * Math.PI * 2;
      w += f * (KA * ((target ?? th) - th) - CA * w) * SIM_DT; th += w * SIM_DT;
      pw += f * (-KA * ph - CA * pw) * SIM_DT; ph += pw * SIM_DT;
    }
  }
  const simAt = (t: number) => {
    const i = clamp(t / SIM_DT, 0, sim.length - 1.001), k = Math.floor(i), a = sim[k], b = sim[k + 1], u = i - k;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  };
  const CATCH = 0.62, GLINT_AT = 0.95, GLINT_EVERY = 5.5;

  const LX = new THREE.Vector3(1, 0, 0), LY = new THREE.Vector3(0, 1, 0), LZ = new THREE.Vector3(0, 0, 1);
  const qa = new THREE.Quaternion();
  const setPose = (obj: THREE.Object3D, y: number, tumble: number, yaw: number, roll = 0, toCam = 0) => {
    obj.position.copy(LOOK); obj.position.y = y;
    if (toCam) obj.position.addScaledVector(CAM_DIR, toCam);
    obj.quaternion.copy(qFace);
    obj.quaternion.multiply(qa.setFromAxisAngle(LY, yaw));
    obj.quaternion.multiply(qa.setFromAxisAngle(LX, tumble));
    obj.quaternion.multiply(qa.setFromAxisAngle(LZ, roll));
  };

  /* ---------- floating: a slow bob and sway; on hover it leans toward the pointer and the glint follows ---------- */
  type State = "dealing" | "ready" | "entering" | "open";
  let state: State = "dealing";
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(-9, -9);
  let hovering = false;
  const lean = { x: 0, y: 0, z: 0 }, impact = new THREE.Vector2(), glintNow = { x: -3, y: 1, i: 0 };
  let t0 = 0, settled = false;
  const placeHit = () => {
    const box = new THREE.Box3().setFromObject(card), pts: THREE.Vector3[] = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z).project(camera));
    const xs = pts.map((p) => ((p.x + 1) / 2) * W), ys = pts.map((p) => ((1 - p.y) / 2) * H);
    const l = Math.min(...xs), r = Math.max(...xs), top = Math.min(...ys), b = Math.max(...ys);
    Object.assign(el.hit.style, { left: `${l}px`, top: `${top}px`, width: `${r - l}px`, height: `${b - top}px` });
  };
  const float = (t: number) => {
    // t: seconds since the drop
    const [y, th, ph] = simAt(t);
    const a = reduce ? 0 : smooth(1.0, 2.4, t), s = t - 1.0;
    let tx = 0, ty = 0, tz = 0;
    hovering = false;
    if (state === "ready" && !touch && !reduce) {
      ray.setFromCamera(ndc, camera);
      const h = ray.intersectObject(card, true)[0];
      if (h) {
        hovering = true;
        const p = card.worldToLocal(h.point.clone());
        impact.set(p.x, p.y);
        tx = -(p.y / (CH / 2)) * 0.22; ty = (p.x / (CW / 2)) * 0.28; tz = 0.35;
      }
      el.canvas.style.cursor = hovering ? "pointer" : "";
    }
    lean.x = lerp(lean.x, tx, 0.1); lean.y = lerp(lean.y, ty, 0.1); lean.z = lerp(lean.z, tz, 0.1);
    setPose(card, y + a * 0.07 * Math.sin(s * 1.7), th + a * 0.05 * Math.sin(s * 1.25) + lean.x, ph + a * 0.1 * Math.sin(s * 0.8) + lean.y, a * 0.03 * Math.sin(s * 1.1), lean.z);
    // the glint: under the pointer while it is on the card, otherwise a sweep across it every few seconds
    let gx: number, gy: number, gi: number;
    if (hovering) { gx = impact.x * 1.1; gy = impact.y; gi = 1; }
    else {
      const k = t >= GLINT_AT ? ((t - GLINT_AT) % GLINT_EVERY) / 0.75 : 2;
      gx = lerp(-3.2, 3.2, clamp(k, 0, 1)); gy = lerp(1.6, -1.6, clamp(k, 0, 1)); gi = k < 1 && !reduce ? Math.sin(k * Math.PI) * 1.4 : 0;
    }
    const g = hovering ? 0.2 : 1;
    glintNow.x = lerp(glintNow.x, gx, g); glintNow.y = lerp(glintNow.y, gy, g); glintNow.i = lerp(glintNow.i, gi, hovering ? 0.12 : 1);
    glint.position.copy(card.position).addScaledVector(RIGHT, glintNow.x).addScaledVector(UP, glintNow.y).addScaledVector(CAM_DIR, 3.2);
    glint.intensity = GLINT_MAX * glintNow.i;
    if (!burstOn && t >= CATCH) {
      burstOn = true; burstAt = t0 + CATCH * 1000;
      if (!reduce) { shakeT = burstAt; shakeA = 0.035; }
    }
    if (!settled && t >= 1.25) { settled = true; state = "ready"; el.prompt.classList.add("in"); el.hit.classList.add("on"); }
    if (settled) placeHit();
  };
  const burstStep = (now: number) => {
    burst.visible = burstOn && !broken;
    if (!burst.visible) return;
    const k = (now - burstAt) / 1000;
    const s = reduce ? 1 : outBack(clamp(k / 0.36, 0, 1));
    burst.scale.setScalar(Math.max(0.001, s * BURST_SIZE));
    burst.lookAt(camera.position);
    burst.rotateZ(reduce ? 0 : -0.55 * (1 - outCubic(clamp(k / 0.5, 0, 1))) + 0.025 * k);
  };

  /* ---------- enter: a flinch, one spin toward the visitor until it fills the screen, then it shatters ---------- */
  let enterT = 0, broken = false;
  const from = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, cover = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const setPage = (scale: number, blur: number) => {
    if (!el.page) return;
    el.page.style.transform = scale === 1 ? "" : `scale(${scale.toFixed(4)})`;
    el.page.style.filter = blur <= 0.01 ? "" : `blur(${blur.toFixed(2)}px)`;
  };
  let doneCalled = false;
  const done = () => {
    if (doneCalled) return;
    doneCalled = true; state = "open"; running = false;
    setPage(1, 0);
    cb.onDone();
  };
  const enter = (instant = false) => {
    if (state === "entering" || state === "open") return;
    const was = state; state = "entering";
    el.hit.classList.remove("on"); el.hit.blur(); el.canvas.style.cursor = "";
    if (instant || reduce || was !== "ready") {
      cb.onBreak();
      if (reduce && !instant) {
        el.root.style.transition = "opacity .3s"; el.root.style.opacity = "0";
        window.setTimeout(done, 320);
      } else done();
      return;
    }
    if (!hovering) impact.set(0, 0.15);
    el.root.classList.add("entering"); frozen = true;
    from.p.copy(card.position); from.q.copy(card.quaternion);
    // close enough to the camera, where it is now, that the card's face covers the whole screen
    const d = 0.84 * Math.min(CW / (vis * camera.aspect), CH / vis);
    const dir = new THREE.Vector3().subVectors(LOOK, camera.position).normalize();
    cover.p.copy(camera.position).addScaledVector(dir, d);
    cover.q.setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position, cover.p, camera.up));
    enterT = clock();
    if (el.page) el.page.style.transformOrigin = "50% 40%";
    setPage(1.08, 10);
  };
  const FLINCH = 0.12, FLY = 0.52, CRACK = 0.14, BURST = 0.82;
  const breakCard = (now: number) => {
    broken = true;
    // always break from the exact full-screen pose, even if a slow device skipped the last frames of the flight
    card.position.copy(cover.p); card.quaternion.copy(cover.q);
    shards.position.copy(card.position); shards.quaternion.copy(card.quaternion); shards.visible = true; card.visible = false;
    // the table and the light are already hidden behind the card: what shows through the cracks is the page
    table.visible = false; burst.visible = false; scene.fog = null;
    renderer.setClearColor(0x060606, 0); el.root.classList.add("broken");
    impactT = now; shakeT = now; shakeA = 0.05;
    const toCam = new THREE.Vector3(0, 0, 1);
    const gLocal = new THREE.Vector3(0, -7, 0).applyQuaternion(card.quaternion.clone().invert());
    for (const m of shardList) {
      const d = m.userData, rel = new THREE.Vector2(d.home.x - impact.x, d.home.y - impact.y), dist = rel.length();
      rel.normalize();
      d.r = 0.6 + rand() * 0.8;
      d.out = new THREE.Vector3(rel.x, rel.y, 0);
      const speed = (2.6 + rand() * 2.6) * (0.7 + dist * 0.45);
      d.vel = new THREE.Vector3(rel.x * speed, rel.y * speed, 0).addScaledVector(toCam, 1.2 + rand() * 2.4 - dist * 0.35);
      d.spin = new THREE.Vector3((rand() - 0.5) * 16, (rand() - 0.5) * 16, (rand() - 0.5) * 10);
      d.grav = gLocal.clone();
    }
    cb.onBreak();
  };
  const enterStep = (now: number) => {
    const t = (now - enterT) / 1000;
    U.uVig.value = 1 - smooth(FLINCH, FLINCH + FLY, t);
    glint.intensity *= 0.85;
    if (t < FLINCH) {
      // the physical answer to the click: knocked back a little, away from the visitor
      const e = outCubic(t / FLINCH);
      card.position.copy(from.p).addScaledVector(CAM_DIR, -0.45 * e);
      card.quaternion.copy(from.q).multiply(qa.setFromAxisAngle(LX, -0.18 * e));
      return;
    }
    if (t < FLINCH + FLY) {
      const u = (t - FLINCH) / FLY;
      const back = from.p.clone().addScaledVector(CAM_DIR, -0.45);
      card.position.lerpVectors(back, cover.p, inCubic(u) * 0.75 + inOut(u) * 0.25);
      // one full turn on the vertical axis, finished just before it arrives square to the camera
      const spin = Math.PI * 2 * (1 - outCubic(clamp(u / 0.9, 0, 1)));
      const settle = inOut(clamp(u / 0.9, 0, 1));
      card.quaternion.copy(from.q).multiply(qa.setFromAxisAngle(LX, -0.18 * (1 - settle))).slerp(cover.q, settle);
      card.quaternion.multiply(qa.setFromAxisAngle(LY, spin));
      return;
    }
    if (!broken) breakCard(now);
    const k = t - FLINCH - FLY;
    for (const m of shardList) {
      const d = m.userData;
      if (k < CRACK) {
        // hairline cracks first: the pieces part just enough to let the page show through
        const e = outCubic(k / CRACK);
        m.position.copy(d.home).addScaledVector(d.out, 0.018 * d.r * e);
        m.rotation.set(d.spin.x * 0.004 * e, d.spin.y * 0.004 * e, 0);
      } else {
        // a beat of slow motion as they let go, then they are gone
        const r = k - CRACK, b = r < 0.12 ? r * 0.35 : 0.042 + (r - 0.12) * 1.1;
        m.position.copy(d.home).addScaledVector(d.out, 0.018 * d.r).addScaledVector(d.vel, b).addScaledVector(d.grav, 0.5 * b * b);
        m.rotation.set(d.spin.x * (0.004 + b), d.spin.y * (0.004 + b), d.spin.z * b);
      }
    }
    U.uGrain.value = 1 - smooth(CRACK, CRACK + BURST * 0.6, k);
    const f = smooth(CRACK * 0.5, CRACK + BURST * 0.7, k);
    setPage(lerp(1.08, 1, outCubic(f)), lerp(10, 0, f));
    if (k >= CRACK + BURST) done();
  };

  /* ---------- loop ---------- */
  let running = true, rafId = 0;
  const lightT = clock();
  const frame = (raf: number) => {
    if (!running) return;
    const now = clock(raf);
    const lt = (now - lightT) / 1000, t = Math.max(0, (now - t0) / 1000);
    spot.intensity = reduce ? SPOT_MAX : SPOT_MAX * outCubic(clamp(lt / 0.5, 0, 1));
    rim.intensity = reduce ? RIM_MAX : RIM_MAX * clamp((lt - 0.4) / 0.7, 0, 1);
    if (state === "dealing" || state === "ready") float(t);
    else if (state === "entering") enterStep(now);
    // the last step may have finished the intro and released everything
    if (!running) return;
    burstStep(now);
    placeCamera(now, t);
    U.uTime.value = now / 1000;
    composer.render();
    if (running) rafId = requestAnimationFrame(frame);
  };

  /* ---------- input ---------- */
  const onMove = (e: PointerEvent) => {
    ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
    if (!touch) { parT.x = ndc.x; parT.y = ndc.y; }
  };
  const onCanvasClick = () => { if (state === "ready" && (hovering || touch)) enter(); };
  const onCanvasUp = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || state !== "ready") return;
    ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(ndc, camera);
    const h = ray.intersectObject(card, true)[0];
    if (h) { const p = card.worldToLocal(h.point.clone()); impact.set(p.x, p.y); hovering = true; enter(); }
  };
  const onHit = () => enter();
  const onResize = () => { resize(); if (settled) placeHit(); };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("resize", onResize);
  el.canvas.addEventListener("click", onCanvasClick);
  el.canvas.addEventListener("pointerup", onCanvasUp);
  el.hit.addEventListener("click", onHit);

  resize();
  t0 = reduce ? clock() - SIM_T * 1000 : clock() + 120;
  float(reduce ? SIM_T : 0);
  rafId = requestAnimationFrame(frame);
  (window as unknown as { __ace?: object }).__ace = { get t0() { return t0; }, get enterT() { return enterT; }, get state() { return state; } };

  return {
    enter,
    destroy: () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      el.canvas.removeEventListener("click", onCanvasClick);
      el.canvas.removeEventListener("pointerup", onCanvasUp);
      el.hit.removeEventListener("click", onHit);
      setPage(1, 0);
      composer.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      delete (window as unknown as { __ace?: object }).__ace;
    },
  };
}
