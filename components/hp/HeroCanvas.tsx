"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type HeroCanvasProps = {
  /** Normalized 0..1 scroll progress across the Hero runway (ref for zero React re-renders). */
  progressRef: React.RefObject<number>;
  /** Normalized 0..1 handoff progress as Selected Work rises over the veiled Pisces backdrop. */
  exitProgressRef: React.RefObject<number>;
  /** Incremented on interactive surge trigger. */
  pulseSignalRef: React.RefObject<number>;
  /** Whether the Hero or Selected Work backdrop is currently intersecting the viewport. */
  visibleRef: React.RefObject<boolean>;
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* --------------------------------------------------------------------------
 * 1. SCULPTED MOLTEN OBSIDIAN-CHROME & CRIMSON LIQUID ORBS (Act 01 -> Act 02)
 *    Curated cluster of ~38 large instanced 3D billboard ray-spheres (zero
 *    gl_PointSize cap, ~40x less GPU overdraw than 1,400 sprites!) shaded with
 *    swirling obsidian-chrome silk folds, cool silver softbox reflections, and
 *    luminous #E50920 / molten-amber subsurface veins + 3D click ripple waves.
 * -------------------------------------------------------------------------- */
const DROPLET_VERT = /* glsl */ `
  attribute vec3 aCenter;
  attribute float aRadius;
  attribute float aSeed;

  uniform vec2 uCursor;
  uniform vec4 uRipple; // xy = world click pos, z = ripple radius, w = strength
  uniform float uConv;
  uniform float uFade;

  varying vec2 vUv;
  varying float vBlur;
  varying float vSeed;
  varying float vRippleGlow;
  varying vec2 vLightShift;
  varying float vAlpha;

  void main() {
    vec4 mvCenter = modelViewMatrix * vec4(aCenter, 1.0);

    // Expanding 3D click ripple crest illuminates passing orbs smoothly
    float rDist = length(aCenter.xy - uRipple.xy);
    float rDelta = rDist - uRipple.z;
    vRippleGlow = exp(-(rDelta * rDelta) * 1.8) * uRipple.w;

    vLightShift = uCursor * 0.55;
    vSeed = aSeed;

    float focusDist = abs(aCenter.z - 0.15);
    vBlur = clamp(focusDist * 0.14, 0.008, 0.34) * (1.0 - uConv * 0.65);

    // Scale gently down as droplets dive into the forming Act 02 nucleus (no abrupt pop!)
    float shrink = mix(1.0, 0.14, uConv * uConv);
    float quadR = aRadius * shrink * (1.0 + vBlur * 0.25 + vRippleGlow * 0.08);

    vec4 mvPos = mvCenter;
    mvPos.xy += position.xy * quadR;
    gl_Position = projectionMatrix * mvPos;

    vUv = position.xy;
    vAlpha = uFade * (0.68 + 0.32 * (1.0 - vBlur * 0.55));
  }
`;

const DROPLET_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;

  varying vec2 vUv;
  varying float vBlur;
  varying float vSeed;
  varying float vRippleGlow;
  varying vec2 vLightShift;
  varying float vAlpha;

  float safePow(float x, float y) {
    return pow(max(x, 0.0001), y);
  }

  // Smooth molten silk drapery folds mapped directly onto each sculpted 3D orb
  vec2 sphereSilk(vec3 n, float seed, float t) {
    float ph = seed * 6.28318;
    float spin = t * (0.24 + seed * 0.16);
    float cs = cos(spin + ph), sn = sin(spin + ph);
    vec3 p = vec3(n.x * cs - n.z * sn, n.y, n.x * sn + n.z * cs);

    // Grand sweeping S-curve liquid silk folds + crisp molten specular crease
    float w1 = sin(p.y * 3.1 + p.x * 1.9 + sin(p.z * 2.4 + t * 0.38 + ph) * 1.15);
    float w2 = cos(p.x * 3.8 - p.y * 2.5 + w1 * 1.30 - t * 0.28);
    float fold = 0.5 + 0.5 * sin(p.y * 3.6 + w2 * 1.48 + ph);
    float crease = exp(-safePow(abs(w1 * 0.65 + w2 * 0.35), 1.32) * 5.2);
    return vec2(fold, crease);
  }

  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;

    // Crisp antialiased liquid-glass edge (softens naturally with depth-of-field blur)
    float edge = smoothstep(1.0, max(0.25, 0.965 - vBlur * 0.62), r);
    float z = sqrt(max(0.001, 1.0 - r * r));
    vec3 N0 = normalize(vec3(vUv, z));

    // Perturb sphere normal with flowing molten silk creases so reflections bend like liquid mercury
    vec2 silk0 = sphereSilk(N0, vSeed, uTime);
    float eps = 0.045;
    float sx = sphereSilk(normalize(N0 + vec3(eps, 0.0, 0.0)), vSeed, uTime).x - silk0.x;
    float sy = sphereSilk(normalize(N0 + vec3(0.0, eps, 0.0)), vSeed, uTime).x - silk0.x;
    vec3 N = normalize(N0 + vec3(-sx, -sy, 0.0) * 1.65);

    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 R = reflect(-V, N);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.05 + 0.95 * safePow(1.0 - NdotV, 3.4);
    float grazing = safePow(1.0 - NdotV, 2.0);

    // 1. Studio Softbox Liquid-Silver Chrome Reflections (shared obsidian-chrome DNA with Stage 02!)
    vec3 box1Dir = normalize(vec3(-0.42 + vLightShift.x * 0.35, 0.78 + vLightShift.y * 0.25, 0.50));
    vec3 box2Dir = normalize(vec3(-0.12 + vLightShift.x * 0.40, 0.90, 0.42));
    float box1 = smoothstep(0.52, 0.94, dot(R, box1Dir));
    float box2 = smoothstep(0.84, 0.986, dot(R, box2Dir));
    float tube = exp(-((R.y - 0.30 + R.x * 0.24) * (R.y - 0.30 + R.x * 0.24)) * 28.0) * smoothstep(-0.2, 0.75, R.z);

    vec3 Lcool = normalize(vec3(-0.36 + vLightShift.x * 0.3, 0.78 + vLightShift.y * 0.2, 0.52));
    vec3 Hcool = normalize(Lcool + V);
    float specGlass = safePow(max(dot(N, Hcool), 0.0), 120.0);

    vec3 obsidian   = vec3(0.012, 0.013, 0.017);
    vec3 chromeCool = vec3(0.82, 0.86, 0.92);
    vec3 pureWhite  = vec3(0.98, 0.99, 1.0);
    vec3 deepRuby   = vec3(0.28, 0.008, 0.024);
    vec3 crimson    = vec3(0.898, 0.035, 0.125); // #E50920

    float chromeBias = smoothstep(-0.28, 0.64, N0.y - N0.x * 0.32);
    vec3 coolChrome = chromeCool * (box1 * 0.92 + tube * 0.62)
                    + pureWhite * (box2 * 1.25 + specGlass * 1.30);

    // 2. Restrained Deep Ruby -> #E50920 Crimson Subsurface (no orange/gold wash, matches Stage 02!)
    float crimsonShare = mix(0.45, 1.05, smoothstep(0.15, 0.88, vSeed));
    float lowerBay = smoothstep(0.48, -0.58, N0.y - N0.x * 0.28);
    float sssField = (silk0.x * 0.48 + silk0.y * 0.62 + grazing * 0.68) * mix(0.22, 1.0, lowerBay) * crimsonShare;
    sssField += vRippleGlow * (0.62 + silk0.y * 0.55);

    vec3 crimsonGlow = deepRuby * smoothstep(0.10, 0.52, sssField) * 1.25;
    crimsonGlow += crimson * smoothstep(0.32, 0.96, sssField) * 1.05;
    crimsonGlow += crimson * safePow(clamp((silk0.y * 0.65 + grazing * 0.52) * lowerBay * crimsonShare + vRippleGlow * 0.55, 0.0, 1.0), 2.2) * 0.85;

    vec3 Lwarm = normalize(vec3(0.54, -0.34, 0.77));
    vec3 Hwarm = normalize(Lwarm + V);
    float warmSpec = safePow(max(dot(N, Hwarm), 0.0), 42.0);
    crimsonGlow += crimson * warmSpec * 0.58 * crimsonShare;

    // Deep pitch-black obsidian body + cool silver chrome + restrained #E50920 rim
    vec3 col = obsidian;
    col += coolChrome * (0.18 + 0.96 * fresnel) * mix(0.34, 1.08, chromeBias);
    col += crimsonGlow * (0.36 + 0.64 * (1.0 - chromeBias * 0.48));

    // Subtle rim ambient shadow for sculptural weight
    col *= mix(0.54, 1.0, smoothstep(-0.85, 0.35, N0.y * 0.45 + z * 0.75));

    col *= 0.86;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(edge * vAlpha, 0.0, 0.99));
  }
