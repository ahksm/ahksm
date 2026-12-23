// "Tonight on the island": a notice board under a snowy roof with four notes that change every day.
import { rng, svg, textWidth, wrap } from "./pixel.mjs";
import { Pen, C, PAGE, catSleep, roof } from "./sprites.mjs";

const PAPER = { cream: ["#f3e6c8", "#d9c598", "#2a2230"], pink: ["#f6d5d8", "#dba9b0", "#3a1c28"], blue: ["#cfe3ef", "#9fbfd4", "#1a2c40"], mint: ["#d3ecd9", "#a3cbb0", "#143324"] };
const GREEN = ["#b9d3bf", "#8fd69a", "#4cbf6a", "#26964a", "#0f6a32"], shade = (n) => GREEN[n === 0 ? 0 : n < 2 ? 1 : n < 5 ? 2 : n < 10 ? 3 : 4];

/** The four notes: what each one writes on its sheet, w is the width of the sheet inside its margins. */
const NOTES = {
  push: { label: "LAST PUSH", paper: "cream", draw: (L, x, y, w, d, ink) => { const r = d.repos[0]; if (!r) return L.text(x, y + 10, "none", ink[2]); L.text(x, y + 10, r.name, ink[2]).text(x, y + 20, r.short, "#8a5a2c").text(x, y + 30, r.language || "text", "#8a5a2c"); } },
  week: { label: "LAST 7 DAYS", paper: "mint", draw: (L, x, y, w, d, ink) => {
    // seven days as GitHub's own green squares, stacked: a square for every kind of day
    const max = Math.max(1, ...d.last7); d.last7.forEach((n, i) => { const h = n ? 3 + Math.round(13 * Math.sqrt(n / max)) : 2; L.rect(x + i * 9 + 1, y + 27 - h, 7, h, shade(n)).hline(x + i * 9 + 1, y + 27 - h, 7, n ? "#d8f5dc" : GREEN[0]); });
    const t = `${d.week} contribs`; L.text(x, y + 30, textWidth(t) > w ? `${d.week} total` : t, ink[2]); } },
  music: { label: "JUKEBOX", paper: "pink", draw: (L, x, y, w, d, ink) => { const t = d.track; if (!t) return L.text(x, y + 10, "resting", ink[2]); const lines = wrap(t.title, 15).slice(0, 2); lines.forEach((l, i) => L.text(x, y + 10 + i * 10, l, ink[2])); L.text(x, y + 10 + lines.length * 10, t.artist, "#a03c5c"); } },
  next: { label: (d) => (d.next.days ? "NEXT" : "TODAY"), paper: "blue", draw: (L, x, y, w, d, ink) => { const n = d.next, far = textWidth(String(n.days), 2) + 4 + textWidth("days") > w; if (far) L.text(x, y + 10, `${n.days} days`, "#c2362d").text(x, y + 20, "to", ink[2]); else if (n.days) L.text(x, y + 10, String(n.days), "#c2362d", 2).text(x + textWidth(String(n.days), 2) + 4, y + 17, n.days === 1 ? "day" : "days", ink[2]); else L.text(x, y + 20, "Happy", "#c2362d"); L.text(x, y + 30, n.name, n.days ? ink[2] : "#c2362d"); } }
};
const LAYOUT = { // sheet: [note, x, y, width, how far it hangs]; the board is drawn around them
  wide: { W: 344, H: 76, scale: 3, sheets: [["push", 26, 23, 65, 0], ["week", 94, 23, 71, 1], ["music", 168, 23, 95, 0], ["next", 266, 23, 53, 1]] },
  phone: { W: 220, H: 122, scale: 2, sheets: [["push", 23, 23, 73, 0], ["week", 101, 23, 97, 1], ["next", 23, 70, 73, 1], ["music", 101, 70, 97, 0]] }
};

