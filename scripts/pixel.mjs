// A tiny pixel-art engine for SVG: layers of grid pixels, a hand-drawn 5x9 bitmap font, and an SVG writer.
// No dependencies, Node 20. Every scene is drawn on a grid and scaled up with crisp edges, so no font or
// image ever has to load inside the SVG (GitHub shows SVGs through camo as <img>: no external resources).
import { deflateSync } from "node:zlib";

const G = {}; // glyphs: 5 columns, rows 0..8 (0-6 caps and x-height, 7-8 descenders)
const def = (ch, rows, top = 0) => { G[ch] = { rows, top }; };
const caps = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", ".#.#.", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "'": ["..#..", "..#..", "....."],
  '"': [".#.#.", ".#.#.", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "|": ["..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".####"],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "█": ["#####", "#####", "#####", "#####", "#####", "#####", "#####"],
  "▶": ["#....", "##...", "###..", "####.", "###..", "##...", "#...."],
  "◀": ["....#", "...##", "..###", ".####", "..###", "...##", "....#"]
};
for (const [ch, rows] of Object.entries(caps)) def(ch, rows);
def(" ", []);
def(".", ["..#.."], 6);
def(",", ["..#..", "..#..", ".#..."], 5);
def(":", ["..#..", ".....", ".....", "..#.."], 2);
def(";", ["..#..", ".....", ".....", "..#..", ".#..."], 2);
def("-", [".###."], 3);
def("—", ["#####"], 3);
def("_", ["#####"], 6);
def("·", ["..#.."], 3);
def("+", ["..#..", "..#..", "#####", "..#..", "..#.."], 1);
def("=", ["#####", ".....", "#####"], 2);
def("*", ["..#..", "#.#.#", ".###.", "#.#.#", "..#.."], 1);
def("#", [".#.#.", "#####", ".#.#.", "#####", ".#.#."], 1);
def("%", ["##..#", "##.#.", "..#..", ".#.##", "#..##"], 1);
def(">", [".#...", "..#..", "...#.", "..#..", ".#..."], 1);
def("<", ["...#.", "..#..", ".#...", "..#..", "...#."], 1);
def("♥", [".#.#.", "#####", "#####", ".###.", "..#.."], 1);
def("✓", ["....#", "...#.", "#.#..", ".#..."], 2);
def("…", ["#.#.#"], 6);
const lower = {
  a: [".###.", "....#", ".####", "#...#", ".####"],
  c: [".####", "#....", "#....", "#....", ".####"],
  e: [".###.", "#...#", "#####", "#....", ".###."],
  g: [".####", "#...#", "#...#", "#...#", ".####", "....#", ".###."],
  m: ["##.#.", "#.#.#", "#.#.#", "#.#.#", "#...#"],
  n: ["####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".###.", "#...#", "#...#", "#...#", ".###."],
  p: ["####.", "#...#", "#...#", "#...#", "####.", "#....", "#...."],
  q: [".####", "#...#", "#...#", "#...#", ".####", "....#", "....#"],
  r: ["#.##.", "##..#", "#....", "#....", "#...."],
  s: [".####", "#....", ".###.", "....#", "####."],
  u: ["#...#", "#...#", "#...#", "#..##", ".##.#"],
  v: ["#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: ["#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  x: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: ["#...#", "#...#", "#...#", "#...#", ".####", "....#", ".###."],
  z: ["#####", "...#.", "..#..", ".#...", "#####"]
};
for (const [ch, rows] of Object.entries(lower)) def(ch, rows, 2);
def("b", ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."]);
def("d", ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"]);
def("f", ["..##.", ".#...", "####.", ".#...", ".#...", ".#...", ".#..."]);
def("h", ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"]);
def("i", ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."]);
def("j", ["...#.", ".....", "..##.", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."]);
def("k", ["#....", "#....", "#..#.", "#.#..", "##...", "#.#..", "#..#."]);
def("l", [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."]);
def("t", [".#...", ".#...", "####.", ".#...", ".#...", ".#..#", "..##."]);
def("↑", ["..#..", ".###.", "#.#.#", "..#..", "..#..", "..#..", "..#.."]);
def("←", ["..#..", ".#...", "#####", ".#...", "..#.."], 1);
def("’", ["..#..", "..#..", "....."]);
for (const [ch, base, mark] of [["é", "e", "..##."], ["è", "e", ".##.."], ["ê", "e", "..#.."], ["ë", "e", ".#.#."], ["à", "a", ".##.."], ["á", "a", "..##."], ["ö", "o", ".#.#."], ["ü", "u", ".#.#."]]) def(ch, [mark, ".....", ...lower[base]]);

export const FONT = { w: 5, h: 7, advance: 6, line: 10 };
/** True when the bitmap font can draw every character of the text. */
export const drawable = (text) => [...text].every((ch) => G[ch]);
export const textWidth = (text, s = 1) => Math.max(0, [...text].length * FONT.advance * s - s);

/** A layer of pixels on the grid; unset pixels stay transparent. */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(b.length + 8); let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); out.writeUInt32BE(data.length); b.copy(out, 4); out.writeUInt32BE(~c >>> 0, b.length + 4); return out; };
/** A layer as a PNG file: a palette when 256 colours are enough, else full colour. Empty cells are transparent. */
function png({ w, h, px }) {
  const rgba = (c) => { if (!c) return [0, 0, 0, 0]; const x = c.length < 6 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1); return [0, 2, 4, 6].map((k) => k < x.length ? parseInt(x.slice(k, k + 2), 16) : 255); };
  const pal = [...new Set(px)], small = pal.length <= 256, at = new Map(pal.map((c, i) => [c, small ? [i] : rgba(c)])), n = small ? 1 : 4, raw = Buffer.alloc(h * (w * n + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) at.get(px[y * w + x]).forEach((v, k) => { raw[y * (w * n + 1) + 1 + x * n + k] = v; });
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = small ? 3 : 6;
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), ...(small ? [chunk("PLTE", Buffer.from(pal.flatMap((c) => rgba(c).slice(0, 3)))), chunk("tRNS", Buffer.from(pal.map((c) => rgba(c)[3])))] : []), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
export class Layer {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  hline(x, y, w, c) { return this.rect(x, y, w, 1, c); }
  vline(x, y, h, c) { return this.rect(x, y, 1, h, c); }
  /** Rows of characters; pal maps a character to a colour, "." and space are empty. */
  sprite(x, y, rows, pal, flip = false) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = pal[ch]; if (c) this.set(flip ? x + row.length - 1 - i : x + i, y + j, c); }));
    return this;
  }
  /** Bitmap text; s is the size of one font pixel in grid pixels. Returns the width drawn. */
  text(x, y, str, c, s = 1) {
    let cx = x;
    for (const ch of str) {
      const g = G[ch] ?? G["?"];
      g.rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === "#") this.rect(cx + i * s, y + (g.top + j) * s, s, s, c); }));
      cx += FONT.advance * s;
    }
    return cx - x - s;
  }
  /** Text with a one-pixel shadow (or outline when around is true). */
  textShadow(x, y, str, c, shadow, s = 1, around = false) {
    const offs = around ? [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]] : [[s >= 2 ? 1 : 1, 1]];
    for (const [dx, dy] of offs) this.text(x + dx, y + dy, str, shadow, s);
    return this.text(x, y, str, c, s);
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) this.set(cx + x, cy + y, c);
    return this;
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let k = 0; k <= n; k++) this.set(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
    return this;
  }
  /** Ordered 2x2 dither between two colours, t in 0..1 is the share of b. */
  dither(x, y, w, h, a, b, t) {
    const m = [[0, 2], [3, 1]];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, (m[(y + j) & 1][(x + i) & 1] + 0.5) / 4 < t ? b : a);
    return this;
  }
  /**
   * The same picture as one small PNG inside the SVG, at x, y on the grid. For what stands still behind something that moves:
   * a browser repaints the whole picture at every step, and one bitmap costs it far less than thousands of rectangles.
   */
  image(x = 0, y = 0) { return `<image x="${x}" y="${y}" width="${this.w}" height="${this.h}" preserveAspectRatio="none" style="image-rendering:pixelated" href="data:image/png;base64,${png(this).toString("base64")}"/>`; }
  /** SVG paths, one per colour, merging runs of a row and identical runs of consecutive rows into rectangles. */
  paths(extra = "") {
    const byColor = new Map();
    const open = new Map(); // key x,w,c -> {x,y,w,h}
    const flush = (r) => { if (!byColor.has(r.c)) byColor.set(r.c, []); byColor.get(r.c).push(r); };
    for (let y = 0; y < this.h; y++) {
      const runs = [];
      for (let x = 0; x < this.w;) {
        const c = this.px[y * this.w + x];
        if (!c) { x++; continue; }
        let e = x; while (e < this.w && this.px[y * this.w + e] === c) e++;
        runs.push({ x, w: e - x, c }); x = e;
      }
      const next = new Map();
      for (const r of runs) {
        const key = `${r.x},${r.w},${r.c}`;
        const o = open.get(key);
        if (o && o.y + o.h === y) { o.h++; next.set(key, o); open.delete(key); }
        else next.set(key, { x: r.x, y, w: r.w, h: 1, c: r.c });
      }
      for (const o of open.values()) flush(o);
      open.clear(); for (const [k, v] of next) open.set(k, v);
    }
    for (const o of open.values()) flush(o);
    // every rectangle starts from the corner of the one before it: short numbers, small files
    return [...byColor].map(([c, rects]) => { let px = 0, py = 0; return `<path fill="${c}"${extra} d="${rects.map(({ x, y, w, h }, i) => { const dx = x - px, dy = y - py; px = x; py = y; return `${i ? "m" : "M"}${dx}${dy < 0 ? "" : " "}${dy}h${w}v${h}h-${w}z`; }).join("")}"/>`; }).join("");
  }
}

