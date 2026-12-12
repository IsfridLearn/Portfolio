"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type HeroCanvasProps = {
  /** Normalized 0..1 scroll progress across the Hero runway (ref for zero React re-renders). */
  progressRef: React.RefObject<number>;
  /** Incremented on interactive surge trigger. */
  pulseSignalRef: React.RefObject<number>;
  /** Whether the Hero runway is currently intersecting the viewport. */
  visibleRef: React.RefObject<boolean>;
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* --------------------------------------------------------------------------
 * 1. MONOCHROME OBSIDIAN-LIQUID BOKEH SPHERES (Act 01 -> Act 02 Gravity Pull)
 *    Strictly Black (#060607), Off-White (#F2F2F2), and Restrained #E50920!
 * -------------------------------------------------------------------------- */
const DROPLET_VERT = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aRadius;
  attribute float aSeed;

  uniform float uPixelRatio;
  uniform vec3 uCursorWorld;
  uniform float uConv;
  uniform float uFade;

  varying float vBlur;
  varying float vLightProx;
  varying float vSeed;
  varying vec2 vLightDir;
  varying float vAlpha;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(aOffset, 1.0);
    float dist = max(0.8, -mvPos.z);

    vec3 toLight = uCursorWorld - aOffset;
    float lDist = length(toLight);
    vLightProx = exp(-lDist * lDist * 0.42);
    vLightDir = normalize(toLight.xy + vec2(0.0001));
    vSeed = aSeed;

    float focusDist = abs(aOffset.z - 0.15);
    vBlur = clamp(focusDist * 0.25, 0.015, 0.56) * (1.0 - uConv * 0.58);

    float sizeWorld = aRadius * (1.0 + vBlur * 0.90);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((sizeWorld * 640.0 * uPixelRatio) / dist, 2.0, 146.0 * uPixelRatio);

    vAlpha = uFade * (0.28 + 0.72 * (1.0 - vBlur * 0.56));
  }
`;

const DROPLET_FRAG = /* glsl */ `
  precision highp float;

  varying float vBlur;
  varying float vLightProx;
  varying float vSeed;
  varying vec2 vLightDir;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    uv.y = -uv.y;
    float r = length(uv);
    if (r > 1.0) discard;

    float edge = smoothstep(1.0, max(0.04, 0.92 - vBlur * 0.86), r);
    float z = sqrt(max(0.001, 1.0 - r * r));
    vec3 N = normalize(vec3(uv, z));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 L = normalize(vec3(vLightDir * 0.85, 0.78));
    vec3 H = normalize(L + V);

    // Pure liquid-mercury / obsidian-glass optics (exact match to black/white/red identity!)
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    float diff = max(dot(N, L), 0.0);
    float spec1 = pow(max(dot(N, H), 0.0), 64.0);
    float specTop = pow(max(dot(N, normalize(vec3(-0.30, 0.78, 0.54))), 0.0), 32.0);
    float innerRef = pow(max(dot(N, normalize(vec3(-vLightDir * 0.75, 0.55))), 0.0), 4.0) * (1.0 - r * 0.6);

    vec3 obsidian = vec3(0.025, 0.025, 0.028);
    vec3 offWhite = vec3(0.95, 0.95, 0.96);
    vec3 crimson = vec3(0.90, 0.035, 0.125);

    vec3 col = obsidian;
    col += offWhite * fresnel * (0.58 + vLightProx * 0.95);
    col += vec3(0.76, 0.76, 0.78) * innerRef * (0.36 + vLightProx * 0.52);
    col += offWhite * specTop * 0.52;
    col += offWhite * diff * vLightProx * 0.78;
    col += vec3(1.0, 0.99, 0.99) * spec1 * (0.68 + vLightProx * 1.25);
    // Restrained #E50920 crimson refraction glint near cursor & on select droplets
    col += crimson * fresnel * (vLightProx * 0.65 + 0.35 * step(0.80, vSeed));

    float alpha = edge * vAlpha * (0.42 + fresnel * 0.56 + vLightProx * 0.38 + spec1 * 0.55);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.97));
  }