export function tonight(d, theme, layout = "wide") {
  const { W, H, scale, sheets } = LAYOUT[layout], p = PAGE[theme], night = theme === "night", L = new Pen(W, H), r = rng(14), foot = H - 5;
  // two posts in the snow, planks between them
  for (const x of [18, W - 22]) L.rect(x, 12, 4, foot - 11, C.wood).vline(x + 3, 12, foot - 11, C.woodD);
  L.rect(20, 14, W - 40, foot - 18, C.woodD); for (let y = 15; y < foot - 5; y += 8) for (let x = 21; x < W - 21; x++) { const h = Math.min(7, foot - 5 - y); L.vline(x, y, h, (x * 7 + y) % 61 === 0 ? "#5b3724" : (x * 3 + y * 5) % 97 < 30 ? "#825334" : "#8a5a38");  }
  for (let x = 25; x < W - 24; x += 6) { const n = [3, 0, 5, 2, 4, 0, 3, 6, 1][(x * 5) % 9]; if (n) L.vline(x, 15, 1 + n, "#cfeaff").vline(x + 1, 15, n > 3 ? n - 2 : 1, "#8fc9ee"); }
  roof(L, W / 2, 8, W / 2 - 3, 6, 4, p, W / 2 - 30);
  for (let x = 4; x < W - 4; x++) { // a thick blanket of snow on it, and a few icicles
    let y = 0; while (y < 20 && !L.get(x, y)) y++; const up = Math.abs(x - W / 2) < W / 2 - 34 ? 2 : 1, low = 1 + ((x * 5) % 13 < 5 ? 1 : 0) + ((x * 3) % 29 < 4 ? 1 : 0);
    L.vline(x, y - up, up + low, p.snow).set(x, y + low, p.snowM); if (!night) L.set(x, y - up - 1, p.line);
  }
  for (let x = 2; x < W - 2; x++) { const t = Math.round(2.4 * Math.sin((x / W) * Math.PI) + Math.sin(x / 9) * 0.8); L.vline(x, foot + 2 - t, H - foot - 2 + t, p.snow); if (x % 3 === 0) L.set(x, foot + 3 - t, p.snowM); if (!night) L.set(x, foot + 1 - t, p.line); }
  for (const x of [18, W - 22]) L.hline(x - 1, foot - 2, 6, p.snow);
  // the notes
  for (const [name, x, y0, w, down] of sheets) {
    const { label, paper, draw } = NOTES[name], ink = PAPER[paper], y = y0 + down, h = 43;
    L.rect(x + 1, y + 1, w, h, "#4c2f20").rect(x, y, w, h, ink[0]).hline(x, y + h - 1, w, ink[1]).vline(x + w - 1, y, h, ink[1]).set(x + w - 1, y + h - 1, "#8a5a38").set(x + w - 2, y + h - 1, "#8a5a38").set(x + w - 1, y + h - 2, "#8a5a38");
    L.text(x + 3, y + 3, typeof label === "function" ? label(d) : label, ink[1] === "#d9c598" ? "#a8803c" : ink[1] === "#dba9b0" ? "#b96a7c" : ink[1] === "#9fbfd4" ? "#5f8aa8" : "#5d9a72");
    draw(L, x + 3, y + 3, w - 6, d, ink);
    L.rect(x + w - 6, y - 1, 3, 3, "#d8402e").set(x + w - 6, y - 1, "#ff8a7a"); // a pin
  }
  catSleep(L, Math.round(W * 0.7), 3, "#e9a24e", "#b8752c");
  // a paper lantern at each end; the right one has a bad contact
  const [, mx, my, mw] = sheets.find(([n]) => n === "music"), eq = d.track ? Array.from({ length: 8 }, (_, k) => `<rect class="eq" x="${mx + mw - 38 + k * 4}" y="${my + 3}" width="3" height="7" fill="#c9607e" style="animation-duration:${[1, 0.5, 1.5][k % 3]}s;animation-delay:-${((k * 7) % 5) / 10}s"/>`).join("") : "";
  const lamp = (x) => { const T = new Pen(W, H); T.vline(x, 12, 5, C.ink).rect(x - 4, 18, 9, 11, "#e8512f").rect(x - 3, 17, 7, 13, "#e8512f").hline(x - 4, 21, 9, "#b23a20").hline(x - 4, 25, 9, "#b23a20").rect(x - 1, 18, 3, 11, "#ffb95c").hline(x - 2, 30, 5, C.ink).vline(x, 31, 3, "#d9a93a"); return T.paths(); };
  const light = (x, cls) => `<ellipse${cls} cx="${x + 0.5}" cy="23.5" rx="10.5" ry="${night ? 17 : 11}" fill="url(#gl)"/>`, a = 10, b = W - 11;
  const body = L.image() + `<radialGradient id="gl"><stop offset="0" stop-color="#ff9a5a" stop-opacity="${night ? 0.75 : 0.45}"/><stop offset=".5" stop-color="#ff9a5a" stop-opacity="${night ? 0.25 : 0.14}"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>` + eq + lamp(a) + lamp(b) + light(a, "") + light(b, ` class="bk"`);
  const css = `.bk{animation:bk 6s steps(1) infinite}@keyframes bk{0%,65%,100%{opacity:1}60%,70%{opacity:.15}75%{opacity:1}80%{opacity:.4}85%{opacity:1}}.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq 1s steps(5) infinite alternate}@keyframes eq{from{transform:scaleY(.14)}to{transform:scaleY(1)}}`;
  const push = d.repos[0];
  return svg({ w: W, h: H, scale, radius: 0, body, css, title: "Tonight on the island", desc: `Notes on a board. ${push ? `Last push: ${push.name}, ${push.date}. ` : ""}Last 7 days: ${d.week} contributions. ${d.track ? `Jukebox: ${d.track.title}, ${d.track.artist}. ` : ""}${d.next.days ? `${d.next.days} days to ${d.next.name}` : `Today is ${d.next.name}`}.` });
}