`;

/* --------------------------------------------------------------------------
 * 2. RAYMARCHED 3D ORGANIC LIQUID SCULPTURE (Act 02)
 *    Physically nucleates from a molten drop (uForm 0->1) as Act 01 droplets
 *    accrete into center, erupts into glossy crimson hood + hollow chasm +
 *    dripping threads + sweeping outer streaks, then twists & splits (uSplit)
 *    directly into the two emerging Act 03 Pisces Koi fish!
 * -------------------------------------------------------------------------- */
const SCULPTURE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SCULPTURE_FRAG = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uScale;
  uniform float uForm;      // 0 = smooth molten nucleus drop -> 1 = full carved organic sculpture
  uniform float uSplit;     // 0 = unified sculpture -> 1 = twisting yin-yang split into Pisces fish
  uniform vec3 uCenter;
  uniform vec3 uCamPos;
  uniform vec2 uCursor;
  uniform float uPulse;     // click-triggered liquid tension surge
  uniform float uSteps;

  varying vec2 vUv;

  float safePow(float x, float y) { return pow(max(x, 0.0001), y); }
  mat2 rot2(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
  float gyroid(vec3 p) { return dot(sin(p), cos(p.zxy)); }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float smax(float a, float b, float k) {
    float h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) + k * h * (1.0 - h);
  }

  float mapSculpture(vec3 worldP, float t) {
    float scl = max(0.06, 1.24 * uScale);
    vec3 p = (worldP - uCenter) / scl;

    // Spin accelerates smoothly during nucleation & yin-yang split into Pisces
    float spinBoost = (1.0 - uForm) * 1.45 + uSplit * 2.65;
    p.xz = rot2(t * 0.22 + uCursor.x * 0.72 - 0.35 + spinBoost) * p.xz;
    p.yz = rot2(uCursor.y * 0.40 + 0.10 + uSplit * 0.45) * p.yz;

    // Subtle helical yin-yang twist when splitting into the two fish
    if (uSplit > 0.005) {
      p.xy = rot2(p.z * uSplit * 1.35) * p.xy;
    }

    vec3 drift = vec3(
      sin(p.y * 2.1 + t * 0.48) * 0.12,
      cos(p.x * 2.0 - t * 0.40) * 0.10,
      sin(p.z * 2.2 + t * 0.44) * 0.10
    );
    vec3 wp = p + drift;

    float r = length(p);
    float pulseR = uPulse * 0.045;
    float splitThin = uSplit * 0.26;

    // Smooth molten nucleus drop (when uForm near 0, droplets fuse into a glossy rippling liquid sphere!)
    float nucleus = r - (1.02 + 0.06 * sin(p.x * 4.0 + t) * cos(p.y * 4.0 - t));

    // 1. Smooth glossy molten crimson top hood melting into scalloped fringe
    float fringe = 0.50 + 0.20 * sin(p.x * 3.8 + t * 0.45) * cos(p.z * 3.6 - t * 0.38)
                 + 0.10 * gyroid(wp * 4.5 + t * 0.35) + uSplit * 0.42;
    float crownOuter = length(p - vec3(0.0, 0.08, 0.0)) - (1.06 + pulseR);
    float crownInner = -(length(p - vec3(0.0, -0.06, 0.0)) - (0.84 + uSplit * 0.18));
    float crown = smax(smax(crownOuter, crownInner, 0.12), -(p.y - fringe), 0.14);

    // 2. Carved mid-body horizontal splash wings + hollow central dark chasm
    vec3 shelfP = wp * vec3(2.8, 4.6, 2.8) + vec3(t * 0.28, -t * 0.42, t * 0.22);
    float gShelf = gyroid(shelfP);
    float gDetail = gyroid(wp * vec3(5.2, 6.4, 5.2) - vec3(t * 0.22, t * 0.38, -t * 0.20) + gShelf * 0.65);

    float bodyOuter = r - (1.12 + pulseR);
    float chasm = -(length((p - vec3(0.16, -0.02, 0.26)) * vec3(1.15, 1.0, 0.92)) - (0.66 + uSplit * 0.28));
    float shellVol = smax(bodyOuter, chasm, 0.16);

    float shelfThick = max(0.015, mix(0.24, 0.09, smoothstep(0.55, 1.12, r)) + smoothstep(0.1, 0.7, p.y) * 0.10 - splitThin);
    float splashWeb = (abs(gShelf + gDetail * 0.26) - shelfThick) * 0.18;
    float midBody = smax(shellVol, splashWeb, 0.065);

    // 3. Vertical dripping liquid threads inside the dark chasm
    vec3 dripP = vec3(wp.x * 8.5, wp.y * 1.4, wp.z * 8.5) + vec3(0.0, t * 0.65, 0.0);
    float dripField = (abs(gyroid(dripP)) - max(0.015, 0.16 - splitThin * 0.6)) * 0.09;
    float dripBounds = smax(length(p - vec3(0.0, 0.06, 0.05)) - 0.92, abs(p.y - 0.06) - 0.56, 0.14);
    float drips = smax(dripBounds, dripField, 0.055);

    // 4. Sweeping thin curved outer liquid streaks peeling around lower flanks
    vec3 aq = p;
    aq.xz = rot2(aq.y * 1.15 + sin(aq.x * 1.8 + t * 0.38) * 0.35) * aq.xz;
    float lat = atan(aq.y, length(aq.xz));
    float lon = atan(aq.z, aq.x);

    float streakBand = sin(lat * 13.0 + sin(lon * 2.0 + t * 0.45) * 1.45);
    float streakGap = sin(lon * 3.0 - lat * 3.5 + t * 0.35) * 0.5 + 0.5;
    float lowerMask = smoothstep(0.45, -0.35, p.y);
    float streakShell = abs(r - (1.08 + 0.11 * sin(lon * 2.0 + lat * 4.0 + t * 0.35))) - (0.028 + 0.016 * streakGap);
    float streakCarve = (abs(streakBand) - mix(0.03, 0.13, streakGap * lowerMask)) * 0.095;
    float outerStreaks = smax(smax(streakShell, streakCarve, 0.026), p.y - 0.38, 0.14);

    float carved = smin(crown, midBody, 0.11);
    carved = smin(carved, drips, 0.065);
    carved = smin(carved, outerStreaks, 0.045);

    // Physically morph from smooth molten nucleus drop -> full carved organic liquid sculpture!
    float d = mix(nucleus, carved, smoothstep(0.08, 0.92, uForm));
    return d * 0.58 * scl;
  }

  vec3 calcSculptureNormal(vec3 p, float t) {
    vec2 e = vec2(0.0032, 0.0);
    return normalize(vec3(
      mapSculpture(p + e.xyy, t) - mapSculpture(p - e.xyy, t),
      mapSculpture(p + e.yxy, t) - mapSculpture(p - e.yxy, t),
      mapSculpture(p + e.yyx, t) - mapSculpture(p - e.yyx, t)
    ));
  }

  float calcSoftShadow(vec3 ro, vec3 rd, float t) {
    float res = 1.0;
    float h = 0.06;
    for (int i = 0; i < 8; i++) {
      float d = mapSculpture(ro + rd * h, t);
      res = min(res, 7.0 * d / h);
      h += clamp(d, 0.055, 0.28);
      if (res < 0.02 || h > 2.2) break;
    }
    return clamp(res, 0.0, 1.0);
  }

  void main() {
    if (uOpacity < 0.005 || uScale < 0.04) discard;

    vec2 ndc = vUv * 2.0 - 1.0;
    float aspect = uRes.x / max(1.0, uRes.y);
    float tanHalf = tan(radians(20.0));

    vec3 target = vec3(0.28, 0.08, 0.0);
    vec3 fwd = normalize(target - uCamPos);
    vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, fwd);
    vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + up * (ndc.y * tanHalf));

    float boundR = 1.66 * uScale;
    vec3 oc = uCamPos - uCenter;
    float b = dot(oc, rd);
    float c = dot(oc, oc) - boundR * boundR;
    float disc = b * b - c;
    if (disc < 0.0) discard;

    float dist = max(0.0, -b - sqrt(disc));
    float tMax = -b + sqrt(disc);
    float t = uTime * 0.72;
    bool hit = false;

    for (int i = 0; i < 64; i++) {
      if (float(i) >= uSteps) break;
      float d = mapSculpture(uCamPos + rd * dist, t);
      if (d < 0.0018) { hit = true; break; }
      dist += max(d, 0.012);
      if (dist > tMax) break;
    }

    if (!hit) discard;

    vec3 pos = uCamPos + rd * dist;
    vec3 N = calcSculptureNormal(pos, t);
    vec3 V = -rd;
    vec3 R = reflect(rd, N);

    float ao = smoothstep(0.03, 0.96, clamp(
      (mapSculpture(pos + N * 0.06, t) / 0.06) * 0.44 +
      (mapSculpture(pos + N * 0.18, t) / 0.18) * 0.36 +
      (mapSculpture(pos + N * 0.40, t) / 0.40) * 0.20,
      0.0, 1.0
    ));

    vec3 Ltop = normalize(vec3(0.14 + uCursor.x * 0.30, 0.94, 0.32));
    vec3 Htop = normalize(Ltop + V);
    float shadow = calcSoftShadow(pos + N * 0.024, Ltop, t);

    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.04 + 0.96 * safePow(1.0 - NdotV, 3.6);
    float diffTop = max(dot(N, Ltop), 0.0);

    float localR = length(pos - uCenter) / max(0.10, 1.24 * uScale);
    float outerExpose = smoothstep(0.50, 1.14, localR);
    float specMetallic = safePow(max(dot(N, Htop), 0.0), 22.0);
    float specClearcoat = safePow(max(dot(N, Htop), 0.0), 140.0);

    vec3 Lrim = normalize(vec3(-0.82, -0.18, 0.54));
    vec3 Hrim = normalize(Lrim + V);
    float diffRim = max(dot(N, Lrim), 0.0);
    float specRim = safePow(max(dot(N, Hrim), 0.0), 42.0);

    float topCard = smoothstep(0.70, 0.92, dot(R, normalize(vec3(-0.14, 0.92, 0.36))));
    float sideCard = smoothstep(0.72, 0.94, dot(R, normalize(vec3(-0.84, 0.38, 0.38)))) * 0.78;
    float tube = exp(-((R.y - 0.28 + R.x * 0.24) * (R.y - 0.28 + R.x * 0.24)) * 24.0) * smoothstep(-0.2, 0.75, R.z);

    // Unified material palette with Stage 01 droplets & Stage 03 Pisces:
    // Glossy liquid obsidian-black + cool silver-white studio chrome + restrained #E50920 crimson!
    vec3 obsidian   = vec3(0.012, 0.013, 0.017);
    vec3 chromeCool = vec3(0.82, 0.86, 0.92);
    vec3 pureWhite  = vec3(0.98, 0.99, 1.0);
    vec3 deepRuby   = vec3(0.28, 0.008, 0.024);
    vec3 crimson    = vec3(0.898, 0.035, 0.125); // #E50920

    float litMask = (0.14 + 0.86 * shadow) * (0.20 + 0.80 * ao);
    float upperChrome = smoothstep(-0.22, 0.62, N.y - N.x * 0.26);
    float lowerCrimson = smoothstep(0.55, -0.52, N.y - N.x * 0.22);

    vec3 col = obsidian;
    // 1. Liquid obsidian-chrome silver studio reflections across the top hood & curved wet ridges
    col += chromeCool * (topCard * 0.95 * (0.28 + 0.72 * shadow) + sideCard * 0.65 + tube * 0.42 + specMetallic * 0.48 * litMask) * (0.45 + 0.55 * upperChrome) * ao;
    col += chromeCool * fresnel * 0.62 * upperChrome * ao;
    col += pureWhite * (topCard * 0.85 * (0.30 + 0.70 * shadow) + specClearcoat * 1.75 * litMask) * ao;

    // 2. Restrained deep ruby -> #E50920 crimson tucked into grazing edges, lower flanks & sculpted tendrils
    col += deepRuby * (diffTop * 0.55 * litMask + diffRim * 0.45 * ao) * (0.35 + 0.65 * outerExpose);
    col += crimson * (fresnel * 0.62 + specRim * 0.52 * ao) * mix(0.28, 1.0, lowerCrimson) * (0.40 + 0.60 * outerExpose) * (1.0 + uPulse * 0.75 + uSplit * 0.55);
    col += crimson * safePow(1.0 - NdotV, 2.8) * (0.42 + uPulse * 0.65 + uSplit * 0.55) * outerExpose;

    // Brighten cool silver glass edges subtly as translucent Pisces silk awakens during split
    col += pureWhite * fresnel * uSplit * 0.55;

    col *= 0.86;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
  }
`;