/** A seeded random generator, so a scene is the same on every build unless its data changes. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** A colour between two others, t in 0..1 is the share of b. */
export const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Breaks a text into lines of at most n characters. */
export function wrap(text, n) {
  const out = [""];
  for (const word of String(text).split(" ")) { const last = out[out.length - 1]; if (!last) out[out.length - 1] = word; else if ([...last, ...word].length + 1 <= n) out[out.length - 1] = `${last} ${word}`; else out.push(word); }
  return out;
}
/** Cuts a string to n characters with an ellipsis (by code points, so Cyrillic and emoji survive). */
export const clip = (s, n) => { const a = [...String(s)]; return a.length > n ? a.slice(0, n - 1).join("").trimEnd() + "…" : a.join(""); };

/**
 * The rules that stop a picture. README points people who asked for less motion at the same file with #still:
 * the fragment makes the root the :target. still: rules for the frame that stays, e.g. ".f2,.pop{opacity:0}".
 */
export const calm = (still = "") => `@media (prefers-reduced-motion:reduce){*{animation:none!important}${still}}:target *{animation:none!important}` +
  still.replace(/([^{}]+)(\{[^}]*\})/g, (_, sel, rule) => sel.split(",").map((s) => `:target ${s.trim()}`).join() + rule);

/**
 * The SVG document. w,h: grid size; scale: screen pixels per grid pixel; body: markup in grid units.
 * css: animations; title/desc: accessible name; radius: rounded corners, in screen pixels; fit: [width, height] when the
 * picture must land on whole pixels next to its neighbours, so it may be stretched by a hair; edge: the colour at its rim, see seal().
 */