`;

/* --------------------------------------------------------------------------
 * 2. PHOTOREALISTIC RAYMARCHED CRESCENT CRATERED PLANET (Act 02)
 *    Analytical ray-sphere + multi-octave 3D procedural craters & rocky terrain
 *    normal mapping + stark chiaroscuro crescent rim + cursor-driven sun angle!
 * -------------------------------------------------------------------------- */
const PLANET_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const PLANET_FRAG = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uScale;
  uniform float uForm;      // 0..1 solidifying from liquid -> full cratered rock
  uniform float uDissolve;  // 0..1 dissolving smoothly into the spiral galaxy
  uniform vec3 uCenter;
  uniform vec3 uCamPos;
  uniform vec2 uCursor;
  uniform float uPulse;     // click-triggered crimson eclipse ring pulse

  varying vec2 vUv;

  // Fast 3D hash & value noise for crisp procedural lunar craters & rocky micro-relief
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p = p * 2.07 + vec3(13.1, 7.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  // Procedural impact craters (bowl depression + raised sharp crater rim!)
  float craterLayer(vec3 p, float scale) {
    vec3 q = p * scale;
    vec3 id = floor(q);
    vec3 f = fract(q);
    float best = 0.0;
    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 nb = vec3(float(x), float(y), float(z));
          vec3 cell = id + nb;
          vec3 rnd = vec3(hash31(cell), hash31(cell + 17.3), hash31(cell + 41.7));
          vec3 diff = nb + (0.2 + 0.6 * rnd) - f;
          float d = length(diff);
          float r = 0.22 + 0.24 * rnd.x;
          if (d < r * 1.35) {
            float u = d / r;
            float bowl = (u < 1.0) ? -(1.0 - u * u) * 0.55 : 0.0;
            float rim = exp(-pow((u - 1.02) / 0.16, 2.0)) * 0.24;
            best += (bowl + rim) * smoothstep(1.35, 1.0, u);
          }
        }
      }
    }
    return best;
  }

  float surfaceHeight(vec3 n) {
    float c1 = craterLayer(n, 3.2) * 0.55;
    float c2 = craterLayer(n + vec3(4.2, -1.7, 2.9), 7.5) * 0.28;
    float rock = fbm(n * 4.5) * 0.45 + fbm(n * 14.0) * 0.16;
    return c1 + c2 + rock;
  }

  void main() {
    if (uOpacity < 0.005 || uScale < 0.05) discard;

    vec2 ndc = vUv * 2.0 - 1.0;
    float aspect = uRes.x / max(1.0, uRes.y);
    float tanHalf = tan(radians(20.0));

    vec3 target = vec3(0.28, 0.08, 0.0);
    vec3 fwd = normalize(target - uCamPos);
    vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, fwd);
    vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + up * (ndc.y * tanHalf));

    float R = 1.48 * uScale;
    vec3 oc = uCamPos - uCenter;
    float b = dot(oc, rd);
    float c = dot(oc, oc) - R * R;
    float disc = b * b - c;

    // Subtle atmospheric outer crescent halo even just outside the sphere limb
    float minDist = length(oc - rd * max(0.0, -b));
    if (disc < 0.0) {
      float limbDist = (minDist - R) / max(0.01, R);
      if (limbDist > 0.26) discard;
      vec3 limbDir = normalize((uCamPos + rd * max(0.0, -b)) - uCenter);
      vec3 sunDir = normalize(vec3(0.72 + uCursor.x * 0.45, 0.58 + uCursor.y * 0.35, 0.22));
      float sunSide = smoothstep(-0.25, 0.85, dot(limbDir, sunDir));
      float halo = exp(-limbDist * 16.0) * (0.28 + 0.72 * sunSide);
      vec3 hCol = mix(vec3(0.92, 0.93, 0.96), vec3(0.90, 0.04, 0.13), 0.18 + uPulse * 0.75);
      gl_FragColor = vec4(hCol * halo, halo * uOpacity * (1.0 - uDissolve));
      return;
    }

    float tHit = -b - sqrt(disc);
    if (tHit < 0.0) discard;
    vec3 hitP = uCamPos + rd * tHit;
    vec3 N0 = normalize(hitP - uCenter);
    vec3 V = -rd;

    // Slow planet axial rotation
    float rot = uTime * 0.075 + uCursor.x * 0.32;
    float cr = cos(rot), sr = sin(rot);
    vec3 Nrot = vec3(N0.x * cr - N0.z * sr, N0.y, N0.x * sr + N0.z * cr);

    // Procedural bump-mapped crater normal (razor-sharp highland shadows!)
    float eps = 0.008;
    float h0 = surfaceHeight(Nrot);
    float hx = surfaceHeight(normalize(Nrot + vec3(eps, 0.0, 0.0)));
    float hy = surfaceHeight(normalize(Nrot + vec3(0.0, eps, 0.0)));
    float hz = surfaceHeight(normalize(Nrot + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    // Rotate bump gradient back to world space
    vec3 gradW = vec3(grad.x * cr + grad.z * sr, grad.y, -grad.x * sr + grad.z * cr);
    vec3 N = normalize(N0 - (gradW - N0 * dot(gradW, N0)) * (0.14 * uForm));

    // Stark chiaroscuro crescent sunlight (top-right lit, lower-left deep pitch-black shadow!)
    vec3 Lsun = normalize(vec3(0.76 + uCursor.x * 0.45, 0.62 + uCursor.y * 0.35, 0.18));
    float ndl = max(dot(N, Lsun), 0.0);
    float terminator = smoothstep(-0.08, 0.42, dot(N0, Lsun));
    float fresnel = pow(1.0 - max(dot(N0, V), 0.0), 3.4);
    float spec = pow(max(dot(N, normalize(Lsun + V)), 0.0), 36.0) * (1.0 - uForm * 0.55);

    // Lunar highland & dark maria monochrome albedo
    float maria = smoothstep(0.32, 0.68, fbm(Nrot * 2.2));
    vec3 albedo = mix(vec3(0.18, 0.19, 0.21), vec3(0.84, 0.85, 0.88), maria * 0.72 + clamp(h0 * 0.45, 0.0, 0.45));

    // Deep pitch-black shadow side + razor-crisp lit crescent + delicate atmospheric silver rim!
    vec3 col = albedo * ndl * (0.18 + 1.25 * terminator);
    col += vec3(0.95, 0.96, 0.98) * fresnel * (0.15 + 0.95 * smoothstep(-0.15, 0.75, dot(N0, Lsun)));
    col += vec3(1.0, 0.98, 0.98) * spec * 0.45;

    // Restrained #E50920 crimson eclipse pulse along the terminator & rim on click!
    float termLine = exp(-pow(dot(N0, Lsun) - 0.04, 2.0) * 32.0);
    col += vec3(0.90, 0.035, 0.125) * (fresnel * (0.12 + uPulse * 0.85) + termLine * uPulse * 0.75);

    // Clean spiral-dissolve threshold when transitioning into Act 03 Galaxy
    if (uDissolve > 0.01) {
      float dNoise = fbm(Nrot * 3.8);
      if (dNoise < uDissolve * 1.15) discard;
      float dEdge = smoothstep(0.14, 0.0, dNoise - uDissolve * 1.15);
      col += vec3(0.90, 0.04, 0.13) * dEdge * 0.95;
    }

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/* --------------------------------------------------------------------------
 * 3A. TRUE 3D RAYMARCHED VOLUMETRIC SPIRAL GALAXY NEBULA (Act 03)
 *     Marches camera rays through a tilted 3D domain-warped spiral cloud volume
 *     with core-directed self-shadowing (blazing warm-gold sunlit inner ridges,
 *     dark silhouette foreground dust clouds, rose-pink/violet/lavender mid-arms,
 *     and electric cyan-blue outer gas tendrils!). Zero static images!
 * -------------------------------------------------------------------------- */
const VOL_GALAXY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const VOL_GALAXY_FRAG = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uUnwind;
  uniform vec3 uCamPos;
  uniform vec2 uCursor;
  uniform float uPulse;
  uniform float uSteps;

  varying vec2 vUv;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.06 + vec3(7.3, -4.1, 5.9);
      a *= 0.48;
    }
    return v;
  }

  float sampleGalaxyDensity(vec3 p, float t, out float armSignal, out float rOut) {
    float r = length(p.xz);
    rOut = r;
    if (r > 4.6) { armSignal = 0.0; return 0.0; }

    float ang = atan(p.z, p.x);
    float swirl = ang - r * 1.48 - t * (0.14 / (0.55 + r * 0.45));

    float cs = cos(-r * 0.55 - t * 0.045), sn = sin(-r * 0.55 - t * 0.045);
    vec3 q = vec3(p.x * cs - p.z * sn, p.y * 1.65, p.x * sn + p.z * cs);
    float n1 = fbm3(q * 1.15 + vec3(0.0, t * 0.025, 0.0));
    float n2 = fbm3(q * 2.55 + vec3(n1 * 1.65, -t * 0.03, n1 * 1.35));

    float spiralWave = 0.5 + 0.5 * sin(swirl * 2.0 + n1 * 3.2);
    float subArm = 0.5 + 0.5 * sin(swirl * 3.0 - n2 * 2.4 + 1.2);
    armSignal = clamp(spiralWave * 0.72 + subArm * 0.35, 0.0, 1.0);

    float vortexEye = smoothstep(0.32, 0.92, r);
    float outerFade = smoothstep(4.5, 1.25, r);
    float diskH = 0.24 + r * 0.11;
    float vertEnv = exp(-(p.y * p.y) / (diskH * diskH));

    float cloud = smoothstep(0.34, 0.86, n1 * 0.55 + n2 * 0.55 + armSignal * 0.32);
    return cloud * vertEnv * vortexEye * outerFade;
  }

  void main() {
    if (uOpacity < 0.005 || uUnwind < 0.02) discard;

    vec2 ndc = vUv * 2.0 - 1.0;
    float aspect = uRes.x / max(1.0, uRes.y);
    float tanHalf = tan(radians(20.0));

    vec3 target = vec3(0.28, 0.08, 0.0);
    vec3 fwd = normalize(target - uCamPos);
    vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, fwd);
    vec3 rdW = normalize(fwd + right * (ndc.x * aspect * tanHalf) + up * (ndc.y * tanHalf));

    vec3 galCenter = vec3(0.34, 0.06, -0.35);
    vec3 roG = uCamPos - galCenter;
    vec3 rdG = rdW;

    float tiltX = 0.68 - uCursor.y * 0.22;
    float tiltZ = -0.18 + uCursor.x * 0.16;
    float cx = cos(-tiltX), sx = sin(-tiltX);
    float cz = cos(-tiltZ), sz = sin(-tiltZ);
    roG = vec3(roG.x * cz - roG.y * sz, roG.x * sz + roG.y * cz, roG.z);
    rdG = vec3(rdG.x * cz - rdG.y * sz, rdG.x * sz + rdG.y * cz, rdG.z);
    roG = vec3(roG.x, roG.y * cx - roG.z * sx, roG.y * sx + roG.z * cx);
    rdG = vec3(rdG.x, rdG.y * cx - rdG.z * sx, rdG.y * sx + rdG.z * cx);

    float b = dot(roG, rdG);
    float c = dot(roG, roG) - 4.65 * 4.65;
    float disc = b * b - c;
    if (disc < 0.0) discard;

    float tNear = max(0.2, -b - sqrt(disc));
    float tFar = -b + sqrt(disc);
    int steps = int(uSteps);
    float stepSize = (tFar - tNear) / float(steps);

    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float t = tNear + stepSize * jitter;

    vec3 accum = vec3(0.0);
    float transmittance = 1.0;
    float invScale = mix(2.2, 1.0, uUnwind);

    for (int i = 0; i < 36; i++) {
      if (i >= steps || transmittance < 0.04) break;
      vec3 p = (roG + rdG * t) * invScale;

      if (abs(p.y) < 1.15) {
        float armSig, r;
        float dens = sampleGalaxyDensity(p, uTime, armSig, r);
        if (dens > 0.008) {
          vec3 toCore = -normalize(p + vec3(0.0001));
          float dummyArm, dummyR;
          float coreOcc = sampleGalaxyDensity(p + toCore * 0.34, uTime, dummyArm, dummyR);
          float litEdge = clamp(exp(-coreOcc * 3.4) * (0.45 + 1.35 * exp(-r * 0.55)), 0.06, 1.45);

          // Strictly portfolio palette: Pitch Black (#040405), Luminous Off-White (#F2F2F2), and Crimson (#E50920)!
          vec3 coreWhite = vec3(0.98, 0.98, 0.99);
          vec3 crimsonMid = vec3(0.90, 0.035, 0.125);
          vec3 deepRuby = vec3(0.46, 0.02, 0.06);
          vec3 outerSilver = vec3(0.76, 0.78, 0.82);
          vec3 darkDust = vec3(0.02, 0.015, 0.02);

          float tMid = smoothstep(0.55, 1.85, r);
          float tOut = smoothstep(1.65, 3.45, r);
          vec3 gasCol = mix(coreWhite, mix(crimsonMid, outerSilver, smoothstep(0.32, 0.88, armSig)), tMid);
          gasCol = mix(gasCol, mix(deepRuby, outerSilver, armSig), tOut * 0.72);
          gasCol += crimsonMid * uPulse * 0.45 * exp(-r * 0.45);

          vec3 shaded = mix(darkDust, gasCol * (1.25 + 0.55 * litEdge), litEdge);

          float alphaStep = 1.0 - exp(-dens * stepSize * 1.45);
          accum += transmittance * shaded * alphaStep;
          transmittance *= (1.0 - alphaStep * 0.88);
        }
      }
      t += stepSize;
    }

    float coreLineD = length(cross(roG, rdG));
    float corePin = exp(-coreLineD * coreLineD * 55.0) * 1.15 + exp(-coreLineD * coreLineD * 6.5) * 0.36;
    accum += vec3(0.98, 0.98, 0.99) * corePin * transmittance * smoothstep(0.1, 0.7, uUnwind);

    float finalAlpha = uOpacity * smoothstep(0.04, 0.55, uUnwind) * clamp((1.0 - transmittance) + corePin * 0.65, 0.0, 0.96);
    gl_FragColor = vec4(accum * uOpacity, finalAlpha);
  }
`;

