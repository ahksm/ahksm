// The mailbox: a flyer pinned to it, with tabs to tear off (every tab is its own picture and its own link), and the void under everything.
import { rng, svg, textWidth, mix, seal } from "./pixel.mjs";
import { Pen, C, catSleep } from "./sprites.mjs";

const PAPER = "#f3e6c8", EDGE = "#d9c598", INK = "#2a2230", RED = "#c2362d";
const PORTRAIT = [ // a photo of me: 22 x 24
  "......................", "......hhhhhhhhh.......", "....hhhhhhhhhhhhh.....", "...hhhhhhhhhhhhhhh....", "...hhhhhhhhhhhhhhh....", "..hhhhssssshhshhhhh...", "..hhhsssssssssshhhh...", "..hhssssssssssssshh...", "..hssbbbsssbbbssssh...", "...sssssssssssssss....", "..ssswesssswessssss...", "..ssswesssswessssss...", "...sssssssssssssss....", "...ssssssSSsssssss....", "...sssssssssssssss....", "....ssssmmmmmssss.....", "....sssssmmmssss......", ".....ssssssssss.......", "......ssssssss........", "....ccSsssssSccc......", "..ccccccSSScccccccc...", ".cccccccccccccccccccc.", "cccccCcccccccccCcccccc", "cccccCcccccccccCcccccc"
];
const LAYOUT = {
  wide: { W: 320, H: 97, scale: 3.2, fit: [1692, 512], lines: [["Full-stack engineer.", 15, 27, INK, 2], ["Open to offers.", 15, 45, RED, 2], ["Tashkent, UTC+5. Uzbek, Russian, English.", 15, 66, "#6b5a3c", 1]], photo: [272, 25], take: [15, 82, "The tabs below work. Take one."] },
  phone: { W: 200, H: 140, scale: 2, lines: [["Full-stack", 11, 28, INK, 2], ["engineer.", 11, 45, INK, 2], ["Open to offers.", 11, 65, RED, 2], ["Tashkent, UTC+5.", 11, 88, "#6b5a3c", 1], ["Uzbek, Russian, English.", 11, 99, "#6b5a3c", 1]], photo: [158, 27], take: [11, 118, "The tabs work. Take one."] }
};

/** The flyer. Its lower edge is cut into tabs, and the tabs are the next six pictures: 2 % of the width is left free on both sides. */
export function flyer(layout = "wide") {
  const { W, H, scale, fit, lines, photo: [fx, fy], take } = LAYOUT[layout], L = new Pen(W, H), x0 = Math.round(W * 0.02), x1 = W - x0, top = 19;
  // the box itself: blue tin, a slot, a red flag, snow on top
  for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x), t = 4 + (e < 9 ? Math.round(9 - Math.sqrt(81 - (9 - e) ** 2)) : 0); L.vline(x, t, H - t, e < 2 ? "#255aa8" : "#2f6fd0").vline(x, t, 2, "#4d8de8"); const s = 3 + ((x * 7) % 19 < 8 ? 1 : 0) + ((x * 3) % 31 < 6 ? 1 : 0); L.vline(x, t - 3, s, "#f2f6ff").set(x, t - 3 + s, "#a9bfe0"); }
  const sx = Math.round(W / 2) - 40; L.rect(sx - 2, 9, 84, 7, "#255aa8").rect(sx, 10, 80, 5, "#10203c").hline(sx - 2, 16, 84, "#4d8de8");
  // the paper
  L.rect(x0 + 1, top + 1, x1 - x0, H - top - 1, "#1d4888").rect(x0, top, x1 - x0, H - top, PAPER).hline(x0, top, x1 - x0, "#fff6e0"); for (let y = top + 1; y < H; y++) L.set(x0, y, EDGE).set(x1 - 1, y, EDGE);
  for (let x = x0 + 3; x < x1 - 3; x += 5) L.hline(x, H - 3, 3, "#bfa878"); // cut here
  for (const [x, c] of [[x0 + 5, "#d8402e"], [x1 - 8, "#d8402e"]]) L.rect(x, top + 2, 3, 3, c).set(x, top + 2, "#ff9a8a").set(x + 3, top + 4, EDGE);
  for (const [t, x, y, c, s] of lines) L.text(x, y, t, c, s);
  // the photo, held with tape
  L.rect(fx - 1, fy - 1, 34, 36, "#c9b382").rect(fx - 2, fy - 2, 34, 36, "#ffffff").rect(fx, fy, 30, 27, "#8fc7b8").rect(fx, fy + 20, 30, 7, "#7ab3a5"); L.sprite(fx + 4, fy + 3, PORTRAIT, { h: "#2a211f", s: "#e0ab83", S: "#c98f68", b: "#2a211f", w: "#ffffff", e: C.ink, m: "#a8503c", c: "#3f6fb5", C: "#2c4f86" }).rect(fx + 10, fy - 4, 10, 4, "#e8d9a8").hline(fx + 10, fy - 1, 10, "#cfbd84");
  L.text(take[0], take[1], take[2], "#a8803c"); { const ax = take[0] + textWidth(take[2]) + 6; for (let k = 0; k < (layout === "wide" ? 3 : 1); k++) L.sprite(ax + k * 9, take[1] + 1, ["..#..", "..#..", "#.#.#", ".###.", "..#.."], { "#": RED }); }
  // a letter that goes in, and the flag
  const M = new Pen(W, H); M.rect(sx + 28, 1, 24, 11, "#ffffff").rect(sx + 28, 1, 24, 1, "#d5dbe4").line(sx + 28, 1, sx + 39, 7, "#b9c4d6").line(sx + 51, 1, sx + 40, 7, "#b9c4d6").rect(sx + 47, 9, 3, 2, "#c8392e");
  const F = new Pen(W, H), px = W - 24; F.vline(px, 4, 13, C.steelL).vline(px + 1, 4, 13, C.steelD).rect(px + 2, 4, 10, 6, "#ff5a4c").hline(px + 2, 9, 10, "#b23a20"); const D = new Pen(W, H); D.hline(px - 11, 15, 12, C.steelL).hline(px - 11, 16, 12, C.steelD).rect(px - 11, 9, 6, 6, "#ff5a4c").hline(px - 11, 14, 6, "#b23a20");
  const S = new Pen(W, H); S.rect(sx, 10, 80, 5, "#10203c"); // the dark of the slot, for the letter to vanish in
  const body = L.image() + seal(`<path fill="${PAPER}" d="M${x0} ${H - 1}h${x1 - x0}v3h-${x1 - x0}z"/>`) + `<clipPath id="in"><rect x="0" y="0" width="${W}" height="14"/></clipPath><g clip-path="url(#in)"><g class="lt">${M.paths()}</g></g><g class="dn">${D.paths()}</g><g class="up">${F.paths()}</g>`;
  const css = `.lt{animation:lt 8s steps(14) infinite}@keyframes lt{0%{transform:translateY(-13px)}17.5%,30%{transform:none}65%,100%{transform:translateY(14px)}}.up,.dn{animation:up 8s steps(1) infinite}.dn{animation-name:dn}@keyframes up{0%,95%,100%{opacity:0}65%{opacity:1}}@keyframes dn{0%,95%,100%{opacity:1}65%{opacity:0}}`;
  return svg({ w: W, h: H, scale, fit, radius: 0, body, css, still: ".lt,.dn{opacity:0}", title: "A flyer on the mailbox", desc: "Full-stack engineer. Open to offers. Tashkent, UTC+5. Uzbek, Russian, English. The tabs below are links." });
}

