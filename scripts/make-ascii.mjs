// Renders the ASCII-code versions of the homepage pictures ("rendered from code").
// Run from the project folder: node scripts/make-ascii.mjs
// Writes public/photos/ascii-*.webp. Uses sharp, which ships with Next.js.
import sharp from "sharp";

const RAMP = ".,:;-=+*<>/{}[]#@";
const esc = (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : c);

/** Draws each cell of a downscaled picture as one character, brighter cells denser. */
async function render({ src, out, crop, width, height, cols, rows, cut, alpha }) {
  let image = sharp(src).ensureAlpha();
  if (crop) image = image.extract(crop);
  const { data } = await image.resize(cols, rows, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });

  // Stretch the tones inside the subject so the face reads as well as the suit.
  let lo = 1;
  let hi = 0;
  const lum = (i) => (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
  for (let i = 0; i < data.length; i += 4) {
    if (alpha && data[i + 3] < 128) continue;
    const l = lum(i);
    if (alpha && l > 0.97) continue;
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }

  const cw = width / cols;
  const ch = height / rows;
  let text = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const l = lum(i);
      if (alpha ? data[i + 3] < 128 || l > 0.97 : l < cut) continue;
      const n = alpha ? Math.pow((l - lo) / (hi - lo || 1), 0.7) : Math.min(1, (l - cut) / (1 - cut - 0.1));
      const c = RAMP[Math.round(n * (RAMP.length - 1))];
      text += `<text x="${(x * cw).toFixed(1)}" y="${((y + 1) * ch - 2).toFixed(1)}" fill-opacity="${(0.32 + 0.68 * n).toFixed(2)}">${esc(c)}</text>`;
    }
  }
  const ground = alpha ? "" : `<rect width="100%" height="100%" fill="#121212"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${ground}<g font-family="Consolas,Menlo,monospace" font-size="${(ch * 0.92).toFixed(1)}" fill="#fff">${text}</g></svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 78 }).toFile(out);
  console.log("wrote", out);
}

// The hero portrait: the same crop the hero frame shows (Hero.tsx, .hp-ph .real).
await render({
  src: "public/photos/print-dark.webp",
  out: "public/photos/ascii-portrait.webp",
  crop: { left: 200, top: 40, width: 580, height: 702 },
  width: 528,
  height: 640,
  cols: 72,
  rows: 46,
  alpha: true,
});

// The project screenshots, whole, so they cover their frame the way the screenshot does.
for (const [name, src] of [
  ["isfridia", "public/photos/work-isfridia-home.webp"],
  ["dabashare", "public/photos/work-daba-live-landing.webp"],
]) {
  const meta = await sharp(src).metadata();
  const width = 720;
  const height = Math.round((width * meta.height) / meta.width);
  await render({ src, out: `public/photos/ascii-${name}.webp`, width, height, cols: 120, rows: Math.round(height / 12), cut: 0.1 });
}