/* --------------------------------------------------------------------------
 * 3B. 24,000-STAR 3D EMBEDDED SPIRAL CLUSTERS + FOREGROUND DIFFRACTION STARS
 *     Locked to the EXACT same 3D tilted galaxy coordinate space as VOL_GALAXY_FRAG!
 * -------------------------------------------------------------------------- */
const GALAXY_VERT = /* glsl */ `
  attribute vec4 aGal;  // x: radius, y: baseAngle, z: verticalOffset, w: seed
  attribute float aKind; // 0 = spiral arm star cluster, 1 = core star, 2 = distant space star, 3 = bright foreground jewel star

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uUnwind;
  uniform float uOpacity;
  uniform vec2 uCursor;
  uniform float uPulse;

  varying vec3 vCol;
  varying float vAlpha;
  varying float vSoft;
  varying float vJewel;

  void main() {
    float rBase = aGal.x;
    float baseAng = aGal.y;
    float yOff = aGal.z;
    float seed = aGal.w;
    vJewel = step(2.5, aKind);

    vec3 p;
    if (aKind > 2.5) {
      p = vec3(cos(baseAng) * rBase * 1.45, yOff * 2.35, sin(baseAng) * rBase * 0.35 + 0.55);
      p.x += uCursor.x * 0.30;
      p.y += uCursor.y * 0.22;
    } else if (aKind > 1.5) {
      p = vec3(cos(baseAng) * rBase * 1.65, yOff * 2.55, sin(baseAng) * rBase * 0.55 - 1.8);
      p.x += uCursor.x * 0.08;
      p.y += uCursor.y * 0.06;
    } else {
      float r = mix(0.22 + rBase * 0.18, rBase, uUnwind);
      float ang = baseAng + uTime * (0.14 / (0.55 + r * 0.45)) + (1.0 - uUnwind) * 1.8;

      p = vec3(cos(ang) * r, yOff * mix(0.3, 1.0, uUnwind), sin(ang) * r);

      float tiltX = 0.68 - uCursor.y * 0.22;
      float tiltZ = -0.18 + uCursor.x * 0.16;
      float cx = cos(tiltX), sx = sin(tiltX);
      float cz = cos(tiltZ), sz = sin(tiltZ);
      p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
      p = vec3(p.x * cz - p.y * sz, p.x * sz + p.y * cz, p.z);
      p += vec3(0.34, 0.06, -0.35);
    }

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist = max(1.0, -mvPos.z);

    vec3 offWhite = vec3(0.96, 0.96, 0.98);
    vec3 ashSilver = vec3(0.76, 0.78, 0.82);
    vec3 crimson = vec3(0.90, 0.035, 0.125);

    if (aKind > 2.5) {
      float cPick = fract(seed * 29.3);
      vCol = cPick > 0.80 ? crimson : cPick > 0.42 ? ashSilver : offWhite;
      vSoft = 0.36;
      float tw = 0.82 + 0.18 * sin(uTime * (2.0 + seed * 3.0) + seed * 70.0);
      vAlpha = uOpacity * tw * smoothstep(0.15, 0.65, uUnwind) * 0.94;
    } else if (aKind > 1.5) {
      float cPick = fract(seed * 17.3);
      vCol = cPick > 0.88 ? crimson : cPick > 0.45 ? ashSilver : offWhite;
      vSoft = 0.06;
      float tw = 0.78 + 0.22 * sin(uTime * (1.5 + seed * 3.0) + seed * 60.0);
      vAlpha = uOpacity * tw * smoothstep(0.12, 0.58, uUnwind) * (0.28 + 0.52 * fract(seed * 7.3));
    } else if (aKind > 0.5) {
      vCol = offWhite;
      vSoft = 0.22;
      vAlpha = uOpacity * (0.18 + 0.35 * exp(-rBase * rBase * 0.9));
    } else {
      float tw = 0.78 + 0.22 * sin(uTime * (2.0 + seed * 4.0) + seed * 60.0);
      vec3 armCol = mix(offWhite, mix(crimson, ashSilver, smoothstep(0.4, 0.85, fract(seed * 9.7))), smoothstep(0.7, 2.5, rBase));
      vCol = mix(armCol, vec3(1.0), step(0.65, seed) * 0.65);
      vSoft = 0.06;
      vAlpha = uOpacity * tw * (0.24 + 0.58 * pow(fract(seed * 13.7), 1.4));
    }

    float ptBase = aKind > 2.5 ? (6.4 + pow(seed, 1.8) * 7.2)
                 : aKind > 1.5 ? (1.5 + pow(seed, 2.2) * 2.4)
                 : aKind > 0.5 ? (1.6 + seed * 1.8)
                 : (1.35 + pow(seed, 2.3) * 2.4);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((ptBase * 4.8 * uPixelRatio) / dist, 1.1, 34.0 * uPixelRatio);
  }
`;