/* --------------------------------------------------------------------------
 * 3. LIVING 3D TRANSLUCENT LIQUID-GLASS PISCES KOI PAIR (Act 03)
 *    Replaces Galaxy: two sculpted 3D lofted koi bodies with delicate glass
 *    scales, internal #E50920 crimson core & stardust, merged 6-fin billowing
 *    ribbed silk veil meshes per fish, autonomous yin-yang swimming, delayed
 *    cursor following, and physical emergence out of Stage 02's liquid split!
 * -------------------------------------------------------------------------- */
const KOI_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNorm;
  varying vec2 vUv;

  void main() {
    vWorldPos = position;
    vNorm = normalize(normal);
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const KOI_BODY_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uFishId;   // 0 = Obsidian-Crimson Glass Koi, 1 = Pearlescent Silver Glass Koi
  uniform float uFlourish;
  uniform float uOpacity;
  uniform vec3 uCamPos;

  varying vec3 vWorldPos;
  varying vec3 vNorm;
  varying vec2 vUv;

  float safePow(float x, float y) { return pow(max(x, 0.0001), y); }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float koiScales(vec2 uv) {
    vec2 sc = vec2(uv.x * 26.0, uv.y * 16.0);
    float row = floor(sc.x);
    sc.y += mod(row, 2.0) * 0.5;
    vec2 f = fract(sc) - 0.5;
    float d = length(vec2(f.x * 1.15, f.y));
    float rim = smoothstep(0.46, 0.34, d) * smoothstep(0.20, 0.43, d);
    float mask = smoothstep(0.14, 0.26, uv.x) * smoothstep(0.98, 0.72, uv.x);
    return rim * mask;
  }

  void main() {
    if (uOpacity < 0.004) discard;

    vec3 N = normalize(vNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(uCamPos - vWorldPos);
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);

    float fresnel = safePow(1.0 - NdotV, 2.15);
    float tightRim = safePow(1.0 - NdotV, 4.2);

    vec3 L1 = normalize(vec3(-0.35, 0.65, 0.75));
    vec3 H1 = normalize(L1 + V);
    float specBroad = safePow(max(dot(N, H1), 0.0), 22.0);
    float specGlass = safePow(max(dot(N, H1), 0.0), 110.0);

    float scales = koiScales(vUv);

    float chestHeart = exp(-((vUv.x - 0.30) * (vUv.x - 0.30)) * 22.0);
    float spineFlow = 0.5 + 0.5 * sin(vUv.x * 14.0 - uTime * 2.4 + vUv.y * 6.2831);
    float internalNebula = (chestHeart * 1.15 + spineFlow * 0.35 * smoothstep(0.95, 0.15, vUv.x)) * (0.45 + 0.55 * NdotV);

    vec2 cell = floor(vec2(vUv.x * 30.0, vUv.y * 18.0));
    vec2 cf = fract(vec2(vUv.x * 30.0, vUv.y * 18.0)) - 0.5;
    float rnd = hash21(cell + uFishId * 17.3);
    float star = step(0.86, rnd) * exp(-dot(cf, cf) * 32.0) * (0.55 + 0.45 * sin(uTime * 3.8 + rnd * 24.0));

    float eyL = length((vUv - vec2(0.085, 0.22)) * vec2(1.0, 2.2));
    float eyR = length((vUv - vec2(0.085, 0.78)) * vec2(1.0, 2.2));
    float eyeDot = smoothstep(0.042, 0.018, min(eyL, eyR));

    vec3 obsidian = vec3(0.022, 0.023, 0.032);
    vec3 silverGlass = vec3(0.86, 0.90, 0.96);
    vec3 pureWhite = vec3(0.98, 0.99, 1.0);
    vec3 crimson = vec3(0.92, 0.04, 0.13);
    vec3 roseEmber = vec3(1.0, 0.38, 0.28);

    vec3 col = obsidian;
    if (uFishId < 0.5) {
      col += silverGlass * (fresnel * 0.92 + scales * 0.24 + specBroad * 0.36);
      col += pureWhite * (tightRim * 0.85 + specGlass * 1.25);
      col += mix(crimson, roseEmber, chestHeart * 0.65) * internalNebula * (1.20 + uFlourish * 0.90);
      col += mix(crimson, pureWhite, 0.45) * star * 1.3;
    } else {
      col += silverGlass * (0.14 + fresnel * 1.12 + scales * 0.34 + specBroad * 0.48);
      col += pureWhite * (tightRim * 1.08 + specGlass * 1.42);
      col += mix(crimson, roseEmber, 0.55) * internalNebula * (0.68 + uFlourish * 0.82);
      col += mix(pureWhite, crimson, step(0.92, rnd)) * star * 1.4;
    }

    col += pureWhite * exp(-vUv.x * 11.0) * 0.32;
    col = mix(col, vec3(0.01, 0.01, 0.015) + pureWhite * specGlass * 0.75, eyeDot * 0.82);

    // Calibrated for COMPOSITE_FRAG optical bloom + ACES
    col *= 0.84;
    float alpha = clamp((0.20 + fresnel * 0.72 + internalNebula * 0.35 + scales * 0.16 + specGlass * 0.42) * uOpacity, 0.0, 0.95);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
  }
`;

const KOI_FIN_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uFishId;
  uniform float uFlourish;
  uniform float uOpacity;
  uniform vec3 uCamPos;

  varying vec3 vWorldPos;
  varying vec3 vNorm;
  varying vec2 vUv;

  float safePow(float x, float y) { return pow(max(x, 0.0001), y); }
  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    if (uOpacity < 0.004) discard;

    vec3 N = normalize(vNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(uCamPos - vWorldPos);
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);

    float foldGlow = safePow(1.0 - NdotV, 1.65);

    float rayWave = sin(vUv.y * 78.0 + sin(vUv.x * 5.0 - uTime * 1.4) * 1.2);
    float rays = safePow(0.5 + 0.5 * rayWave, 3.2);
    float fineRays = safePow(0.5 + 0.5 * sin(vUv.y * 160.0 + vUv.x * 4.0), 4.0) * 0.45;

    float leadEdge = exp(-vUv.y * 14.0) + exp(-(1.0 - vUv.y) * 18.0) * 0.55;
    float ruffledEdge = 0.86 + 0.14 * sin(vUv.y * 28.0 + uTime * 1.2);
    float tipFade = smoothstep(ruffledEdge, 0.12, vUv.x);
    float rootFade = smoothstep(0.0, 0.10, vUv.x);

    vec2 cell = floor(vec2(vUv.x * 20.0, vUv.y * 14.0));
    vec2 cf = fract(vec2(vUv.x * 20.0, vUv.y * 14.0)) - 0.5;
    float rnd = hash21(cell + uFishId * 31.1);
    float dust = step(0.84, rnd) * exp(-dot(cf, cf) * 28.0) * (0.5 + 0.5 * sin(uTime * 3.4 + rnd * 22.0));

    vec3 silverSilk = vec3(0.84, 0.89, 0.96);
    vec3 pureWhite  = vec3(0.99, 0.995, 1.0);
    vec3 crimson    = vec3(0.92, 0.04, 0.13);
    vec3 roseGlow   = vec3(1.0, 0.42, 0.34);

    float veilBand = smoothstep(0.08, 0.62, vUv.x) * smoothstep(0.98, 0.32, vUv.x);
    vec3 baseCol;
    if (uFishId < 0.5) {
      baseCol = mix(silverSilk * 0.68, crimson * 1.18, 0.38 + veilBand * 0.42);
      baseCol += roseGlow * (rays * 0.52 + dust * 1.55) * (0.72 + uFlourish * 0.85);
      baseCol += pureWhite * (leadEdge * 0.68 + foldGlow * 0.72 + fineRays * 0.42);
    } else {
      baseCol = mix(silverSilk * 0.88, pureWhite, 0.30 + foldGlow * 0.42);
      baseCol += mix(pureWhite, crimson, 0.30 + uFlourish * 0.35) * (rays * 0.52 + dust * 1.45);
      baseCol += pureWhite * (leadEdge * 0.82 + foldGlow * 0.85 + fineRays * 0.45);
    }

    float alpha = (0.08 + rays * 0.22 + fineRays * 0.13 + foldGlow * 0.34 + leadEdge * 0.30 + dust * 0.50)
                * tipFade * rootFade * uOpacity;
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(clamp(baseCol * 0.78, 0.0, 1.0), clamp(alpha, 0.0, 0.82));
  }
`;

const WAKE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aRed;

  uniform float uPixelRatio;
  uniform float uGlobalAlpha;

  varying float vAlpha;
  varying float vRed;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aSize * 6.4 * uPixelRatio) / dist, 1.2, 18.0 * uPixelRatio);
    vAlpha = aAlpha * uGlobalAlpha;
    vRed = aRed;
  }
