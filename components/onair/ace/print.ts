/**
 * The Ace's print, drawn on a canvas twice: once in colour, and once as a material map
 * (roughness in green, metalness in blue) so the foil shines and the paper does not.
 */

export type Fonts = { poster: string; mono: string };
type Mode = "color" | "pbr";

const TW = 1200, TH = 1680;
const INK = {
  color: { bg: "#080808", hatch: "rgba(255,255,255,0.028)", silver: "#e4e4e4", red: "#E50920", white: "#f4f4f4", ink: "#0c0c0c", paint: "#c4071b" },
  // paper is rough and dull, foil is smooth and metal, ink sits in between
  pbr: { bg: "rgb(0,215,0)", hatch: "rgba(0,150,0,0)", silver: "rgb(0,60,255)", red: "rgb(0,95,70)", white: "rgb(0,140,0)", ink: "rgb(0,200,0)", paint: "rgb(0,150,0)" },
};
const SPADE = [[50, 0], [76, 26], [97, 50], [92, 70], [74, 79], [57, 71], [64, 97], [36, 97], [43, 71], [26, 79], [8, 70], [3, 50], [24, 26]];
const RING = "ANDREI SANCHEZ ✦ DEVELOPER ✦ CREATIVE TECHNOLOGIST ✦ DAVAO CITY ✦ ";

function sheet() {
  const c = document.createElement("canvas");
  c.width = TW; c.height = TH;
  return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
}
function spadePath(g: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  g.beginPath();
  SPADE.forEach(([x, y], i) => {
    const px = cx + ((x - 50) / 100) * size, py = cy + ((y - 50) / 100) * size;
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  });
  g.closePath();
}
function chamfer(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: number) {
  g.beginPath();
  g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c);
  g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c);
  g.closePath();
}
function spaced(g: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text], widths = chars.map((ch) => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  chars.forEach((ch, i) => { g.fillText(ch, cx, y); cx += widths[i] + spacing; });
}

/** The face: a black card, a silver foil frame, a red foil spade with the AS monogram, a ring of fine lettering. */
export function drawFace(mode: Mode, fonts: Fonts) {
  const P = INK[mode];
  const [c, g] = sheet();
  g.fillStyle = P.bg; g.fillRect(0, 0, TW, TH);
  g.strokeStyle = P.hatch; g.lineWidth = 2;
  for (let i = -TH; i < TW; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + TH, TH); g.stroke(); }
  g.strokeStyle = P.silver; g.lineWidth = 6; chamfer(g, 56, 56, TW - 112, TH - 112, 56); g.stroke();
  g.lineWidth = 2; chamfer(g, 80, 80, TW - 160, TH - 160, 44); g.stroke();
  g.fillStyle = P.silver;
  for (const [x, y] of [[TW / 2, 56], [TW / 2, TH - 56], [56, TH / 2], [TW - 56, TH / 2]]) {
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore();
  }
  const cx = TW / 2, cy = TH / 2 - 10;
  g.fillStyle = P.white; g.beginPath();
  [[-250, -150], [-40, -330], [150, -250], [300, -40], [190, 60], [310, 250], [20, 210], [-210, 320], [-150, 110], [-320, 40]].forEach(([x, y], i) => {
    if (i) g.lineTo(cx + x, cy + y); else g.moveTo(cx + x, cy + y);
  });
  g.closePath(); g.fill();
  spadePath(g, cx, cy, 640); g.strokeStyle = P.silver; g.lineWidth = 14; g.stroke();
  spadePath(g, cx, cy, 640); g.fillStyle = P.bg; g.fill();
  spadePath(g, cx, cy, 600); g.fillStyle = P.red; g.fill();
  g.fillStyle = P.ink; g.font = `400 220px ${fonts.poster}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
  spaced(g, "AS", cx, cy + 92, 10);
  g.fillStyle = P.silver; g.font = `500 25px ${fonts.mono}`;
  const chars = [...RING], step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => { g.save(); g.translate(cx, cy); g.rotate(i * step - Math.PI / 2); g.textAlign = "center"; g.fillText(ch, 0, -452); g.restore(); });
  const corner = () => {
    g.fillStyle = P.white; g.font = `400 196px ${fonts.poster}`; g.textAlign = "center"; g.fillText("A", 150, 300);
    spadePath(g, 150, 370, 96); g.fillStyle = P.red; g.fill();
  };
  corner(); g.save(); g.translate(TW, TH); g.rotate(Math.PI); corner(); g.restore();
  return c;
}

/** The back: a red and black zigzag under a silver frame, the monogram in a diamond. */
export function drawBack(mode: Mode, fonts: Fonts) {
  const P = INK[mode];
  const [c, g] = sheet();
  g.fillStyle = P.bg; g.fillRect(0, 0, TW, TH);
  const x0 = 96, y0 = 96, w = TW - 192, h = TH - 192, t = 64;
  g.save(); chamfer(g, x0, y0, w, h, 40); g.clip();
  for (let y = y0; y < y0 + h; y += t) for (let x = x0 - ((y / t) % 2 ? t / 2 : 0); x < x0 + w; x += t) {
    g.fillStyle = P.paint;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + t, y); g.lineTo(x + t / 2, y + t / 2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x, y + t); g.lineTo(x + t / 2, y + t / 2); g.lineTo(x + t, y + t); g.closePath(); g.fill();
  }
  g.strokeStyle = P.bg; g.lineWidth = 6;
  for (let i = -h; i < w + h; i += t) {
    g.beginPath(); g.moveTo(x0 + i, y0); g.lineTo(x0 + i + h, y0 + h); g.stroke();
    g.beginPath(); g.moveTo(x0 + i + h, y0); g.lineTo(x0 + i, y0 + h); g.stroke();
  }
  g.restore();
  g.strokeStyle = P.silver; g.lineWidth = 6; chamfer(g, 56, 56, TW - 112, TH - 112, 56); g.stroke();
  g.lineWidth = 3; chamfer(g, x0, y0, w, h, 40); g.stroke();
  const cx = TW / 2, cy = TH / 2;
  g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4);
  g.fillStyle = P.bg; g.fillRect(-170, -170, 340, 340);
  g.strokeStyle = P.silver; g.lineWidth = 8; g.strokeRect(-170, -170, 340, 340);
  g.strokeStyle = P.red; g.lineWidth = 3; g.strokeRect(-140, -140, 280, 280);
  g.restore();
  g.fillStyle = P.white; g.font = `400 210px ${fonts.poster}`; g.textBaseline = "alphabetic";
  spaced(g, "AS", cx, cy + 78, 10);
  return c;
}