const TABS = { telegram: ["Telegram", "@itskasy"], email: ["Email", "write me"], torn: null, island: ["Island", "in 3D"], resume: ["Résumé", "one PDF"], sorevis: ["Sorevis", "platform"] };
/** The text of a tab runs from top to bottom, so the letters are turned by a quarter. */
const turned = (text, c) => { const T = new Pen(textWidth(text) + 2, 9); T.text(0, 0, text, c); return T; };
export function tabs() {
  const W = 40, H = 64, out = {};
  Object.entries(TABS).forEach(([name, words], i) => {
    const L = new Pen(W, H), r = rng(300 + i * 7);
    if (!words) { // somebody took this one
      for (let x = 0; x < W; x++) { const h = x < 1 || x > W - 2 ? 2 : 4 + Math.round(2 * Math.sin(x / 5) + r() * 3); L.vline(x, 0, h, PAPER).set(x, h, "#fff6e0"); }
    } else {
      L.rect(0, 0, W, 2, PAPER); for (let y = 2; y < H; y++) { const cut = y > H - 4 ? Math.round(r() * 1.6) : 0; if (y >= H - 1 - cut) continue; L.rect(1, y, W - 2, 1, PAPER); }
      for (let x = 1; x < W - 1; x++) { let y = H - 1; while (!L.get(x, y)) y--; if (r() < 0.35) L.set(x, y, null).px[y * W + x] = null; else L.set(x, y, EDGE); }
      L.vline(1, 3, H - 7, mix(PAPER, EDGE, 0.6)).vline(W - 2, 3, H - 7, EDGE);
      [[words[0], INK, 28], [words[1], RED, 14]].forEach(([t, c, base]) => { const T = turned(t, c), y0 = 6 + Math.round((H - 14 - textWidth(t)) / 2); for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.get(x, y)) L.set(base - y, y0 + x, c); });
    }
    const sway = [0.8, 1.2, 0, 1, 0.6, 1.4][i], dur = [4, 5, 0, 6, 4, 5][i];
    out[`tab-${name}`] = svg({ w: W, h: H, scale: 4, fit: [677, 1080], radius: 0, body: seal(`<path fill="${PAPER}" d="M-1 -2h42v3h-42z"/>`) + `<g class="sw">${L.paths()}</g>`, css: words ? `.sw{animation:sw ${dur}s steps(4) -${i * 0.7}s infinite alternate}@keyframes sw{from{transform:skewX(-${sway}deg)}to{transform:skewX(${sway}deg)}}` : "", title: words ? words[0] : "A torn-off tab", desc: words ? `A tab to tear off: ${words.join(", ")}.` : "Somebody already took this one." });
  });
  return out;
}