export function svg({ w, h, scale = 4, body, css = "", still = "", title, desc = "", radius = 6, fit, edge }) {
  const [W, H] = fit ?? [w * scale, h * scale], round = radius ? ` clip-path="url(#r)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" id="still" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}"${fit ? ` preserveAspectRatio="none"` : ""} role="img" aria-labelledby="t d">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc><style>${css.replace(/\n\s*/g, "")}${calm(still)}</style>` +
    (radius ? `<defs><clipPath id="r"><rect width="${w}" height="${h}" rx="${+(radius / scale).toFixed(2)}"/></clipPath></defs>` : "") +
    `<g${round} shape-rendering="crispEdges">${body}${edge ? seal(`<path fill="${edge}" d="M-2 -2h${w + 4}v${h + 4}h-${w + 4}zM.8 .8v${+(h - 1.6).toFixed(1)}h${+(w - 1.6).toFixed(1)}v-${+(h - 1.6).toFixed(1)}z"/>`) : ""}</g></svg>`;
}
/**
 * The rim of a picture that touches its neighbour, painted seven times. When a browser gives the picture half a pixel of the
 * screen, one coat lets half of the page through and every next coat halves what is left, so no line shows between pictures.
 */
export const seal = (rim) => `<g id="rim">${rim}</g>` + '<use href="#rim"/>'.repeat(6);