const GALAXY_FRAG = /* glsl */ `
  precision highp float;

  varying vec3 vCol;
  varying float vAlpha;
  varying float vSoft;
  varying float vJewel;

  void main() {
    if (vAlpha < 0.005) discard;
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r = length(uv);
    if (r > 1.0) discard;

    // Razor-sharp pinpoint star center so 52,000 stars sparkle crisply without blurring into fog!
    float core = exp(-r * r * mix(16.0, 4.5, vSoft));
    float halo = exp(-r * r * mix(5.5, 2.4, vSoft)) * 0.32;

    // Authentic 4-point telescope diffraction spikes on bright foreground jewel stars!
    float spike = 0.0;
    if (vJewel > 0.5) {
      float sx = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 3.0);
      float sy = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 3.0);
      spike = (sx + sy) * 0.82;
    }

    float alpha = (core + halo + spike) * vAlpha;
    if (alpha < 0.005) discard;
    vec3 finalCol = mix(vCol, vec3(1.0, 0.99, 0.98), clamp(core * 0.62 + spike * 0.45, 0.0, 0.88));
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.98));
  }
`;

/* --------------------------------------------------------------------------
 * 4. MONOCHROME + CRIMSON CURSOR LIGHT-ORB & 2-PASS GAUSSIAN BLOOM COMPOSITE
 * -------------------------------------------------------------------------- */
const GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLOW_FRAG = /* glsl */ `
  precision highp float;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;
    float core = exp(-r * r * 28.0);
    float halo = exp(-r * r * 4.8) * 0.48;
    float crimsonRing = exp(-pow(r - 0.22, 2.0) * 34.0) * 0.30;
    vec3 col = vec3(0.99, 0.99, 1.0) * core
             + vec3(0.84, 0.85, 0.88) * halo
             + vec3(0.90, 0.035, 0.125) * crimsonRing;
    gl_FragColor = vec4(col, clamp((core + halo + crimsonRing) * uIntensity, 0.0, 1.0));
  }
`;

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
 * 01 · LIQUID : 1,400 glossy obsidian-glass bokeh spheres reacting to cursor light-orb
 * 02 · PLANET : Spheres coalesce into a photorealistic raymarched crescent cratered planet (cursor shifts sun angle!)
 * 03 · GALAXY : Planet unwinds into a 36,000-star 3D volumetric spiral galaxy with restrained #E50920 nebula knots!
 */
export function HeroCanvas({ progressRef, visibleRef }: HeroCanvasProps) {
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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2.0);
    const initW = Math.max(1, host.clientWidth);
    const initH = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor(0x040405, 1);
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
    // 1. 1,400 OBSIDIAN-LIQUID BOKEH SPHERES (Act 01 -> Act 02)
    // -----------------------------------------------------------------------
    const COUNT = isMobile ? 520 : 1400;
    const basePos = new Float32Array(COUNT * 3);
    const planetTargets = new Float32Array(COUNT * 3);
    const curPos = new Float32Array(COUNT * 3);
    const curVel = new Float32Array(COUNT * 3);
    const radii = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT * 2);

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const u = rnd();
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      const r = 0.22 + Math.pow(u, 0.60) * 3.95;
      const bx = Math.sin(phi) * Math.cos(theta) * r * 1.15 + 0.55;
      const by = Math.sin(phi) * Math.sin(theta) * r * 0.85;
      const bz = Math.cos(phi) * r * 0.95 - 0.35;

      basePos[i3] = bx; basePos[i3 + 1] = by; basePos[i3 + 2] = bz;
      curPos[i3] = bx; curPos[i3 + 1] = by; curPos[i3 + 2] = bz;

      // Coalesce onto the exact 1.48u planet sphere shell!
      const pr = 1.38 + (rnd() - 0.5) * 0.18;
      planetTargets[i3]     = Math.sin(phi) * Math.cos(theta) * pr + 0.35;
      planetTargets[i3 + 1] = Math.sin(phi) * Math.sin(theta) * pr + 0.10;
      planetTargets[i3 + 2] = Math.cos(phi) * pr;

      radii[i] = 0.022 + Math.pow(rnd(), 2.3) * 0.145;
      seeds[i] = rnd();
      phases[i * 2] = rnd() * Math.PI * 2;
      phases[i * 2 + 1] = 0.25 + rnd() * 0.48;
    }

    const dropletGeo = new THREE.BufferGeometry();
    dropletGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    const offsetAttr = new THREE.BufferAttribute(curPos, 3);
    dropletGeo.setAttribute("aOffset", offsetAttr);
    dropletGeo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    dropletGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const dropletMat = new THREE.ShaderMaterial({
      vertexShader: DROPLET_VERT,
      fragmentShader: DROPLET_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: dpr },
        uCursorWorld: { value: new THREE.Vector3(0.45, 0.05, 0.25) },
        uConv: { value: 0 },
        uFade: { value: 1 },
      },
    });
    const dropletPoints = new THREE.Points(dropletGeo, dropletMat);
    dropletPoints.frustumCulled = false;
    dropletPoints.renderOrder = 2;
    scene.add(dropletPoints);

    // -----------------------------------------------------------------------
    // 2. RAYMARCHED CRESCENT CRATERED PLANET (Act 02)
    // -----------------------------------------------------------------------
    const planetGeo = new THREE.PlaneGeometry(2, 2);
    const planetMat = new THREE.ShaderMaterial({
      vertexShader: PLANET_VERT,
      fragmentShader: PLANET_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(initW * dpr, initH * dpr) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uScale: { value: 1 },
        uForm: { value: 1 },
        uDissolve: { value: 0 },
        uCenter: { value: new THREE.Vector3(0.35, 0.10, 0) },
        uCamPos: { value: new THREE.Vector3(0, 0.22, 6.4) },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
      },
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.frustumCulled = false;
    planetMesh.renderOrder = 3;
    scene.add(planetMesh);

    // -----------------------------------------------------------------------
    // 3A. TRUE 3D RAYMARCHED VOLUMETRIC SPIRAL GALAXY NEBULA (Act 03!)
    // -----------------------------------------------------------------------
    const volGeo = new THREE.PlaneGeometry(2, 2);
    const volMat = new THREE.ShaderMaterial({
      vertexShader: VOL_GALAXY_VERT,
      fragmentShader: VOL_GALAXY_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(initW * dpr, initH * dpr) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uUnwind: { value: 0 },
        uCamPos: { value: new THREE.Vector3(0, 0.22, 6.4) },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
        uSteps: { value: isMobile ? 20 : 32 },
      },
    });
    const volMesh = new THREE.Mesh(volGeo, volMat);
    volMesh.frustumCulled = false;
    volMesh.renderOrder = 3;
    scene.add(volMesh);

    // -----------------------------------------------------------------------
    // 3B. 24,000-STAR 3D EMBEDDED SPIRAL CLUSTERS + FOREGROUND JEWEL STARS
    // -----------------------------------------------------------------------
    const STAR_COUNT = isMobile ? 9000 : 24000;
    const gPos = new Float32Array(STAR_COUNT * 3);
    const gAttr = new Float32Array(STAR_COUNT * 4);
    const gKind = new Float32Array(STAR_COUNT);

    const ARMS = 2;
    for (let i = 0; i < STAR_COUNT; i++) {
      const i4 = i * 4;
      const roll = rnd();
      let r: number, ang: number, yOff: number, kind: number;

      if (roll < 0.004) {
        // ~95 bright foreground stars with 4-point telescope diffraction spikes
        r = 0.5 + Math.sqrt(rnd()) * 5.2;
        ang = rnd() * Math.PI * 2;
        yOff = (rnd() - 0.5) * 2.8;
        kind = 3.0;
      } else if (roll < 0.24) {
        // Distant deep-black space starfield
        r = 0.4 + Math.sqrt(rnd()) * 6.0;
        ang = rnd() * Math.PI * 2;
        yOff = (rnd() - 0.5) * 3.2;
        kind = 2.0;
      } else if (roll < 0.34) {
        // Warm luminous core cluster
        r = 0.25 + Math.pow(rnd(), 1.8) * 0.95;
        ang = rnd() * Math.PI * 2;
        yOff = (rnd() - 0.5) * 0.26;
        kind = 1.0;
      } else {
        // Stars embedded directly along the 2 grand-design volumetric spiral arms!
        const arm = i % ARMS;
        r = 0.55 + Math.pow(rnd(), 0.78) * 3.75;
        const twist = r * 1.48;
        const gauss = (rnd() + rnd() + rnd() - 1.5) * 0.72;
        ang = (arm / ARMS) * Math.PI * 2 + twist + gauss * (0.34 + r * 0.08);
        yOff = (rnd() - 0.5) * (0.24 + r * 0.09);
        kind = 0.0;
      }

      gAttr[i4] = r;
      gAttr[i4 + 1] = ang;
      gAttr[i4 + 2] = yOff;
      gAttr[i4 + 3] = rnd();
      gKind[i] = kind;
    }

    const galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
    galGeo.setAttribute("aGal", new THREE.BufferAttribute(gAttr, 4));
    galGeo.setAttribute("aKind", new THREE.BufferAttribute(gKind, 1));

    const galMat = new THREE.ShaderMaterial({
      vertexShader: GALAXY_VERT,
      fragmentShader: GALAXY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uUnwind: { value: 0 },
        uOpacity: { value: 0 },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
      },
    });
    const galPoints = new THREE.Points(galGeo, galMat);
    galPoints.frustumCulled = false;
    galPoints.renderOrder = 4;
    scene.add(galPoints);

    // 4. Cursor Light-Orb
    const glowGeo = new THREE.PlaneGeometry(2.0, 2.0);
    const glowMat = new THREE.ShaderMaterial({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uIntensity: { value: 0.92 } },
    });
    const cursorOrb = new THREE.Mesh(glowGeo, glowMat);
    cursorOrb.renderOrder = 5;
    scene.add(cursorOrb);

    // Pointer + click crimson pulse interaction
    let pulseAge = 99;
    const ptr = { tx: 0.12, ty: 0.02, x: 0.12, y: 0.02, active: false };
    const onPointerMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
      ptr.active = true;
    };
    const onPointerLeave = () => {
      ptr.active = false;
      ptr.tx = 0.12;
      ptr.ty = 0.02;
    };
    const onPointerDown = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest("a, button")) return;
      if (!reducedMotion) pulseAge = 0;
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
      planetMat.uniforms.uRes.value.set(rw, rh);
      volMat.uniforms.uRes.value.set(rw, rh);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const cursorWorld = new THREE.Vector3(0.45, 0.05, 0.25);
    let smoothP = reducedMotion ? 1.0 : 0;
    let rafId = 0;
    const t0 = performance.now();
    let lastT = 0;

    const renderScene = (t: number) => {
      const dt = Math.min(0.05, Math.max(0.001, t - lastT));
      lastT = t;

      const targetP = reducedMotion ? 1.0 : (progressRef.current ?? 0);
      smoothP += (targetP - smoothP) * 0.082;
      ptr.x += (ptr.tx - ptr.x) * 0.072;
      ptr.y += (ptr.ty - ptr.y) * 0.072;

      if (pulseAge < 1.8) pulseAge += dt;
      const pulse = pulseAge < 1.8 ? Math.sin((pulseAge / 1.8) * Math.PI) : 0;

      const aspect = camera.aspect;
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const halfW = halfH * aspect;
      cursorWorld.set(
        ptr.x * halfW * 0.72 + (ptr.active ? 0 : 0.45 + Math.cos(t * 0.58) * 0.38),
        ptr.y * halfH * 0.72 + (ptr.active ? 0 : 0.06 + Math.sin(t * 0.78) * 0.24),
        0.25,
      );
      cursorOrb.position.copy(cursorWorld);
      cursorOrb.lookAt(camera.position);

      // 3-Act Continuous Choreography (0.00 -> 1.00):
      // 0.00..0.30 : Act 01 LIQUID (1,400 glossy obsidian spheres)
      // 0.16..0.68 : Act 02 PLANET (Spheres coalesce into photorealistic crescent cratered planet)
      // 0.62..1.00 : Act 03 GALAXY (Planet scales smoothly to heart of 36 glowing concentric orbital rings + 48k star-dust particles!)
      const toPlanet = smoothstep(0.12, 0.42, smoothP);
      const dropletsFade = 1.0 - smoothstep(0.36, 0.52, smoothP);
      const planetVis = smoothstep(0.24, 0.44, smoothP) * (1.0 - smoothstep(0.66, 0.82, smoothP));
      const planetDissolve = smoothstep(0.60, 0.80, smoothP);
      const galaxyUnwind = smoothstep(0.58, 0.92, smoothP);
      const galaxyVis = smoothstep(0.56, 0.78, smoothP);

      // Smooth continuous camera sweep
      camera.position.x = ptr.x * 0.42;
      camera.position.y = 0.20 + ptr.y * 0.26;
      camera.position.z = lerp(6.4, lerp(5.9, 7.2, galaxyUnwind), smoothstep(0.2, 0.9, smoothP));
      camera.lookAt(0.28, 0.08, 0);

      // 1. Update 1,400 Obsidian-Liquid Spheres
      dropletMat.uniforms.uCursorWorld.value.copy(cursorWorld);
      dropletMat.uniforms.uConv.value = toPlanet;
      dropletMat.uniforms.uFade.value = dropletsFade;
      dropletPoints.visible = dropletsFade > 0.01;

      if (dropletPoints.visible) {
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3;
          const ph = phases[i * 2];
          const sp = phases[i * 2 + 1];

          const bx = basePos[i3] + Math.sin(t * sp + ph) * 0.16;
          const by = basePos[i3 + 1] + Math.cos(t * sp * 0.85 + ph) * 0.16;
          const bz = basePos[i3 + 2] + Math.sin(t * sp * 0.6 + ph) * 0.14;

          const swirl = toPlanet * (1 - toPlanet) * 1.45;
          const tx = lerp(bx, planetTargets[i3], toPlanet) + Math.cos(ph + t * 1.7) * 0.22 * swirl;
          const ty = lerp(by, planetTargets[i3 + 1], toPlanet) + Math.sin(ph + t * 1.7) * 0.22 * swirl;
          const tz = lerp(bz, planetTargets[i3 + 2], toPlanet);

          if (reducedMotion) {
            curPos[i3] = tx; curPos[i3 + 1] = ty; curPos[i3 + 2] = tz;
          } else {
            const k = 0.075 + toPlanet * 0.14;
            curVel[i3] += (tx - curPos[i3]) * k;
            curVel[i3 + 1] += (ty - curPos[i3 + 1]) * k;
            curVel[i3 + 2] += (tz - curPos[i3 + 2]) * k;

            if (ptr.active && toPlanet < 0.65) {
              const dx = curPos[i3] - cursorWorld.x;
              const dy = curPos[i3 + 1] - cursorWorld.y;
              const d2 = dx * dx + dy * dy;
              if (d2 < 1.85 && d2 > 0.001) {
                const d = Math.sqrt(d2);
                const f = (1 - d / 1.36) * 0.045 * (1 - toPlanet);
                curVel[i3] += (dx / d) * f;
                curVel[i3 + 1] += (dy / d) * f;
              }
            }

            curVel[i3] *= 0.80; curVel[i3 + 1] *= 0.80; curVel[i3 + 2] *= 0.80;
            curPos[i3] += curVel[i3]; curPos[i3 + 1] += curVel[i3 + 1]; curPos[i3 + 2] += curVel[i3 + 2];
          }
        }
        offsetAttr.needsUpdate = true;
      }

      // 2. Update Raymarched Crescent Cratered Planet
      planetMesh.visible = planetVis > 0.005;
      if (planetMesh.visible) {
        planetMat.uniforms.uTime.value = t;
        planetMat.uniforms.uOpacity.value = planetVis;
        planetMat.uniforms.uScale.value = lerp(0.76, 1.0, smoothstep(0.24, 0.50, smoothP));
        planetMat.uniforms.uForm.value = smoothstep(0.28, 0.52, smoothP);
        planetMat.uniforms.uDissolve.value = planetDissolve;
        planetMat.uniforms.uCamPos.value.copy(camera.position);
        planetMat.uniforms.uCursor.value.set(ptr.x, ptr.y);
        planetMat.uniforms.uPulse.value = pulse;
      }

      // 3. Update True 3D Raymarched Volumetric Spiral Galaxy + 24,000 Embedded 3D Stars
      volMesh.visible = galaxyVis > 0.005;
      if (volMesh.visible) {
        volMat.uniforms.uTime.value = t;
        volMat.uniforms.uOpacity.value = galaxyVis;
        volMat.uniforms.uUnwind.value = galaxyUnwind;
        volMat.uniforms.uCamPos.value.copy(camera.position);
        volMat.uniforms.uCursor.value.set(ptr.x, ptr.y);
        volMat.uniforms.uPulse.value = pulse;
      }

      galPoints.visible = galaxyVis > 0.005;
      if (galPoints.visible) {
        galMat.uniforms.uTime.value = t;
        galMat.uniforms.uUnwind.value = galaxyUnwind;
        galMat.uniforms.uOpacity.value = galaxyVis;
        galMat.uniforms.uCursor.value.set(ptr.x, ptr.y);
        galMat.uniforms.uPulse.value = pulse;
      }

      // Cursor light-orb strongest in Act 01 Liquid, subtle in Planet/Galaxy
      glowMat.uniforms.uIntensity.value = lerp(0.92, 0.12, smoothstep(0.22, 0.48, smoothP));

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
      rafId = window.requestAnimationFrame(tick);
      if (!visibleRef.current || document.hidden || reducedMotion) return;
      renderScene((now - t0) * 0.001);
    };

    renderScene(0);
    if (!reducedMotion) rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      rtSharp.dispose(); rtBlurA.dispose(); rtBlurB.dispose();
      quadGeo.dispose(); blurMat.dispose(); compositeMat.dispose();
      dropletGeo.dispose(); dropletMat.dispose();
      planetGeo.dispose(); planetMat.dispose();
      volGeo.dispose(); volMat.dispose();
      galGeo.dispose(); galMat.dispose();
      glowGeo.dispose(); glowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [progressRef, visibleRef]);

  return <div className="hp-gl-host" ref={hostRef} aria-hidden="true" />;
}