/** The end of the page: whoever scrolled this far fell out of the island. */
export function theVoid() {
  const W = 256, H = 66, L = new Pen(W, H), r = rng(404), S = new Pen(W, H);
  for (let y = 0; y < H; y++) L.hline(0, y, W, y < 22 ? "#0d0f1c" : y < 44 ? "#0a0b16" : "#07080f"); for (let k = 0; k < 60; k++) L.set(Math.floor(r() * W), 16 + Math.floor(r() * (H - 16)), k % 4 ? "#2a3050" : "#7d88bd");
  // the last blocks of rock, with holes in them
  for (let x = 0; x < W; x += 4) for (let y = 0; y < 5; y++) { const depth = 3 + Math.round(1.6 * Math.sin(x / 17) + r() * 1.7) - (x > 24 && x < 60 ? 2 : 0); if (y < depth) L.rect(x, y * 4, 4, 4, ["#3f4462", "#292c41", "#30344c", "#1f2233", "#4c5170"][Math.floor(r() * 5)]); }
  for (const x of [70, 118, 164, 236]) { const n = 3 + Math.floor(r() * 5); let y = 0; while (/^#(3f4462|292c41|30344c|1f2233|4c5170)$/.test(L.get(x, y) ?? "")) y++; L.vline(x, y, n, "#8fc9ee").vline(x + 1, y, n - 2, "#5f9fd0"); }
  const a = "You fell out", b = "of the README"; for (const [t, y] of [[a, 24], [b, 42]]) L.text(43, y + 1, t, "#8f2620", 2).text(42, y, t, "#fff1d0", 2);
  // the sign: a way back
  const sx = 204, sy = 30; L.vline(sx + 6, 12, sy - 12, C.steelD).vline(sx + 40, 12, sy - 12, C.steelD); for (let y = 13; y < sy; y += 2) L.set(sx + 6, y, C.steelL).set(sx + 40, y, C.steelL); L.rect(sx, sy, 47, 25, C.woodD).rect(sx + 1, sy + 1, 45, 23, "#8a5a38").hline(sx + 1, sy + 1, 45, "#a87148").hline(sx + 1, sy + 12, 45, "#7b4e30").text(sx + 3, sy + 14, "Respawn", "#ffe7b0").sprite(sx + 20, sy + 3, ["...#...", "..###..", ".#####.", "#######", "..###..", "..###..", "..###.."], { "#": "#ffd451" });
  // me, turning over and over, and the cat, who does not mind
  const pal = { h: "#2a211f", s: C.skin, c: "#3f6fb5", p: "#2f3346", b: "#8d94a8", e: C.ink }, up = ["..hhhh..", ".hhhhhh.", ".hsesse.", "..ssss..", "s.cccc.s", "cccccccc", "..cccc..", "..cccc..", "..pppp..", ".pp..pp.", ".b....b."];
  const rot = (rows) => Array.from({ length: Math.max(...rows.map((q) => q.length)) }, (_, i) => rows.map((q) => q[i] ?? ".").reverse().join("")), poses = [up]; for (let k = 0; k < 3; k++) poses.push(rot(poses[k]));
  const me = poses.map((rows, i) => { const P = new Pen(12, 12); P.sprite(rows[0].length < 10 ? 2 : 0, rows.length < 10 ? 2 : 0, rows, pal); return `<g class="q q${i}">${P.paths()}</g>`; }).join(""), K = new Pen(14, 6); catSleep(K, 0, 0, "#e9a24e", "#b8752c");
  const css = `.me{animation:dn 6s steps(30) infinite}.kt{animation:dn 8s steps(40) -3s infinite}@keyframes dn{from{transform:translateY(-6px)}to{transform:translateY(74px)}}.q{animation:q .8s steps(1) infinite}@keyframes q{0%{opacity:1}25%,100%{opacity:0}}.q0{animation-delay:0s}.q1{animation-delay:-.6s}.q2{animation-delay:-.4s}.q3{animation-delay:-.2s}.sg{animation:sg 1.2s steps(1) infinite}@keyframes sg{50%{opacity:0}}`;
  S.rect(sx + 1, sy + 24, 45, 1, "#ffd451");
  return svg({ w: W, h: H, body: `${L.image()}<g transform="translate(7 0)"><g class="me">${me}</g></g><g transform="translate(24 0)"><g class="kt">${K.paths()}</g></g><g class="sg">${S.paths()}</g>`, css, still: ".q1,.q2,.q3{opacity:0}.me{transform:translateY(32px)}.kt{transform:translateY(24px)}", title: "You fell out of the README", desc: "Broken rock above, stars below. I'm falling and turning over, and so is a sleeping cat. A sign says: Respawn." });
}