`;

const WAKE_FRAG = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vRed;

  void main() {
    if (vAlpha < 0.004) discard;
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float g = exp(-r2 * 5.2);
    vec3 c = mix(vec3(0.95, 0.96, 1.0), vec3(0.94, 0.06, 0.16), vRed);
    gl_FragColor = vec4(c, g * vAlpha);
  }
`;

/* --------------------------------------------------------------------------
 * 4. 2-PASS GAUSSIAN BLOOM & ACES FILM COMPOSITE
 * -------------------------------------------------------------------------- */
const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BLUR_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uStep;
  varying vec2 vUv;

  void main() {
    vec4 sum = texture2D(uTex, vUv) * 0.227027;
    sum += texture2D(uTex, vUv + uStep * 1.384615) * 0.316216;
    sum += texture2D(uTex, vUv - uStep * 1.384615) * 0.316216;
    sum += texture2D(uTex, vUv + uStep * 3.230769) * 0.070270;
    sum += texture2D(uTex, vUv - uStep * 3.230769) * 0.070270;
    gl_FragColor = sum;
  }
`;

const COMPOSITE_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uSharp;
  uniform sampler2D uHaze;
  uniform float uTime;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 sharp = texture2D(uSharp, vUv).rgb;
    vec3 haze = texture2D(uHaze, vUv).rgb;
    vec3 col = sharp + haze * 0.52;

    vec2 c = vUv - 0.5;
    col *= 1.0 - dot(c, c) * 0.34;
    col += (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.015;

    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

/**
 * HeroCanvas — 3-Act Monochrome + Crimson (#050506 / #F2F2F2 / #E50920) Experience:
 * 01 · LIQUID    : ~165 sleek molten obsidian-chrome & #E50920 droplets with 3D click ripples
 * 02 · SCULPTURE : Droplets spiral into center & nucleate into ONE 3D Organic Crimson Liquid Sculpture
 * 03 · PISCES    : Sculpture twists & splits into TWO living translucent liquid-glass Pisces Koi fish
 */
export function HeroCanvas({ progressRef, exitProgressRef, visibleRef }: HeroCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth <= 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    const initW = Math.max(1, host.clientWidth);
    const initH = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor(0x090909, 1);
    host.appendChild(renderer.domElement);

    const rtOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
    };
    const rtSharp = new THREE.WebGLRenderTarget(Math.round(initW * dpr), Math.round(initH * dpr), rtOpts);
    const hazeW = Math.max(1, Math.round((initW * dpr) / 3));
    const hazeH = Math.max(1, Math.round((initH * dpr) / 3));
    const rtBlurA = new THREE.WebGLRenderTarget(hazeW, hazeH, rtOpts);
    const rtBlurB = new THREE.WebGLRenderTarget(hazeW, hazeH, rtOpts);

    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const blurMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: { uTex: { value: null }, uStep: { value: new THREE.Vector2(1 / hazeW, 0) } },
      depthTest: false,
      depthWrite: false,
    });
    const compositeMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: COMPOSITE_FRAG,
      uniforms: { uSharp: { value: rtSharp.texture }, uHaze: { value: rtBlurB.texture }, uTime: { value: 0 } },
      depthTest: false,
      depthWrite: false,
    });
    const postQuad = new THREE.Mesh(quadGeo, blurMat);
    postScene.add(postQuad);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 60);
    camera.position.set(0, 0.22, 6.4);

    let seed = 791943;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

    // -----------------------------------------------------------------------
    // 1. ~165 SLEEK MOLTEN OBSIDIAN-CHROME & CRIMSON LIQUID DROPLETS (Act 01)
    //    Balanced density & refined droplet scale (no huge bowling balls, ~8.5x
    //    lighter than 1,400 sprites -> silky 60fps with clean depth-of-field!)
    // -----------------------------------------------------------------------
    const COUNT = isMobile ? 96 : 165;
    const basePos = new Float32Array(COUNT * 3);
    const planetTargets = new Float32Array(COUNT * 3);
    const curPos = new Float32Array(COUNT * 3);
    const curVel = new Float32Array(COUNT * 3);
    const radii = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT * 2);

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      // Graceful 3-tier droplet sizing: sleek focal beads (0.12-0.18), mid (0.06-0.115), fine (0.024-0.058)
      const rad =
        i < 16
          ? 0.12 + rnd() * 0.062
          : i < 78
            ? 0.058 + rnd() * 0.058
            : 0.024 + rnd() * 0.034;

      let bx = 0, by = 0, bz = 0;
      for (let attempt = 0; attempt < 14; attempt++) {
        const u = rnd();
        const theta = rnd() * Math.PI * 2;
        const phi = Math.acos(2 * rnd() - 1);
        const r = 0.28 + Math.pow(u, 0.66) * 3.45;
        bx = Math.sin(phi) * Math.cos(theta) * r * 1.18 + 0.56;
        by = Math.sin(phi) * Math.sin(theta) * r * 0.82 + 0.04;
        bz = Math.cos(phi) * r * 0.85 - 0.25;

        let clear = true;
        for (let j = 0; j < Math.min(i, 48); j++) {
          const dx = bx - basePos[j * 3];
          const dy = by - basePos[j * 3 + 1];
          const dz = bz - basePos[j * 3 + 2];
          const minGap = (rad + radii[j]) * 1.35;
          if (dx * dx + dy * dy + dz * dz < minGap * minGap) {
            clear = false;
            break;
          }
        }
        if (clear) break;
      }

      basePos[i3] = bx; basePos[i3 + 1] = by; basePos[i3 + 2] = bz;
      curPos[i3] = bx; curPos[i3 + 1] = by; curPos[i3 + 2] = bz;

      // Dive directly into the exact forming nucleus center so droplets physically feed Stage 02!
      const tTheta = rnd() * Math.PI * 2;
      const tPhi = Math.acos(2 * rnd() - 1);
      const pr = 0.08 + rnd() * 0.28;
      planetTargets[i3]     = Math.sin(tPhi) * Math.cos(tTheta) * pr + 0.42;
      planetTargets[i3 + 1] = Math.sin(tPhi) * Math.sin(tTheta) * pr + 0.08;
      planetTargets[i3 + 2] = Math.cos(tPhi) * pr;

      radii[i] = rad;
      seeds[i] = rnd();
      phases[i * 2] = rnd() * Math.PI * 2;
      phases[i * 2 + 1] = 0.24 + rnd() * 0.40;
    }

    // Instanced billboard quads (only COUNT quads total!) sorted back-to-front each frame
    const baseQuad = new THREE.PlaneGeometry(2, 2);
    const dropletGeo = new THREE.InstancedBufferGeometry();
    dropletGeo.index = baseQuad.index;
    dropletGeo.attributes.position = baseQuad.attributes.position;
    dropletGeo.instanceCount = COUNT;

    const sortedCenters = new Float32Array(COUNT * 3);
    const sortedRadii = new Float32Array(COUNT);
    const sortedSeeds = new Float32Array(COUNT);
    const order = Array.from({ length: COUNT }, (_, i) => i);

    const centerAttr = new THREE.InstancedBufferAttribute(sortedCenters, 3);
    const radiusAttr = new THREE.InstancedBufferAttribute(sortedRadii, 1);
    const seedAttr = new THREE.InstancedBufferAttribute(sortedSeeds, 1);
    dropletGeo.setAttribute("aCenter", centerAttr);
    dropletGeo.setAttribute("aRadius", radiusAttr);
    dropletGeo.setAttribute("aSeed", seedAttr);

    const clickRipple = { x: 0.55, y: 0.06, age: 99, active: false };
    const rippleVec = new THREE.Vector4(0.55, 0.06, 0, 0);

    const dropletMat = new THREE.ShaderMaterial({
      vertexShader: DROPLET_VERT,
      fragmentShader: DROPLET_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uRipple: { value: rippleVec },
        uConv: { value: 0 },
        uFade: { value: 1 },
      },
    });
    const dropletMesh = new THREE.Mesh(dropletGeo, dropletMat);
    dropletMesh.frustumCulled = false;
    dropletMesh.renderOrder = 2;
    scene.add(dropletMesh);

    // -----------------------------------------------------------------------
    // 2. RAYMARCHED 3D ORGANIC LIQUID SCULPTURE (Act 02)
    // -----------------------------------------------------------------------
    const sculptureGeo = new THREE.PlaneGeometry(2, 2);
    const sculptureMat = new THREE.ShaderMaterial({
      vertexShader: SCULPTURE_VERT,
      fragmentShader: SCULPTURE_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(initW * dpr, initH * dpr) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uScale: { value: 0.08 },
        uForm: { value: 0 },
        uSplit: { value: 0 },
        uCenter: { value: new THREE.Vector3(0.42, 0.08, 0) },
        uCamPos: { value: new THREE.Vector3(0, 0.22, 6.4) },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
        uSteps: { value: isMobile ? 46 : 64 },
      },
    });
    const sculptureMesh = new THREE.Mesh(sculptureGeo, sculptureMat);
    sculptureMesh.frustumCulled = false;
    sculptureMesh.renderOrder = 3;
    scene.add(sculptureMesh);

    // -----------------------------------------------------------------------
    // 3. LIVING 3D TRANSLUCENT LIQUID-GLASS PISCES KOI PAIR (Act 03)
    //    Each fish = 1 live-deformed 3D lofted body mesh + 1 merged 6-fin silk
    //    veil mesh (2 pectorals + dorsal + 3-lobe split billowing tail).
    // -----------------------------------------------------------------------
    const SPINE_N = 32;
    const RAD_N = 18;
    const BODY_VERTS = SPINE_N * (RAD_N + 1);
    const FIN_U = 16;
    const FIN_V = 9;
    const FIN_PARTS = 6; // 2 pectorals + 1 dorsal + 3 split veil tail lobes
    const FIN_PART_VERTS = FIN_U * (FIN_V + 1);
    const FIN_TOTAL_VERTS = FIN_PARTS * FIN_PART_VERTS;

    const buildGridIndices = (rows: number, cols: number, partCount: number) => {
      const perPart = (rows - 1) * cols * 6;
      const vertsPerPart = rows * (cols + 1);
      const out = new Uint16Array(perPart * partCount);
      let k = 0;
      for (let part = 0; part < partCount; part++) {
        const base = part * vertsPerPart;
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < cols; c++) {
            const a = base + r * (cols + 1) + c;
            const b = a + 1;
            const d = base + (r + 1) * (cols + 1) + c;
            const e = d + 1;
            out[k++] = a; out[k++] = d; out[k++] = b;
            out[k++] = b; out[k++] = d; out[k++] = e;
          }
        }
      }
      return out;
    };

    const koiHalfW = (u: number) => {
      if (u < 0.22) {
        const s = u / 0.22;
        return 0.015 + Math.pow(Math.sin(s * Math.PI * 0.5), 0.72) * 0.205;
      }
      const s = (u - 0.22) / 0.78;
      return 0.022 + 0.198 * Math.pow(1.0 - s, 1.55);
    };
    const koiHalfH = (u: number) => {
      if (u < 0.24) {
        const s = u / 0.24;
        return 0.014 + Math.pow(Math.sin(s * Math.PI * 0.5), 0.80) * 0.165;
      }
      const s = (u - 0.24) / 0.76;
      return 0.020 + 0.159 * Math.pow(1.0 - s, 1.48);
    };
    const angleDiff = (a: number, b: number) => {
      let d = b - a;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return d;
    };

    type SpinePt = { x: number; y: number; z: number };
    type SpineFrame = { tx: number; ty: number; tz: number; rx: number; ry: number; rz: number; ux: number; uy: number; uz: number };
    type KoiRig = {
      id: number;
      baseScale: number;
      lag: number;
      x: number;
      y: number;
      z: number;
      heading: number;
      bank: number;
      speed: number;
      phase: number;
      turnRate: number;
      pts: SpinePt[];
      frames: SpineFrame[];
      bodyGeo: THREE.BufferGeometry;
      bodyMat: THREE.ShaderMaterial;
      bodyMesh: THREE.Mesh;
      bodyPos: Float32Array;
      bodyNorm: Float32Array;
      finGeo: THREE.BufferGeometry;
      finMat: THREE.ShaderMaterial;
      finMesh: THREE.Mesh;
      finPos: Float32Array;
      finNorm: Float32Array;
    };

    const bodyIndices = buildGridIndices(SPINE_N, RAD_N, 1);
    const finIndices = buildGridIndices(FIN_U, FIN_V, FIN_PARTS);

    const buildBodyUvs = () => {
      const uvs = new Float32Array(BODY_VERTS * 2);
      let k = 0;
      for (let i = 0; i < SPINE_N; i++) {
        const u = i / (SPINE_N - 1);
        for (let j = 0; j <= RAD_N; j++) {
          uvs[k++] = u;
          uvs[k++] = j / RAD_N;
        }
      }
      return uvs;
    };
    const buildFinUvs = () => {
      const uvs = new Float32Array(FIN_TOTAL_VERTS * 2);
      let k = 0;
      for (let p = 0; p < FIN_PARTS; p++) {
        for (let iu = 0; iu < FIN_U; iu++) {
          const u = iu / (FIN_U - 1);
          for (let iv = 0; iv <= FIN_V; iv++) {
            uvs[k++] = u;
            uvs[k++] = iv / FIN_V;
          }
        }
      }
      return uvs;
    };
    const sharedBodyUvs = buildBodyUvs();
    const sharedFinUvs = buildFinUvs();

    const createKoiRig = (id: number, startAng: number, baseScale: number, lag: number): KoiRig => {
      const cx = 0.42 + Math.cos(startAng) * 0.35;
      const cy = 0.08 + Math.sin(startAng) * 0.30;
      const cz = id === 0 ? 0.14 : -0.14;
      const pts: SpinePt[] = Array.from({ length: SPINE_N }, (_, i) => ({
        x: cx - i * 0.04,
        y: cy,
        z: cz,
      }));
      const frames: SpineFrame[] = Array.from({ length: SPINE_N }, () => ({
        tx: 1, ty: 0, tz: 0, rx: 0, ry: 1, rz: 0, ux: 0, uy: 0, uz: 1,
      }));

      const bodyPos = new Float32Array(BODY_VERTS * 3);
      const bodyNorm = new Float32Array(BODY_VERTS * 3);
      const bodyGeo = new THREE.BufferGeometry();
      bodyGeo.setAttribute("position", new THREE.BufferAttribute(bodyPos, 3));
      bodyGeo.setAttribute("normal", new THREE.BufferAttribute(bodyNorm, 3));
      bodyGeo.setAttribute("uv", new THREE.BufferAttribute(sharedBodyUvs, 2));
      bodyGeo.setIndex(new THREE.BufferAttribute(bodyIndices, 1));

      const bodyMat = new THREE.ShaderMaterial({
        vertexShader: KOI_VERT,
        fragmentShader: KOI_BODY_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uFishId: { value: id },
          uFlourish: { value: 0 },
          uOpacity: { value: 0 },
          uCamPos: { value: new THREE.Vector3(0, 0.22, 6.4) },
        },
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.frustumCulled = false;
      bodyMesh.visible = false;
      bodyMesh.renderOrder = 5;
      scene.add(bodyMesh);

      const finPos = new Float32Array(FIN_TOTAL_VERTS * 3);
      const finNorm = new Float32Array(FIN_TOTAL_VERTS * 3);
      const finGeo = new THREE.BufferGeometry();
      finGeo.setAttribute("position", new THREE.BufferAttribute(finPos, 3));
      finGeo.setAttribute("normal", new THREE.BufferAttribute(finNorm, 3));
      finGeo.setAttribute("uv", new THREE.BufferAttribute(sharedFinUvs, 2));
      finGeo.setIndex(new THREE.BufferAttribute(finIndices, 1));

      const finMat = new THREE.ShaderMaterial({
        vertexShader: KOI_VERT,
        fragmentShader: KOI_FIN_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uFishId: { value: id },
          uFlourish: { value: 0 },
          uOpacity: { value: 0 },
          uCamPos: { value: new THREE.Vector3(0, 0.22, 6.4) },
        },
      });
      const finMesh = new THREE.Mesh(finGeo, finMat);
      finMesh.frustumCulled = false;
      finMesh.visible = false;
      finMesh.renderOrder = 4;
      scene.add(finMesh);

      return {
        id, baseScale, lag,
        x: cx, y: cy, z: cz,
        heading: startAng + Math.PI * 0.5,
        bank: 0,
        speed: 1.05,
        phase: id * 2.7,
        turnRate: 0,
        pts, frames,
        bodyGeo, bodyMat, bodyMesh, bodyPos, bodyNorm,
        finGeo, finMat, finMesh, finPos, finNorm,
      };
    };

    const koiPair: KoiRig[] = [
      createKoiRig(0, 0.25, isMobile ? 0.88 : 1.06, 1.0),
      createKoiRig(1, 0.25 + Math.PI, isMobile ? 0.78 : 0.94, 0.72),
    ];

    // Ambient distant dust + Pisces tail stardust wake particles
    const STAR_BG = isMobile ? 45 : 80;
    const WAKE_N = isMobile ? 80 : 140;
    const TOTAL_WAKE = STAR_BG + WAKE_N;
    const wakePos = new Float32Array(TOTAL_WAKE * 3);
    const wakeSize = new Float32Array(TOTAL_WAKE);
    const wakeAlpha = new Float32Array(TOTAL_WAKE);
    const wakeRed = new Float32Array(TOTAL_WAKE);
    const wakeLife = new Float32Array(WAKE_N);
    const wakeVel = new Float32Array(WAKE_N * 3);
    let wakeCursor = 0;

    for (let i = 0; i < STAR_BG; i++) {
      wakePos[i * 3 + 0] = (rnd() - 0.5) * 11.5;
      wakePos[i * 3 + 1] = (rnd() - 0.5) * 6.5;
      wakePos[i * 3 + 2] = -2.4 - rnd() * 3.8;
      wakeSize[i] = 1.1 + rnd() * 2.0;
      wakeAlpha[i] = 0.16 + rnd() * 0.36;
      wakeRed[i] = rnd() > 0.82 ? 1.0 : 0.0;
    }

    const wakeGeo = new THREE.BufferGeometry();
    const wakePosAttr = new THREE.BufferAttribute(wakePos, 3);
    const wakeSizeAttr = new THREE.BufferAttribute(wakeSize, 1);
    const wakeAlphaAttr = new THREE.BufferAttribute(wakeAlpha, 1);
    const wakeRedAttr = new THREE.BufferAttribute(wakeRed, 1);
    wakeGeo.setAttribute("position", wakePosAttr);
    wakeGeo.setAttribute("aSize", wakeSizeAttr);
    wakeGeo.setAttribute("aAlpha", wakeAlphaAttr);
    wakeGeo.setAttribute("aRed", wakeRedAttr);

    const wakeMat = new THREE.ShaderMaterial({
      vertexShader: WAKE_VERT,
      fragmentShader: WAKE_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: dpr },
        uGlobalAlpha: { value: 0 },
      },
    });
    const wakePoints = new THREE.Points(wakeGeo, wakeMat);
    wakePoints.frustumCulled = false;
    wakePoints.visible = false;
    wakePoints.renderOrder = 3;
    scene.add(wakePoints);

    // Pointer + click ripple (Act 01), sculpture surge (Act 02), & Pisces flourish (Act 03)
    let pulseAge = 99;
    const ptr = { tx: 0.12, ty: 0.02, x: 0.12, y: 0.02, active: false, idle: 99 };
    const onPointerMove = (e: PointerEvent) => {
      if (!visibleRef.current) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      ptr.tx = (e.clientX / w) * 2 - 1;
      ptr.ty = -((e.clientY / h) * 2 - 1);
      ptr.active = true;
      ptr.idle = 0;
    };
    const onPointerLeave = () => {
      ptr.active = false;
      ptr.tx = 0.12;
      ptr.ty = 0.02;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!visibleRef.current || (exitProgressRef.current ?? 0) > 0.35 || reducedMotion) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest("a, button, summary")) return;

      pulseAge = 0;

      if (dropletMesh.visible) {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const nx = (e.clientX / w) * 2 - 1;
        const ny = -((e.clientY / h) * 2 - 1);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;
        clickRipple.x = nx * halfW * 0.85 + 0.28;
        clickRipple.y = ny * halfH * 0.85 + 0.08;
        clickRipple.age = 0;
        clickRipple.active = true;
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const onResize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const rw = Math.max(1, Math.round(w * dpr));
      const rh = Math.max(1, Math.round(h * dpr));
      rtSharp.setSize(rw, rh);
      rtBlurA.setSize(Math.max(1, Math.round(rw / 3)), Math.max(1, Math.round(rh / 3)));
      rtBlurB.setSize(Math.max(1, Math.round(rw / 3)), Math.max(1, Math.round(rh / 3)));
      sculptureMat.uniforms.uRes.value.set(rw, rh);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const updateKoiMesh = (f: KoiRig, liveScale: number, finUnfurl: number) => {
      // 1. Live 3D lofted koi body vertices & normals
      let bp = 0;
      for (let i = 0; i < SPINE_N; i++) {
        const u = i / (SPINE_N - 1);
        const p = f.pts[i];
        const fr = f.frames[i];
        const hw = koiHalfW(u) * liveScale;
        const hh = koiHalfH(u) * liveScale;
        for (let j = 0; j <= RAD_N; j++) {
          const ang = (j / RAD_N) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const xOff = ca * hw;
          const yOff = sa * hh * (sa > 0 ? 1.08 : 0.92);

          f.bodyPos[bp] = p.x + fr.rx * xOff + fr.ux * yOff;
          f.bodyPos[bp + 1] = p.y + fr.ry * xOff + fr.uy * yOff;
          f.bodyPos[bp + 2] = p.z + fr.rz * xOff + fr.uz * yOff;

          const nx = fr.rx * (ca / (hw + 0.001)) + fr.ux * (sa / (hh + 0.001));
          const ny = fr.ry * (ca / (hw + 0.001)) + fr.uy * (sa / (hh + 0.001));
          const nz = fr.rz * (ca / (hw + 0.001)) + fr.uz * (sa / (hh + 0.001));
          const nl = 1 / (Math.hypot(nx, ny, nz) + 0.0001);
          f.bodyNorm[bp] = nx * nl;
          f.bodyNorm[bp + 1] = ny * nl;
          f.bodyNorm[bp + 2] = nz * nl;
          bp += 3;
        }
      }
      (f.bodyGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (f.bodyGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;

      // 2. Merged 6-fin silk veil geometry (2 butterfly pectorals + 1 dorsal + 3-lobe flowing veil tail)
      let fp = 0;
      const sc = liveScale;
      const unfurl = Math.max(0.05, finUnfurl);

      // Parts 0 & 1: Left & Right Butterfly Pectoral Wings
      for (const side of [-1, 1]) {
        for (let iu = 0; iu < FIN_U; iu++) {
          const u = iu / (FIN_U - 1);
          for (let iv = 0; iv <= FIN_V; iv++) {
            const v = iv / FIN_V;
            const spineIdx = Math.round(5 + v * 5);
            const p = f.pts[spineIdx], fr = f.frames[spineIdx];
            const hw = koiHalfW(spineIdx / (SPINE_N - 1)) * sc * 0.85;
            const wingLen = (0.64 * Math.sin(0.28 + v * 2.35)) * sc * unfurl;
            const sweepBack = (-0.28 - v * 0.72) * u * wingLen;
            const reachOut = (0.95 - v * 0.35) * u * wingLen * side;
            const billow = Math.sin(f.phase * 0.85 - u * 3.8 + v * 2.2 + side) * (0.14 * u * u) * sc * unfurl;
            f.finPos[fp] = p.x + fr.rx * (hw * side + reachOut) + fr.tx * sweepBack + fr.ux * (billow - 0.04 * u);
            f.finPos[fp + 1] = p.y + fr.ry * (hw * side + reachOut) + fr.ty * sweepBack + fr.uy * (billow - 0.04 * u);
            f.finPos[fp + 2] = p.z + fr.rz * (hw * side + reachOut) + fr.tz * sweepBack + fr.uz * (billow - 0.04 * u);
            f.finNorm[fp] = fr.ux + fr.rx * 0.25 * side;
            f.finNorm[fp + 1] = fr.uy + fr.ry * 0.25 * side;
            f.finNorm[fp + 2] = fr.uz + fr.rz * 0.25 * side;
            fp += 3;
          }
        }
      }

      // Part 2: Tall Flowing Dorsal Veil
      for (let iu = 0; iu < FIN_U; iu++) {
        const u = iu / (FIN_U - 1);
        for (let iv = 0; iv <= FIN_V; iv++) {
          const v = iv / FIN_V;
          const fi = 7 + v * 18;
          const i0 = Math.floor(fi), i1 = Math.min(SPINE_N - 1, i0 + 1), frt = fi - i0;
          const p0 = f.pts[i0], p1 = f.pts[i1], fr = f.frames[i0];
          const bx = p0.x + (p1.x - p0.x) * frt;
          const by = p0.y + (p1.y - p0.y) * frt;
          const bz = p0.z + (p1.z - p0.z) * frt;
          const arch = Math.sin(v * Math.PI) * 0.38 * sc * unfurl;
          const sway = Math.sin(f.phase - fi * 0.34 - u * 2.8) * (0.20 * u) * sc * unfurl;
          const backTrail = -u * 0.24 * sc * unfurl;
          const hRoot = koiHalfH(fi / SPINE_N) * sc * 0.8;
          f.finPos[fp] = bx + fr.ux * (hRoot + u * arch) + fr.rx * sway + fr.tx * backTrail;
          f.finPos[fp + 1] = by + fr.uy * (hRoot + u * arch) + fr.ry * sway + fr.ty * backTrail;
          f.finPos[fp + 2] = bz + fr.uz * (hRoot + u * arch) + fr.rz * sway + fr.tz * backTrail;
          f.finNorm[fp] = fr.rx + fr.ux * 0.2;
          f.finNorm[fp + 1] = fr.ry + fr.uy * 0.2;
          f.finNorm[fp + 2] = fr.rz + fr.uz * 0.2;
          fp += 3;
        }
      }

      // Parts 3, 4, 5: Lush 3-Lobe Split Billowing Veil Tail
      const tailBase = f.pts[SPINE_N - 1];
      const tailFr = f.frames[SPINE_N - 1];
      const lobes = [
        { spreadSign: 1.0, len: 1.48 * sc * unfurl, width: 0.56 * sc * unfurl, phaseOff: 0.0, zLift: 0.14 * sc },
        { spreadSign: -1.0, len: 1.42 * sc * unfurl, width: 0.52 * sc * unfurl, phaseOff: 1.35, zLift: -0.14 * sc },
        { spreadSign: 0.0, len: 1.65 * sc * unfurl, width: 0.36 * sc * unfurl, phaseOff: 2.5, zLift: 0.0 },
      ];
      for (const lb of lobes) {
        for (let iu = 0; iu < FIN_U; iu++) {
          const u = iu / (FIN_U - 1);
          const dist = u * lb.len;
          const sWave = Math.sin(f.phase - 7.8 - u * 4.8 + lb.phaseOff) * (0.34 * u * u) * sc * unfurl;
          for (let iv = 0; iv <= FIN_V; iv++) {
            const fan = (iv / FIN_V - 0.5) * 2.0;
            const zWave = Math.cos(f.phase * 0.72 - u * 3.9 + lb.phaseOff + fan * 1.4) * (0.20 * u * u) * sc * unfurl;
            const lateral = lb.spreadSign * Math.pow(u, 1.15) * 0.38 * sc * unfurl + fan * lb.width * Math.pow(u, 0.78) + sWave;
            const lift = lb.zLift * u + zWave;
            f.finPos[fp] = tailBase.x - tailFr.tx * dist + tailFr.rx * lateral + tailFr.ux * lift;
            f.finPos[fp + 1] = tailBase.y - tailFr.ty * dist + tailFr.ry * lateral + tailFr.uy * lift;
            f.finPos[fp + 2] = tailBase.z - tailFr.tz * dist + tailFr.rz * lateral + tailFr.uz * lift;
            const c = Math.cos(u * 4.0 + fan) * 0.45;
            f.finNorm[fp] = tailFr.ux + tailFr.rx * c;
            f.finNorm[fp + 1] = tailFr.uy + tailFr.ry * c;
            f.finNorm[fp + 2] = tailFr.uz + tailFr.rz * c;
            fp += 3;
          }
        }
      }
      (f.finGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (f.finGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
    };

    let smoothP = reducedMotion ? 1.0 : 0;
    let smoothExit = 0;
    let rafId = 0;
    const t0 = performance.now();
    let lastT = 0;

    const renderScene = (t: number) => {
      const dt = Math.min(0.05, Math.max(0.001, t - lastT));
      lastT = t;

      // Frame-rate independent silky scroll & pointer damping (works identically at 60/120/144Hz!)
      const targetP = reducedMotion ? 1.0 : (progressRef.current ?? 0);
      const targetExit = reducedMotion ? 0 : (exitProgressRef.current ?? 0);
      smoothP += (targetP - smoothP) * (1 - Math.exp(-dt * 5.4));
      smoothExit += (targetExit - smoothExit) * (1 - Math.exp(-dt * 4.6));
      ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 4.8));
      ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 4.8));
      ptr.idle += dt;

      if (pulseAge < 1.8) pulseAge += dt;
      const pulse = pulseAge < 1.8 ? Math.sin((pulseAge / 1.8) * Math.PI) : 0;

      // Advance active 3D click ripple across Act 01 droplets
      let rippleRadius = 0;
      let rippleStrength = 0;
      if (clickRipple.active) {
        clickRipple.age += dt;
        if (clickRipple.age > 2.4) {
          clickRipple.active = false;
        } else {
          rippleRadius = clickRipple.age * 3.1;
          rippleStrength = Math.exp(-clickRipple.age * 1.25) * smoothstep(0.0, 0.08, clickRipple.age);
        }
      }
      rippleVec.set(clickRipple.x, clickRipple.y, rippleRadius, rippleStrength);

      // -----------------------------------------------------------------------
      // CONTINUOUS PHYSICAL METAMORPHOSIS CHOREOGRAPHY (ZERO POWERPOINT FADES!)
      //   0.00..0.38 : Act 01 droplets spiral into gravitational vortex & dive into core
      //   0.18..0.44 : Act 02 sculpture NUCLEATES from tiny drop -> inflates & erupts carved tendrils
      //   0.56..0.78 : Act 02 sculpture twists & splits in yin-yang mitosis
      //   0.60..0.88 : Act 03 Pisces Koi physically EMERGE from inside sculpture & unfurl silk veils!
      // -----------------------------------------------------------------------
      const toCore = smoothstep(0.08, 0.38, smoothP);
      // Droplets only vanish AFTER diving inside the expanding core nucleus!
      const dropletsFade = 1.0 - smoothstep(0.28, 0.40, smoothP);

      const sculptBirth = smoothstep(0.18, 0.44, smoothP);
      const sculptSplit = smoothstep(0.56, 0.78, smoothP);
      // Physical scale grows smoothly from molten nucleus (0.06 -> 1.0) and contracts cleanly into twin fish (1.0 -> 0.10)
      const sculptScale = lerp(0.06, 1.0, sculptBirth) * lerp(1.0, 0.10, sculptSplit * sculptSplit);
      const sculptOpacity = smoothstep(0.0, 0.14, sculptBirth) * (1.0 - smoothstep(0.80, 1.0, sculptSplit));

      const fishBirth = smoothstep(0.60, 0.88, smoothP);
      const finUnfurl = smoothstep(0.16, 0.94, fishBirth);
      // Single-veil handoff: keep Pisces crisp in WebGL (~85%) while the single obsidian veil darkens cleanly (like Temrysh)
      const submerge = smoothstep(0.0, 1.0, smoothExit);
      const fishOpacity = smoothstep(0.02, 0.24, fishBirth) * lerp(1.0, 0.85, submerge);

      // Continuous sculptural camera choreography across all 3 acts + gentle pullback during submerge
      camera.position.x = ptr.x * 0.36 * (1.0 - submerge * 0.55);
      camera.position.y = 0.16 + ptr.y * 0.22 * (1.0 - submerge * 0.55);
      camera.position.z = lerp(6.35, lerp(5.55, 6.05 + submerge * 1.15, fishBirth), smoothstep(0.14, 0.86, smoothP));
      camera.lookAt(0.28, 0.08, 0);

      // 1. Update ~165 Molten Obsidian-Crimson Droplets (Vortex Suction into Stage 02 Nucleus)
      dropletMat.uniforms.uTime.value = t;
      dropletMat.uniforms.uCursor.value.set(ptr.x, ptr.y);
      dropletMat.uniforms.uConv.value = toCore;
      dropletMat.uniforms.uFade.value = dropletsFade;
      dropletMesh.visible = dropletsFade > 0.008;

      if (dropletMesh.visible) {
        const cx = 0.42, cy = 0.08;
        const vortexSpin = toCore * toCore * 3.6;
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3;
          const ph = phases[i * 2];
          const sp = phases[i * 2 + 1];

          const driftScale = i < 16 ? 0.11 : 0.16;
          const bx = basePos[i3] + Math.sin(t * sp + ph) * driftScale;
          const by = basePos[i3 + 1] + Math.cos(t * sp * 0.85 + ph) * driftScale;
          const bz = basePos[i3 + 2] + Math.sin(t * sp * 0.6 + ph) * 0.10;

          // Physical swirling gravitational vortex pulls droplets spirally into the exact nucleus!
          const dx0 = bx - cx, dy0 = by - cy;
          const cs = Math.cos(vortexSpin + (1.0 - seeds[i]) * toCore * 1.4);
          const sn = Math.sin(vortexSpin + (1.0 - seeds[i]) * toCore * 1.4);
          const sx = cx + dx0 * cs - dy0 * sn;
          const sy = cy + dx0 * sn + dy0 * cs;

          const easePull = toCore * toCore * (3 - 2 * toCore);
          const tx = lerp(sx, planetTargets[i3], easePull);
          const ty = lerp(sy, planetTargets[i3 + 1], easePull);
          const tz = lerp(bz, planetTargets[i3 + 2], easePull);

          if (reducedMotion) {
            curPos[i3] = tx; curPos[i3 + 1] = ty; curPos[i3 + 2] = tz;
          } else {
            const k = (0.08 + toCore * 0.18) * (dt * 60);
            const stepK = Math.min(0.45, k);
            curVel[i3] += (tx - curPos[i3]) * stepK;
            curVel[i3 + 1] += (ty - curPos[i3 + 1]) * stepK;
            curVel[i3 + 2] += (tz - curPos[i3 + 2]) * stepK;

            if (rippleStrength > 0.01 && toCore < 0.55) {
              const dx = curPos[i3] - clickRipple.x;
              const dy = curPos[i3 + 1] - clickRipple.y;
              const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
              const delta = d - rippleRadius;
              const ring = Math.exp(-(delta * delta) * 2.2) * rippleStrength * (1 - toCore);
              if (ring > 0.002) {
                const wavePush = Math.cos(delta * 3.8) * ring * 0.16;
                curVel[i3] += (dx / d) * wavePush;
                curVel[i3 + 1] += (dy / d) * wavePush;
                curVel[i3 + 2] += ring * 0.10;
              }
            }

            const damp = Math.pow(0.81, dt * 60);
            curVel[i3] *= damp; curVel[i3 + 1] *= damp; curVel[i3 + 2] *= damp;
            curPos[i3] += curVel[i3]; curPos[i3 + 1] += curVel[i3 + 1]; curPos[i3 + 2] += curVel[i3 + 2];
          }
        }

        order.sort((a, b) => curPos[a * 3 + 2] - curPos[b * 3 + 2]);
        for (let k = 0; k < COUNT; k++) {
          const idx = order[k];
          sortedCenters[k * 3] = curPos[idx * 3];
          sortedCenters[k * 3 + 1] = curPos[idx * 3 + 1];
          sortedCenters[k * 3 + 2] = curPos[idx * 3 + 2];
          sortedRadii[k] = radii[idx];
          sortedSeeds[k] = seeds[idx];
        }
        centerAttr.needsUpdate = true;
        radiusAttr.needsUpdate = true;
        seedAttr.needsUpdate = true;
      }

      // 2. Update Raymarched 3D Organic Liquid Sculpture (Nucleates from drop -> Splits into Pisces)
      sculptureMesh.visible = sculptOpacity > 0.005 && sculptScale > 0.04;
      if (sculptureMesh.visible) {
        sculptureMat.uniforms.uTime.value = t;
        sculptureMat.uniforms.uOpacity.value = sculptOpacity;
        sculptureMat.uniforms.uScale.value = sculptScale;
        sculptureMat.uniforms.uForm.value = sculptBirth;
        sculptureMat.uniforms.uSplit.value = sculptSplit;
        sculptureMat.uniforms.uCamPos.value.copy(camera.position);
        sculptureMat.uniforms.uCursor.value.set(ptr.x, ptr.y);
        sculptureMat.uniforms.uPulse.value = pulse;
      }

      // 3. Update Living 3D Translucent Liquid-Glass Pisces Koi Pair (Act 03)
      const showFish = fishBirth > 0.01;
      wakePoints.visible = showFish;

      if (showFish) {
        const follow = ptr.active && ptr.idle < 2.2 ? 1.0 : Math.max(0, 1 - (ptr.idle - 2.2) * 0.65);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const cursorX = ptr.x * halfW * 0.72 + 0.28;
        const cursorY = ptr.y * halfH * 0.72 + 0.08;

        // Autonomous figure-8 drift centered right-of-headline to balance typography cleanly
        const autoX = 0.52 + Math.sin(t * 0.34) * (isMobile ? 0.65 : 1.12);
        const autoY = 0.06 + Math.sin(t * 0.56) * 0.52;

        // During birth (0->1), fish emerge from sculpture center; during submerge, they widen gracefully toward margins
        const freeT = smoothstep(0.18, 0.92, fishBirth);
        const followActive = follow * (1.0 - submerge * 0.85);
        const cx = lerp(0.42, lerp(autoX + (cursorX - autoX) * followActive * 0.80, 0.28, submerge * 0.7), freeT);
        const cy = lerp(0.08, lerp(autoY + (cursorY - autoY) * followActive * 0.80, 0.12, submerge * 0.7), freeT);
        const baseOrbit = (followActive > 0.3 ? 0.95 : 1.18) * (1.0 - pulse * 0.22);
        const orbitR = lerp(0.20, lerp(baseOrbit, isMobile ? 1.55 : 2.15, submerge), freeT);
        const orbitSpd = lerp(2.2, lerp(0.74 + pulse * 0.85, 0.36, submerge), freeT);

        for (let idx = 0; idx < 2; idx++) {
          const f = koiPair[idx];
          const other = koiPair[1 - idx];
          const liveScale = f.baseScale * lerp(0.24, 1.0, smoothstep(0.0, 0.78, fishBirth)) * lerp(1.0, 0.84, submerge);
          const segLen = 0.064 * liveScale;

          const pAng = t * orbitSpd + idx * Math.PI + Math.sin(t * 0.42 + idx) * 0.32 * freeT;
          let gx = cx + Math.cos(pAng) * orbitR;
          let gy = cy + Math.sin(pAng) * orbitR * lerp(0.76, 0.54, submerge);
          const gz = Math.sin(pAng + idx * Math.PI) * 0.42 * freeT - submerge * 1.15;

          const sx = f.x - other.x, sy = f.y - other.y;
          const sd = Math.hypot(sx, sy) + 0.001;
          const minSep = 0.74 * freeT;
          if (sd < minSep) {
            gx += (sx / sd) * (minSep - sd) * 0.85;
            gy += (sy / sd) * (minSep - sd) * 0.85;
          }

          if (reducedMotion) {
            f.x = gx; f.y = gy; f.z = gz;
            f.heading = pAng + Math.PI * 0.5;
          } else {
            const toX = gx - f.x, toY = gy - f.y;
            const distG = Math.hypot(toX, toY);
            const desAng = Math.atan2(toY, toX);
            const dAng = angleDiff(f.heading, desAng);
            const maxTurn = (2.15 + f.lag * 0.95 + (1 - freeT) * 2.5) * dt;
            const turn = Math.max(-maxTurn, Math.min(maxTurn, dAng * (2.6 * f.lag + (1 - freeT) * 3.0) * dt));
            f.heading += turn;
            f.turnRate += (turn / Math.max(dt, 0.001) - f.turnRate) * Math.min(1, dt * 6);

            const targetBank = Math.max(-0.55, Math.min(0.55, -f.turnRate * 0.28));
            f.bank += (targetBank - f.bank) * Math.min(1, dt * 4.5);

            const desSpeed = Math.min(2.75, 1.02 + distG * 0.70 + pulse * 0.85) * (0.90 + 0.14 * f.lag);
            f.speed += (desSpeed - f.speed) * Math.min(1, dt * 3.6);

            f.x += Math.cos(f.heading) * f.speed * dt;
            f.y += Math.sin(f.heading) * f.speed * dt;
            f.z += (gz - f.z) * Math.min(1, dt * 2.4);

            // Soft tether during early birth so they visibly emerge right from the splitting sculpture
            if (freeT < 0.65) {
              const pull = (1 - freeT / 0.65) * Math.min(1, dt * 6.5);
              f.x += (gx - f.x) * pull;
              f.y += (gy - f.y) * pull;
            }
            f.phase += dt * (4.4 + f.speed * 1.9);
          }

          // Update 32-joint 3D kinematic spine with traveling carangiform wave
          f.pts[0].x = f.x; f.pts[0].y = f.y; f.pts[0].z = f.z;
          for (let i = 1; i < SPINE_N; i++) {
            const prev = f.pts[i - 1], cur = f.pts[i];
            const dx = cur.x - prev.x, dy = cur.y - prev.y, dz = cur.z - prev.z;
            const ang = Math.atan2(dy, dx);
            const u = i / (SPINE_N - 1);
            const wave = Math.sin(f.phase - i * 0.30) * (0.015 + u * u * 0.24);
            const lenXY = Math.hypot(dx, dy) + 0.0001;
            const zSlope = Math.max(-0.35, Math.min(0.35, dz / lenXY));
            const horiz = segLen / Math.sqrt(1 + zSlope * zSlope);
            cur.x = prev.x + Math.cos(ang + wave * 0.18) * horiz;
            cur.y = prev.y + Math.sin(ang + wave * 0.18) * horiz;
            cur.z = prev.z + zSlope * horiz;
          }

          // Compute orthonormal banked frames along spine
          for (let i = 0; i < SPINE_N; i++) {
            const p0 = f.pts[Math.max(0, i - 1)], p1 = f.pts[Math.min(SPINE_N - 1, i + 1)];
            let tx = p0.x - p1.x, ty = p0.y - p1.y, tz = p0.z - p1.z;
            const tl = 1 / (Math.hypot(tx, ty, tz) + 0.0001);
            tx *= tl; ty *= tl; tz *= tl;

            let rx = -ty, ry = tx, rz = 0;
            const rl = 1 / (Math.hypot(rx, ry, rz) + 0.0001);
            rx *= rl; ry *= rl; rz *= rl;

            let ux = ty * rz - tz * ry, uy = tz * rx - tx * rz, uz = tx * ry - ty * rx;
            const ul = 1 / (Math.hypot(ux, uy, uz) + 0.0001);
            ux *= ul; uy *= ul; uz *= ul;

            const bk = f.bank * (1.0 - (i / SPINE_N) * 0.45);
            const cb = Math.cos(bk), sb = Math.sin(bk);
            f.frames[i].tx = tx; f.frames[i].ty = ty; f.frames[i].tz = tz;
            f.frames[i].rx = rx * cb + ux * sb; f.frames[i].ry = ry * cb + uy * sb; f.frames[i].rz = rz * cb + uz * sb;
            f.frames[i].ux = ux * cb - rx * sb; f.frames[i].uy = uy * cb - ry * sb; f.frames[i].uz = uz * cb - rz * sb;
          }

          updateKoiMesh(f, liveScale, finUnfurl);

          f.bodyMesh.visible = true;
          f.finMesh.visible = true;
          f.bodyMat.uniforms.uTime.value = t;
          f.bodyMat.uniforms.uFlourish.value = pulse;
          f.bodyMat.uniforms.uOpacity.value = fishOpacity;
          f.bodyMat.uniforms.uCamPos.value.copy(camera.position);

          f.finMat.uniforms.uTime.value = t;
          f.finMat.uniforms.uFlourish.value = pulse;
          f.finMat.uniforms.uOpacity.value = fishOpacity * finUnfurl;
          f.finMat.uniforms.uCamPos.value.copy(camera.position);

          // Shed luminous stardust wake motes from flowing tail tips
          if (!reducedMotion && rnd() < 0.48 + pulse * 0.48) {
            const tip = f.pts[SPINE_N - 1];
            const wi = wakeCursor;
            wakeCursor = (wakeCursor + 1) % WAKE_N;
            const pi = STAR_BG + wi;
            wakePos[pi * 3 + 0] = tip.x + (rnd() - 0.5) * 0.24;
            wakePos[pi * 3 + 1] = tip.y + (rnd() - 0.5) * 0.24;
            wakePos[pi * 3 + 2] = tip.z + (rnd() - 0.5) * 0.16;
            wakeVel[wi * 3 + 0] = (rnd() - 0.5) * 0.18;
            wakeVel[wi * 3 + 1] = (rnd() - 0.5) * 0.18;
            wakeVel[wi * 3 + 2] = (rnd() - 0.5) * 0.12;
            wakeLife[wi] = 1.0;
            wakeSize[pi] = 1.6 + rnd() * 2.8;
            wakeRed[pi] = f.id === 0 ? (rnd() > 0.25 ? 1.0 : 0.0) : (rnd() > 0.72 ? 1.0 : 0.0);
          }
        }

        // Depth-sort fish render order cleanly so foreground koi overlaps background koi accurately
        const frontIdx = koiPair[0].z >= koiPair[1].z ? 0 : 1;
        const backIdx = 1 - frontIdx;
        koiPair[backIdx].finMesh.renderOrder = 4;
        koiPair[backIdx].bodyMesh.renderOrder = 5;
        koiPair[frontIdx].finMesh.renderOrder = 6;
        koiPair[frontIdx].bodyMesh.renderOrder = 7;

        // Update trailing stardust wake particles
        for (let i = 0; i < WAKE_N; i++) {
          const pi = STAR_BG + i;
          if (wakeLife[i] > 0) {
            wakeLife[i] = Math.max(0, wakeLife[i] - dt * 0.58);
            wakePos[pi * 3 + 0] += wakeVel[i * 3 + 0] * dt;
            wakePos[pi * 3 + 1] += wakeVel[i * 3 + 1] * dt;
            wakePos[pi * 3 + 2] += wakeVel[i * 3 + 2] * dt;
            wakeAlpha[pi] = wakeLife[i] * 0.72;
          } else {
            wakeAlpha[pi] = 0;
          }
        }
        wakePosAttr.needsUpdate = true;
        wakeSizeAttr.needsUpdate = true;
        wakeAlphaAttr.needsUpdate = true;
        wakeRedAttr.needsUpdate = true;
        wakeMat.uniforms.uGlobalAlpha.value = fishOpacity;
      } else {
        koiPair[0].bodyMesh.visible = false;
        koiPair[0].finMesh.visible = false;
        koiPair[1].bodyMesh.visible = false;
        koiPair[1].finMesh.visible = false;
      }

      // Multi-pass FBO Optical Bloom + Anti-Banding Film Grain Composite
      renderer.setRenderTarget(rtSharp);
      renderer.clear();
      renderer.render(scene, camera);

      postQuad.material = blurMat;
      blurMat.uniforms.uTex.value = rtSharp.texture;
      blurMat.uniforms.uStep.value.set(1.6 / rtBlurA.width, 0);
      renderer.setRenderTarget(rtBlurA);
      renderer.render(postScene, postCam);

      blurMat.uniforms.uTex.value = rtBlurA.texture;
      blurMat.uniforms.uStep.value.set(0, 1.6 / rtBlurB.height);
      renderer.setRenderTarget(rtBlurB);
      renderer.render(postScene, postCam);

      postQuad.material = compositeMat;
      compositeMat.uniforms.uTime.value = t;
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    };

    const tick = (now: number) => {
      if (!visibleRef.current || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      renderScene((now - t0) * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    let wakeId = 0;
    const ensureLoop = () => {
      if (reducedMotion || rafId !== 0) return;
      if (visibleRef.current && !document.hidden) {
        lastT = (performance.now() - t0) * 0.001;
        rafId = window.requestAnimationFrame(tick);
      }
    };
    // Defer wake by one rAF so HeroStage's scroll sync updates visibleRef.current first
    const scheduleWake = () => {
      if (reducedMotion || rafId !== 0 || wakeId !== 0) return;
      wakeId = window.requestAnimationFrame(() => {
        wakeId = 0;
        ensureLoop();
      });
    };

    renderScene(0);
    ensureLoop();

    window.addEventListener("scroll", scheduleWake, { passive: true });
    window.addEventListener("resize", scheduleWake, { passive: true });
    document.addEventListener("visibilitychange", scheduleWake);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(wakeId);
      ro.disconnect();
      window.removeEventListener("scroll", scheduleWake);
      window.removeEventListener("resize", scheduleWake);
      document.removeEventListener("visibilitychange", scheduleWake);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      rtSharp.dispose(); rtBlurA.dispose(); rtBlurB.dispose();
      quadGeo.dispose(); blurMat.dispose(); compositeMat.dispose();
      baseQuad.dispose(); dropletGeo.dispose(); dropletMat.dispose();
      sculptureGeo.dispose(); sculptureMat.dispose();
      for (const f of koiPair) {
        f.bodyGeo.dispose(); f.bodyMat.dispose();
        f.finGeo.dispose(); f.finMat.dispose();
      }
      wakeGeo.dispose(); wakeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [progressRef, exitProgressRef, visibleRef]);

  return <div className="hp-gl-host" ref={hostRef} aria-hidden="true" />;
}
