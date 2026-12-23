// The island, sawn in half: one picture cut into tiles, every tile a link (a clickable map without any script).
// There is no background: GitHub's own page is the sky. Themes: "night" for the dark page, "day" for the light one.
import { rng, esc, textWidth, mix, calm, seal } from "./pixel.mjs";
import { Pen as Layer, C, PAGE, person, cat, catSleep, roof, pine } from "./sprites.mjs";

export const W = 480, H = 456;
const GROUND = 130;
/** The tiles of the map: grid rectangles. Widths are 1/2 or 1/4 of the picture, so percentages add up exactly. */
export const TILES = {
  me: [0, 0, 240, 138], world: [240, 0, 120, 138], mail: [360, 0, 120, 138],
  sorevis: [0, 138, 240, 86], workshop: [240, 138, 240, 86],
  rec: [0, 224, 240, 83], archive: [240, 224, 240, 83],
  genesis: [0, 307, 480, 149]
};
const THEMED = new Set(["me", "world", "mail"]); // the rooms under the ground look the same by day and by night

const lerp = (pts, y) => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); } return pts.at(-1)[1]; };
const LEFT = [[128, 14], [134, 9], [160, 8], [200, 13], [224, 21], [252, 31], [298, 43], [320, 58], [358, 82], [390, 104], [410, 150], [424, 204], [431, 246]];
const RIGHT = [[128, 466], [134, 471], [158, 473], [200, 467], [224, 458], [252, 449], [298, 437], [320, 423], [358, 398], [390, 376], [408, 332], [422, 286], [431, 250]];

export function island(d, theme) {
  const p = PAGE[theme], night = theme === "night", r = rng(20220708); // the day of the first repository
  let S = new Layer(W, H); // everything that does not move
  const anim = []; // {box:[x0,y0,x1,y1], svg}
  const move = (cls, box, draw, style = "") => { const L = new Layer(W, H); draw(L); style = style.replace(/(?<=delay:)-?[\d.]+/, (v) => +(Math.round(v * 5) / 5).toFixed(1)); anim.push({ box, svg: `<g class="${cls}"${style ? ` style="${style}"` : ""}>${L.paths()}</g>` }); };
  const two = (box, a, b, time = 1) => { const dur = +(Math.max(1, Math.round(time / 0.4)) * 0.4).toFixed(1); move("f1", box, a, `animation-duration:${dur}s`); move("f2", box, b, `animation-duration:${dur}s`); };
  const glow = (id, x, y, rad, color, o = 0.6, cls = "") => anim.push({ box: [x - rad, y - rad, x + rad, y + rad], svg: `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${o}"/><stop offset=".5" stop-color="${color}" stop-opacity="${o * 0.32}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle${cls ? ` class="${cls}"` : ""} cx="${x}" cy="${y}" r="${rad}" fill="url(#${id})"/>` });

  // ===== the sky is the page itself: only what floats in it =====
  const mx = 446, my = 20;
  if (night) {
    for (let k = 0; k < 74; k++) { const x = Math.floor(r() * W), y = Math.floor(r() * 112); if (y > 2 && y < 46 && x > 64 && x < 416) continue; S.set(x, y, k % 3 ? "#6f7cae" : "#e9eeff"); if (k % 12 === 0) move("tw", [x, y, x, y], (L) => L.set(x, y - 1, "#cdd8ff").set(x - 1, y, "#cdd8ff").set(x + 1, y, "#cdd8ff").set(x, y + 1, "#cdd8ff"), `animation-delay:-${k % 5}s`); }
    // the moon in its real phase: a terminator ellipse over the disc
    const f = d.moon ?? 0.5, R = 11, cos = Math.cos(2 * Math.PI * f);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      if (x * x + y * y > R * R + 2) continue;
      const edge = Math.sqrt(Math.max(0, R * R - y * y)) * cos, lit = f < 0.5 ? x >= edge : x <= -edge;
      const crater = (x + 4) ** 2 + (y - 3) ** 2 < 6 || (x - 3) ** 2 + (y + 4) ** 2 < 8 || (x - 5) ** 2 + (y - 5) ** 2 < 3;
      S.set(mx + x, my + y, lit ? (crater ? "#d9d2ad" : "#f6f0d2") : (x * x + y * y > (R - 1) ** 2 ? "#3a4469" : "#262e4d"));
    }
    glow("mg", mx, my, 20, "#f4efd0", 0.4);
  } else {
    S.ellipse(mx, my, 13, 13, "#ffe9a6").ellipse(mx, my, 10, 10, "#ffd451");
    for (const [cx, cy, n, c] of [[22, 58, 4, 0], [382, 62, 3, 1], [222, 62, 3, 2]]) move("drift", [cx - 20, cy - 12, cx + n * 9 + 20, cy + 8], (L) => { for (let k = 0; k < n; k++) L.ellipse(cx + k * 9, cy - (k % 2) * 3, 8, 4, "#dbe7f4"); for (let k = 0; k < n; k++) L.ellipse(cx + k * 9, cy - 1 - (k % 2) * 3, 7, 3, "#eef4fb"); }, `animation-duration:${24 + c * 24}s`);
  }
  // the name, in the sky
  const name = "ABDURAKHMAN KASYMOV", nx = Math.round((W - textWidth(name, 3)) / 2);
  S.text(nx + 1, 4, name, p.shade, 3); S.text(nx, 3, name, p.title, 3);
  const sub = "FULL-STACK ENGINEER, TASHKENT"; S.text(Math.round((W - textWidth(sub, 2)) / 2), 31, sub, p.sub, 2);
  // a dark GitHub on a light computer with less motion gets the day tiles (see picture() in live-text.mjs): dark blue letters on black. The night ones light up over them
  if (!night) move("dk", [nx, 3, W - nx, 45], (L) => L.text(nx + 1, 4, name, PAGE.night.shade, 3).text(nx, 3, name, PAGE.night.title, 3).text(Math.round((W - textWidth(sub, 2)) / 2), 31, sub, PAGE.night.sub, 2));

  // ===== the rock =====
  const wob = (a, seed) => { const n = rng(seed), v = Array.from({ length: 60 }, () => n() * 2 - 1); return (y) => { const i = Math.floor(y / 9), t = (y % 9) / 9; return a * (v[i % 60] * (1 - t) + v[(i + 1) % 60] * t); }; };
  const wl = wob(4, 5), wr = wob(4, 9), L0 = (y) => Math.round(lerp(LEFT, y) + wl(y)), R0 = (y) => Math.round(lerp(RIGHT, y) + wr(y));
  const ground = (x) => Math.round(GROUND - 2.4 * Math.sin((x - 10) / 150) - 1.4 * Math.sin(x / 23));
  const strata = [[150, ["#6b4a39", "#5d3f31", "#7b5744"]], [224, ["#574139", "#4b3732", "#67504a"]], [307, ["#4a4a5c", "#40404f", "#5b5b70"]], [404, ["#3c4059", "#34374d", "#4c5170"]], [H, ["#30344c", "#292c41", "#3f4462"]]];
  const inside = (x, y) => y >= 126 && y <= 431 && x >= L0(y) && x <= R0(y);
  const shade = (y) => strata.find(([to]) => y < to)[1];
  for (let y = 126; y <= 431; y++) for (let x = L0(y); x <= R0(y); x++) { if (y < ground(x)) continue; const near = strata.find(([to]) => to > y && to - y <= 3 && to < H); const c = near && (x + y) % 2 ? strata[strata.indexOf(near) + 1][1][0] : shade(y)[0]; S.set(x, y, c); }
  for (let k = 0; k < 620; k++) { const y = 136 + Math.floor(r() * 292), x = Math.floor(L0(y) + r() * (R0(y) - L0(y))), dark = r() < 0.55, w = 2 + Math.floor(r() * 5); for (let j = 0; j < 1 + (k % 3 === 0 ? 1 : 0); j++) for (let i = 0; i < w; i++) if (inside(x + i, y + j)) S.set(x + i, y + j, shade(y)[dark ? 1 : 2]); }
  // ore, light rim on the left, dark rim on the right
  const ORE = [["#e08a4a", "#b8642c"], ["#7ff0e0", "#3fae9e"], ["#ffd76a", "#c99a2e"], ["#d56bff", "#8f3dbb"]];
  for (let k = 0; k < 24; k++) { const y = 230 + Math.floor(r() * 178), x = Math.floor(L0(y) + 4 + r() * (R0(y) - L0(y) - 8)), o = ORE[k % 4]; S.set(x, y, o[0]).set(x + 1, y, o[1]).set(x, y + 1, o[1]).set(x + 2, y + 1, o[0]).set(x + 1, y + 2, o[0]); }
  for (let y = 132; y <= 430; y++) { S.set(L0(y), y, shade(y)[2]).set(L0(y) + 1, y, shade(y)[2]).set(R0(y), y, shade(y)[1]); }
  // the snow cap, hanging over both edges
  for (let x = L0(130) - 2; x <= R0(130) + 2; x++) { const g = ground(x), t = 5 + ((x * 13) % 7 < 3 ? 1 : 0) + ((x * 5) % 23 < 4 ? 2 : 0); S.vline(x, g, t, p.snow).set(x, g + t - 1, p.snowM).set(x, g + t, p.snowD); if (!night) S.set(x, g - 1, p.line); }
  for (const [x, l] of [[8, 4], [9, 6], [10, 5], [470, 4], [471, 6], [472, 3]]) S.vline(x, 131, l, p.snow).set(x, 131 + l, p.snowD);

  // ===== on top =====
  const G = (x) => ground(x) + 1;
  // the pagoda gate of the 3D island
  { const cx = 62, b = G(62);
    for (const x of [30, 44, 78, 92]) S.rect(x, b - 36, 4, 36, C.red).vline(x + 3, b - 36, 36, C.redD);
    S.rect(34, b - 30, 10, 30, "#9c6b3f").rect(82, b - 30, 10, 30, "#9c6b3f").rect(48, b - 24, 30, 24, night ? "#2a1712" : "#5a3524");
    for (const x of [36, 84]) S.rect(x, b - 24, 6, 14, p.win).vline(x + 3, b - 24, 14, C.wood).hline(x, b - 17, 6, C.wood);
    S.rect(52, b - 20, 9, 20, C.red).rect(65, b - 20, 9, 20, C.red).vline(56, b - 20, 20, C.redD).vline(69, b - 20, 20, C.redD).rect(61, b - 20, 4, 20, night ? "#ffb95c" : "#ffe3a0");
    S.rect(26, b - 40, 74, 5, C.cream).hline(26, b - 36, 74, C.creamD).rect(28, b - 33, 70, 2, "#d9793a");
    roof(S, cx, b - 54, 48, 12, 7, p, 26);
    S.rect(38, b - 63, 50, 9, C.cream).rect(38, b - 58, 50, 2, "#d9793a"); for (const x of [42, 52, 62, 72, 82]) S.rect(x, b - 63, 3, 9, C.red);
    for (const x of [46, 56, 66, 76]) S.rect(x, b - 62, 5, 4, p.win);
    roof(S, cx + 1, b - 78, 33, 13, 6, p, 9);
    S.rect(55, b - 81, 3, 4, C.maroonL).rect(68, b - 81, 3, 4, C.maroonL).set(54, b - 82, C.cream).set(71, b - 82, C.cream);
    if (night) { glow("p1", 39, b - 17, 14, C.amber, 0.5, "fl"); glow("p2", 87, b - 17, 14, C.amber, 0.5, "fl"); glow("p3", 63, b - 60, 24, C.amber, 0.35); }
    for (const x of [30, 95]) { S.vline(x, b - 38, 3, C.ink).rect(x - 3, b - 35, 6, 8, "#e8512f").hline(x - 3, b - 32, 6, "#b23a20").hline(x - 2, b - 27, 4, C.ink); if (night) glow(`pl${x}`, x, b - 31, 11, "#ff9a5a", 0.7, "fl"); }
  }
  // sakura under snow, petals
  { const b = G(134);
    S.rect(132, b - 26, 5, 27, C.wood).vline(136, b - 26, 27, C.woodD).line(134, b - 24, 122, b - 38, C.wood).line(135, b - 24, 122, b - 37, C.wood).line(136, b - 22, 148, b - 36, C.woodD).line(136, b - 23, 148, b - 37, C.wood);
    const blobs = [[118, 44, 12, 8], [134, 52, 15, 10], [151, 45, 13, 9], [126, 37, 9, 6], [145, 36, 10, 6]];
    for (const [x, u, rx, ry] of blobs) S.ellipse(x, b - u + 2, rx, ry, p.pink[2]);
    for (const [x, u, rx, ry] of blobs) S.ellipse(x, b - u, rx, ry, p.pink[0]);
    for (const [x, u, rx, ry] of blobs) { S.ellipse(x - 2, b - u - 2, rx - 4, ry - 3, p.pink[1]); for (let k = 0; k < 14; k++) S.set(x - rx + 2 + Math.floor(r() * (rx * 2 - 4)), b - u - 3 + Math.floor(r() * 9), k % 2 ? p.pink[2] : p.pink[1]); for (let i = -rx + 4; i <= rx - 5; i++) { const yy = b - u - Math.round(ry * Math.sqrt(1 - (i / rx) ** 2)); S.set(x + i, yy, p.snow); if ((i + 40) % 5) S.set(x + i, yy + 1, p.snow); if ((i + 40) % 7 < 3) S.set(x + i, yy + 2, p.snowM); } }
    for (let k = 0; k < 7; k++) { const x = 112 + k * 8, y0 = b - 40 + (k % 3) * 5; move("petal", [x - 10, y0, x + 14, b], (L) => L.rect(x, y0, 2, 1, p.pink[k % 2]).set(x, y0 + 1, p.pink[2]), `animation-delay:-${(k * 1.7).toFixed(1)}s`); }
  }
  // a stone lantern
  { const x = 172, b = G(172), a = "#8d94a8", a2 = "#646a80";
    S.rect(x - 5, b - 3, 11, 3, a2).rect(x - 2, b - 13, 5, 10, a).vline(x + 2, b - 13, 10, a2).rect(x - 5, b - 16, 11, 3, a2).rect(x - 4, b - 23, 9, 7, a).rect(x - 2, b - 22, 5, 5, "#ffd27a").vline(x, b - 22, 5, "#fff4cc").rect(x - 7, b - 25, 15, 2, a2).rect(x - 5, b - 27, 11, 2, p.snow).rect(x - 2, b - 29, 5, 2, p.snow).set(x, b - 30, a);
    glow("ln", x + 0.5, b - 19.5, night ? 26 : 12, "#ffd27a", night ? 0.75 : 0.5, "fl"); }
  // me: a crate, a laptop, a cat
  { const x = 192, b = G(196);
    S.rect(x, b - 8, 12, 8, "#9a673f").hline(x, b - 8, 12, "#c08a58").hline(x, b - 4, 12, C.woodD).vline(x + 6, b - 8, 8, C.woodD);
    person(S, x + 1, b - 22, { top: "#3f6fb5", topD: "#2c4f86", arms: "front", sit: true, legs: "#2f3346" });
    S.rect(x + 8, b - 12, 9, 1, C.steel).line(x + 16, b - 13, x + 18, b - 19, C.steelD).line(x + 17, b - 13, x + 19, b - 19, C.steelD);
    two([x + 8, b - 14, x + 12, b - 12], (L) => L.set(x + 9, b - 13, C.skin).set(x + 12, b - 13, C.skin), (L) => L.set(x + 10, b - 13, C.skin).set(x + 13, b - 13, C.skin), 0.6);
    S.vline(x + 9, b - 11, 11, "#2f3346").vline(x + 10, b - 11, 11, "#2f3346").rect(x + 9, b - 1, 4, 1, C.ink);
    glow("lp", x + 14, b - 16, night ? 12 : 7, "#bfe3ff", night ? 0.7 : 0.6); cat(S, 209, b - 6, "#e9a24e", "#b8752c", false); }
  // the New Year tree (15 December to 14 January), a pine for the rest of the year
  { const x = 229, b = G(229); pine(S, x, b, 44, p, r);
    if (d.season?.newYear) { S.sprite(x - 3, b - 49, ["...#...", "..###..", "#######", ".#####.", ".##.##."], { "#": "#ffd451" }); const at = [[-2, 34], [3, 30], [-5, 25], [1, 23], [5, 19], [-7, 16], [-1, 14], [7, 11], [-9, 8], [3, 7], [9, 5]], col = ["#ff5a4c", "#ffd451", "#5fd3ff", "#ff8ad0"];
      two([x - 12, b - 46, x + 12, b], (L) => at.forEach(([i, j], k) => k % 2 && L.rect(x + i, b - j, 2, 2, col[k % 4])), (L) => at.forEach(([i, j], k) => k % 2 || L.rect(x + i, b - j, 2, 2, col[k % 4])), 1.6);
      S.rect(x - 11, b - 5, 6, 5, "#c8392e").vline(x - 8, b - 5, 5, "#ffd451").rect(x + 6, b - 4, 5, 4, "#2f8a6a").vline(x + 8, b - 4, 4, "#f8f6ee"); if (night) glow("tg", x, b - 20, 24, "#ffd9a0", 0.35, "fl"); }
    // between the sakura and the lantern: a pot of sumalak for Navruz, a cake on my birthday
    if (d.season?.navruz) { const y = G(152);
      S.rect(140, y - 3, 3, 3, "#4a4f60").rect(153, y - 3, 3, 3, "#4a4f60").rect(138, y - 13, 20, 2, "#6b7186").rect(139, y - 11, 18, 5, "#2b2f3d").rect(141, y - 6, 14, 2, "#2b2f3d").rect(140, y - 13, 16, 1, "#b5763a");
      two([140, y - 6, 156, y], (L) => L.sprite(144, y - 4, ["..#..#.", ".#Y##Y#", "#YYYYY#"], { "#": "#e8562a", Y: "#ffb43a" }), (L) => L.sprite(144, y - 4, [".#..#..", "#Y##Y#.", "#YYYYY#"], { "#": "#e8562a", Y: "#ffb43a" }), 0.4);
      move("stir", [146, y - 18, 169, y], (L) => { person(L, 158, y - 16, { top: "#3f8a5a", hair: "#2a211f", arms: "front", flip: true }); L.line(157, y - 6, 150, y - 16, C.woodL).rect(148, y - 17, 3, 2, C.woodL); }); glow("sm", 148, y - 5, 16, "#ff9a3a", 0.5, "fl"); }
    if (d.season?.birthday) { const x = 143, y = G(151), cream = "#fff6ee";
      S.rect(x - 2, y - 5, 20, 2, C.woodL).rect(x, y - 3, 2, 3, C.wood).rect(x + 14, y - 3, 2, 3, C.wood).rect(x + 1, y - 12, 14, 7, "#e8759c").hline(x + 1, y - 12, 14, cream).hline(x + 1, y - 6, 14, "#c9557e").rect(x + 4, y - 17, 8, 5, "#8a4b32").hline(x + 4, y - 17, 8, cream);
      for (const [i, n] of [[1, 2], [4, 1], [6, 3], [9, 1], [11, 2], [14, 3]]) S.vline(x + i, y - 11, n, cream); for (const [i, n] of [[5, 2], [8, 1], [10, 2]]) S.vline(x + i, y - 16, n, cream);
      const candles = [[5, "#4aa8e8"], [8, "#e8a52a"], [10, "#d45aa0"]]; for (const [i, c] of candles) S.vline(x + i, y - 21, 4, c);
      two([x + 3, y - 25, x + 13, y - 21], (L) => candles.forEach(([i]) => L.vline(x + i, y - 24, 2, "#ffb43a").set(x + i, y - 22, "#ffe08a")), (L) => candles.forEach(([i]) => L.set(x + i, y - 23, "#ff8a3a").set(x + i, y - 22, "#ffe08a")), 0.5); glow("ck", x + 8, y - 22, night ? 14 : 8, "#ffcf7a", night ? 0.7 : 0.5, "fl"); } }
  // the torii: the way into the 3D island
  { const x = 268, b = G(300);
    S.rect(x + 8, b - 44, 5, 44, C.red).rect(x + 51, b - 44, 5, 44, C.red).vline(x + 12, b - 44, 44, C.redD).vline(x + 55, b - 44, 44, C.redD).rect(x + 6, b - 3, 9, 3, "#3a3f55").rect(x + 49, b - 3, 9, 3, "#3a3f55");
    S.rect(x + 1, b - 40, 62, 4, C.red).hline(x + 1, b - 37, 62, C.redD);
    for (let i = -6; i <= 70; i++) { const up = Math.round(4 * (Math.abs(i - 32) / 38) ** 4); S.vline(x + i, b - 54 - up, 3, C.ink).vline(x + i, b - 51 - up, 4, C.red).set(x + i, b - 55 - up, p.snow).set(x + i, b - 56 - up, (i * 5 + 60) % 9 < 7 ? p.snow : p.snowM); }
    S.rect(x + 24, b - 50, 17, 13, C.ink).rect(x + 25, b - 49, 15, 11, "#e9c25a").text(x + 27, b - 47, "3D", C.ink);
    // a portal shimmering between the posts
    const cols = night ? ["#5b3bb0", "#7c56d8", "#a98bff"] : ["#8f73e0", "#a98bff", "#cbb8ff"];
    for (let y = b - 36; y < b; y++) for (let i = 13; i < 51; i++) { const v = Math.sin(i * 0.35 + Math.sin(y * 0.22) * 2.2) + Math.sin(y * 0.31 + i * 0.12); S.set(x + i, y, v > 0.9 ? cols[2] : v > -0.3 ? cols[1] : cols[0]); }
    for (let k = 0; k < 9; k++) { const sx = x + 16 + ((k * 13) % 32), sy = b - 2 - ((k * 7) % 8); move("rise", [sx, b - 40, sx + 2, b], (L) => L.rect(sx, sy, 2, 2, cols[2]), `animation-delay:-${(k * 0.6).toFixed(1)}s`); }
    glow("tp", x + 32, b - 18, 38, "#a98bff", night ? 0.55 : 0.3, "fl");
    person(S, x + 26, b - 14, { top: "#d9793a", hair: "#4a2c1e", arms: "up" }); }
  pine(S, 348, G(348), 38, p, r); pine(S, 254, G(254), 26, p, r);
  // the mailbox and what flies out of it
  { const x = 372, b = G(376);
    S.rect(x + 5, b - 14, 3, 14, C.wood).rect(x, b - 25, 14, 11, "#2f6fd0").hline(x + 1, b - 26, 12, "#4d8de8").rect(x, b - 25, 4, 11, "#255aa8").rect(x + 6, b - 21, 6, 1, C.ink).vline(x + 14, b - 30, 9, C.steelD).rect(x + 15, b - 30, 4, 3, "#ff5a4c").hline(x + 1, b - 27, 12, p.snow);
    const plane = ["........##", ".....#####", "..########", "#######.##", "..###..##.", "..##..##..", "..#...#..."], pc = night ? "#d6ecff" : "#4a90d9";
    for (let k = 0; k < 2; k++) move("plane", [360, 40, 480, 120], (L) => L.sprite(x + 2, b - 34, plane, { "#": pc }), `animation-delay:-${k * 4}s`); }
  // the glass dome: Genesis is under it, all the way down
  { const cx = 426, b = G(426);
    S.rect(404, b - 16, 45, 16, "#c9a878").rect(404, b - 16, 45, 2, C.creamD); for (let x = 406; x < 448; x += 8) S.rect(x, b - 12, 5, 8, p.win).vline(x + 2, b - 12, 8, C.wood);
    roof(S, cx, b - 25, 33, 7, 4, p, 16);
    for (let y = -24; y <= 0; y++) { const hw = Math.round(22 * Math.sqrt(1 - (y / 25) ** 2)); for (let i = -hw; i <= hw; i++) { const rib = Math.abs(i) === hw || y % 8 === 0 || Math.abs(Math.round(i * 2.1 / Math.max(1, hw / 10))) % 9 === 0; S.set(cx + i, b - 26 + y, rib ? p.glass[1] : (i + y) % 5 === 0 ? p.glass[2] : p.glass[0]); } }
    S.vline(cx, b - 56, 5, C.cream).set(cx, b - 57, "#ff5a4c");
    glow("dm", cx, b - 38, 34, "#a9ffe6", night ? 0.6 : 0.25, "fl");
    if (night) anim.push({ box: [390, 0, 462, 90], svg: `<linearGradient id="bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bff7e4" stop-opacity=".34"/><stop offset="1" stop-color="#bff7e4" stop-opacity="0"/></linearGradient><path fill="url(#bm)" d="M414 ${b - 50}L396 34H456L438 ${b - 50}z"/>` }); }

  // ===== plates: every room has its name on the beam above it =====
  const plate = (x, y, label, bg = C.wood, fg = "#ffe7b0") => { const w = textWidth(label, 2) + 10; S.rect(x, y, w, 18, C.woodD).rect(x + 1, y + 1, w - 2, 16, bg).hline(x + 1, y + 1, w - 2, mix(bg, "#ffffff", 0.2)).text(x + 5, y + 2, label, fg, 2); for (const i of [2, w - 4]) S.set(x + i, y + 14, C.woodD); return w; };
  /** An empty room: wall, floor boards, beams and a dark frame where the saw went. */
  const room = (x, y, w, h, wall, wallD, floor = "#9a673f", floorD = "#7a4b30") => {
    S.rect(x - 2, y - 2, w + 4, h + 4, C.woodD).rect(x, y, w, h, wall).hline(x, y, w, wallD).hline(x, y + 1, w, wallD);
    S.rect(x, y + h - 5, w, 5, floor).hline(x, y + h - 5, w, "#c08a58"); for (let i = 7; i < w; i += 14) S.vline(x + i, y + h - 4, 4, floorD);
  };

  // ===== −1 left: Sorevis, four services on one system =====
  { const x = 28, y = 158, w = 202, h = 62, f = y + h - 5;
    room(x, y, w, h, C.emerald, C.emeraldD); plate(x + 2, 139, "SOREVIS", C.emeraldD, C.amber);
    for (let i = 0; i < w; i += 8) S.vline(x + i, y + 2, h - 7, "#0c4433");
    const bay = [x + 1, x + 51, x + 101, x + 151];
    for (const bx of bay.slice(1)) S.rect(bx - 1, y, 2, h - 5, C.woodD);
    // the counter line of lamps
    for (const [i, bx] of bay.entries()) { S.vline(bx + 24, y + 2, 3, C.ink).rect(bx + 21, y + 5, 7, 3, C.amberD); glow(`s${i}`, bx + 24, y + 12, 26, C.amber, 0.42); }
    // 1. a home visit: a plumber under a sink
    { const b = bay[0]; S.rect(b + 26, f - 22, 20, 3, "#e9edf5").rect(b + 28, f - 19, 16, 5, "#c3cbdb").rect(b + 34, f - 14, 3, 8, C.steel).rect(b + 34, f - 7, 8, 3, C.steel).vline(b + 36, f - 30, 8, C.steel).hline(b + 32, f - 30, 5, C.steel); S.rect(b + 27, f - 45, 17, 12, "#8fc7e8").rect(b + 28, f - 44, 15, 10, "#c6e8f8").line(b + 30, f - 36, b + 36, f - 43, "#ffffff");
      move("drip", [b + 32, f - 30, b + 33, f], (L) => L.rect(b + 32, f - 28, 1, 2, "#7fd3ff")); person(S, b + 8, f - 16, { hat: C.red, top: "#e8edf5", apron: "#3f6fb5", legs: "#3f6fb5", arms: "reach" }); S.line(b + 16, f - 9, b + 21, f - 12, C.steelL).rect(b + 20, f - 14, 3, 3, C.steelL); S.rect(b + 15, f - 5, 10, 5, C.red).hline(b + 17, f - 6, 6, C.ink).hline(b + 15, f - 3, 10, C.redD); }
    // 2. online: a tutor and a pupil on the screen
    { const b = bay[1]; S.rect(b + 20, f - 36, 26, 19, C.ink).rect(b + 21, f - 35, 24, 17, "#2a5f8f"); S.sprite(b + 29, f - 33, [".hhhhhh.", "hhhhhhhh", "hssssssh", "hsesseh.", ".ssssss.", "..ssss..", ".cccccc.", "cccccccc", "cccccccc", "cccccccc", "cccccccc"], { h: "#5a2f1c", s: C.skin, e: C.ink, c: "#e8739a" }); S.rect(b + 40, f - 33, 3, 3, "#ff5a4c");
      S.rect(b + 14, f - 13, 32, 2, C.woodL).vline(b + 16, f - 11, 11, C.wood).vline(b + 43, f - 11, 11, C.wood).rect(b + 31, f - 17, 4, 4, C.ink); person(S, b + 5, f - 16, { top: "#7a4fd0", arms: "reach", hair: "#1f1a1a" }); S.rect(b + 38, f - 16, 5, 3, "#ffffff").rect(b + 25, f - 14, 7, 1, C.steelL);
      two([b + 21, f - 26, b + 27, f - 20], (L) => L.set(b + 33, f - 28, C.redD).set(b + 34, f - 28, C.redD), (L) => L.rect(b + 33, f - 28, 2, 2, C.redD), 1); }
    // 3. a group class
    { const b = bay[2]; S.rect(b + 4, f - 42, 40, 16, "#c9e7f5").rect(b + 4, f - 30, 40, 4, "#e9f2f7").vline(b + 24, f - 42, 16, C.woodD).rect(b + 3, f - 43, 42, 1, C.woodD); for (const i of [2, 17, 32]) S.rect(b + i, f - 1, 14, 2, ["#e8739a", "#5fd3ff", "#ffd451"][(i / 15) | 0]);
      const who = [[5, "#e8739a", "#2a211f"], [20, "#3fae9e", "#6b3a1e"], [35, "#d9793a", "#1f1a1a"]];
      two([b + 3, f - 18, b + 45, f], (L) => who.forEach(([i, c, h2]) => person(L, b + i, f - 16, { top: c, hair: h2, arms: "up", legs: "#3a3f55" })), (L) => who.forEach(([i, c, h2]) => person(L, b + i, f - 16, { top: c, hair: h2, arms: "down", legs: "#3a3f55" })), 1.8); }
    // 4. an order: a cake for Saturday
    { const b = bay[3]; S.rect(b + 3, f - 42, 42, 2, C.woodL).rect(b + 6, f - 48, 6, 6, "#e8d0a0").rect(b + 16, f - 50, 5, 8, "#c96a4a").rect(b + 26, f - 47, 8, 5, "#f3d6dc").rect(b + 37, f - 49, 5, 7, "#8fc7a0"); person(S, b + 5, f - 16, { hat: "#ffffff", top: "#ffffff", apron: "#f3b6c6", arms: "reach", hair: "#5a2f1c" });
      S.rect(b + 17, f - 11, 28, 2, C.woodL).vline(b + 19, f - 9, 9, C.wood).vline(b + 42, f - 9, 9, C.wood); S.rect(b + 21, f - 16, 18, 5, "#f7d6df").hline(b + 21, f - 16, 18, "#ffffff").rect(b + 24, f - 21, 12, 5, "#fff3e6").hline(b + 24, f - 18, 12, "#e8739a").rect(b + 27, f - 25, 6, 4, "#f7d6df").set(b + 30, f - 27, "#ff5a4c").set(b + 29, f - 26, "#ff5a4c").set(b + 30, f - 26, "#ff5a4c"); }
    // what lands in the app, one after another
    [["BOOKED", 0], ["PAID", 1], ["+1", 2], ["READY", 3]].forEach(([t, i]) => { const tw = textWidth(t) + 8, bx = bay[i] + 24 - Math.round(tw / 2), by = y + 3; move("pop", [bx, by, bx + tw, by + 13], (L) => { L.rect(bx + 1, by, tw - 2, 11, C.white).rect(bx, by + 1, tw, 9, C.white).rect(bx + 4, by + 11, 3, 1, C.white).set(bx + 4, by + 12, C.white).text(bx + 4, by + 2, t, C.emerald); }, `animation-delay:${i * 1.6 - 6.4}s`); });
  }

  // ===== −1 right: the workshop =====
  { const x = 250, y = 158, w = 202, h = 62, f = y + h - 5;
    room(x, y, w, h, "#6e5649", "#4d3a31"); plate(x + 2, 139, "WORKSHOP");
    for (let j = 0; j < h - 8; j += 6) for (let i = (j / 6) % 2 ? 4 : 0; i < w - 9; i += 14) S.hline(x + i, y + 3 + j, 9, "#7a6153");
    // Ayalito: a coffee machine and a cartridge on its way to it
    S.rect(x + 6, f - 50, 28, 50, "#2b3242").rect(x + 7, f - 49, 26, 48, "#3d475c").rect(x + 9, f - 47, 22, 13, "#17202e").rect(x + 9, f - 30, 22, 16, "#10151f").rect(x + 9, f - 11, 22, 8, "#56627c").rect(x + 28, f - 32, 3, 1, "#7dffd6");
    S.text(x + 11, f - 44, "18", "#7dffd6").rect(x + 24, f - 44, 5, 7, "#c9783e").rect(x + 18, f - 30, 4, 3, C.steel).rect(x + 16, f - 21, 8, 7, "#f8f6ee").vline(x + 24, f - 19, 3, "#f8f6ee").hline(x + 16, f - 17, 8, "#c9783e");
    move("drip2", [x + 19, f - 27, x + 21, f - 20], (L) => L.rect(x + 19, f - 27, 2, 5, "#7a3f1c")); for (const k of [0, 1]) move("steam", [x + 14, f - 36, x + 28, f - 20], (L) => L.set(x + 18 + k * 3, f - 23, "#ffffff").set(x + 19 + k * 3, f - 24, "#ffffff").set(x + 18 + k * 3, f - 25, "#ffffff"), `animation-delay:-${k}s`);
    move("push", [x + 34, f - 18, x + 74, f], (L) => { person(L, x + 55, f - 16, { hat: "#ff8a3c", top: "#ff8a3c", topD: "#c9622a", arms: "front", hair: "#1f1a1a", flip: true }); L.rect(x + 41, f - 12, 12, 9, "#c69a63").rect(x + 41, f - 12, 12, 2, "#e0b983").rect(x + 44, f - 8, 5, 4, C.white).set(x + 45, f - 7, C.ink).set(x + 47, f - 6, C.ink).set(x + 45, f - 5, C.ink).set(x + 47, f - 8, C.ink).hline(x + 40, f - 3, 15, C.steelD).rect(x + 42, f - 2, 2, 2, C.ink).rect(x + 51, f - 2, 2, 2, C.ink); });
    glow("cf", x + 20, f - 40, 16, "#7dffd6", 0.35);
    // InviteBloom: an invitation with a wax seal; Montix: a black-and-gold frame that keeps painting
    S.vline(x + 47, y + 2, 5, C.ink).rect(x + 38, y + 7, 20, 25, "#fff7ec").rect(x + 39, y + 8, 18, 23, "#fffdf7").hline(x + 43, y + 13, 10, "#d9a0b4").hline(x + 44, y + 16, 8, "#c9b6a6").hline(x + 42, y + 19, 12, "#c9b6a6").ellipse(x + 48, y + 26, 3, 3, "#c8392e").set(x + 47, y + 25, "#ff8a7a"); for (const [i, j] of [[38, 7], [56, 7], [38, 30], [56, 30]]) S.rect(x + i, y + j, 2, 2, "#e8739a").set(x + i + 1, y + j + 1, "#7fbf7a");
    S.rect(x + 66, y + 4, 34, 20, "#d9a93a").rect(x + 67, y + 5, 32, 18, "#7d5f1c").rect(x + 68, y + 6, 30, 16, "#0f0d12");
    const art = (seed, cols) => (L) => { const q = rng(seed); for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) { const dd = Math.hypot(i - 6.5, (j - 3) * 1.3 - q() * 0.7) + q() * 1.6; L.rect(x + 69 + i * 2, y + 7 + j * 2, 2, 2, cols[Math.min(cols.length - 1, Math.floor(dd / 2))]); } };
    art(41, ["#e9fff6", "#7dffd6", "#2aa8c9", "#1d3f8f", "#120f30"])(S);
    [["#fff1b8", "#ffb648", "#e0592a", "#5a1f4a", "#1c1230"], ["#e9fff6", "#7dffd6", "#2aa8c9", "#1d3f8f", "#120f30"], ["#ffe3f1", "#ff8ad0", "#a24fd8", "#3a2590", "#140f2c"]].forEach((c, i) => move("art", [x + 68, y + 6, x + 98, y + 22], art(40 + i, c), `animation-delay:${+(i * 3.2 - 9.6).toFixed(1)}s`));
    // the bench: smari on a phone, a switchboard for IronLab, a headset for Anilay
    S.rect(x + 78, f - 18, 118, 3, C.woodL).hline(x + 78, f - 16, 118, C.woodD); for (const i of [81, 134, 190]) S.rect(x + i, f - 15, 3, 15, C.wood); S.rect(x + 100, f - 12, 24, 12, "#8a5a36").hline(x + 100, f - 7, 24, C.woodD).rect(x + 110, f - 10, 4, 1, C.amber).rect(x + 110, f - 4, 4, 1, C.amber);
    S.rect(x + 86, f - 35, 12, 17, C.ink).rect(x + 87, f - 33, 10, 13, "#2aabee"); move("bob", [x + 87, f - 33, x + 97, f - 20], (L) => L.sprite(x + 89, f - 31, ["..##..", "..##..", "######", ".####.", "..##.."], { "#": "#ffffff" })); S.hline(x + 89, f - 23, 6, "#ffffff");
    S.rect(x + 108, f - 44, 40, 26, "#3a3230").rect(x + 109, f - 43, 38, 24, "#56483f"); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) S.rect(x + 112 + i * 5, f - 40 + j * 7, 2, 2, C.ink); S.line(x + 113, f - 39, x + 128, f - 25, "#ffb648").line(x + 123, f - 39, x + 118, f - 32, "#ff5a4c").line(x + 138, f - 39, x + 133, f - 25, "#5fd3ff").line(x + 143, f - 32, x + 128, f - 39, "#7dffd6");
    two([x + 108, f - 44, x + 148, f - 18], (L) => [0, 3, 5].forEach((i) => L.rect(x + 112 + i * 5, f - 37, 2, 1, "#7dffd6")), (L) => [1, 2, 6].forEach((i) => L.rect(x + 112 + i * 5, f - 30, 2, 1, "#ffd451")), 1.2);
    S.ellipse(x + 171, f - 30, 11, 11, "#ff8ad0").ellipse(x + 171, f - 30, 9, 9, "#6e5649").rect(x + 158, f - 30, 27, 12, "#6e5649").rect(x + 158, f - 31, 6, 11, "#8f3dbb").rect(x + 179, f - 31, 6, 11, "#8f3dbb").rect(x + 159, f - 30, 4, 9, "#ff8ad0").rect(x + 180, f - 30, 4, 9, "#ff8ad0").line(x + 162, f - 21, x + 169, f - 19, C.ink).rect(x + 169, f - 20, 3, 2, C.ink); glow("hd", x + 171, f - 28, 22, "#ff8ad0", 0.4, "fl");
    two([x + 186, f - 32, x + 196, f - 20], (L) => L.vline(x + 188, f - 28, 5, "#ff8ad0"), (L) => L.vline(x + 188, f - 28, 5, "#ff8ad0").vline(x + 191, f - 30, 9, "#ff8ad0").vline(x + 194, f - 28, 5, "#ff8ad0"), 0.8);
    // tools on the wall
    S.rect(x + 112, y + 4, 40, 11, "#5a463b"); S.vline(x + 116, y + 6, 7, C.woodL).rect(x + 114, y + 5, 5, 2, C.steelL).line(x + 124, y + 6, x + 129, y + 12, C.steelL).vline(x + 136, y + 5, 8, C.red).rect(x + 142, y + 6, 7, 1, C.steelL).vline(x + 142, y + 6, 6, C.steelL);
    for (const i of [62, 158]) { S.vline(x + i, y + 2, i === 62 ? 1 : 4, C.ink).rect(x + i - 4, y + (i === 62 ? 2 : 6), 9, i === 62 ? 1 : 3, "#d9793a"); glow(`w${i}`, x + i, y + 14, 34, C.amber, 0.38); } }

  // the ladder between the rooms, from the hatch in the snow down to the second floor
  { S.rect(235, 131, 11, 166, C.black); for (let y = 133; y < 296; y++) { S.set(236, y, C.woodL).set(244, y, C.wood); if (y % 5 === 0) S.hline(236, y, 9, C.woodL); } S.rect(233, 128, 15, 3, C.wood).hline(233, 128, 15, C.woodL); }

  // ===== −2 left: the rec room =====
  { const x = 52, y = 244, w = 178, h = 58, f = y + h - 5;
    room(x, y, w, h, "#3a2350", "#28173a", "#6b3a5a", "#522b45"); plate(x + 2, 225, "REC ROOM", "#5a2f7a", "#ffd9f2");
    for (let i = 0; i < w; i += 12) for (let j = 6; j < h - 8; j += 12) S.set(x + i + ((j / 6) % 2 ? 6 : 0), y + j, "#4c3068");
    // the records of the island's mini-games, the real ones
    S.rect(x + 5, y + 4, 86, 42, C.black).rect(x + 7, y + 6, 82, 38, "#0c1f2b"); const cols = ["#5fd3ff", "#ff8ad0", "#ff9a5a", "#8df07a"];
    S.text(x + 9, y + 8, "HI-SCORES", "#ffd451"); d.games.filter((g) => g.result != null).slice(0, 3).forEach((g, i) => { S.text(x + 9, y + 17 + i * 8, g.name, cols[i]); S.text(x + 87 - textWidth(g.short), y + 17 + i * 8, g.short, C.white); });
    move("bl", [x + 66, y + 8, x + 72, y + 15], (L) => L.rect(x + 66, y + 8, 5, 7, "#ffd451")); glow("hs", x + 48, y + 28, 50, "#5fd3ff", 0.22);
    // sofa, two arcade cabinets, the jukebox
    S.rect(x + 14, f - 9, 40, 9, "#a83a4a").rect(x + 11, f - 11, 5, 11, "#c84a5a").rect(x + 52, f - 11, 5, 11, "#c84a5a").hline(x + 16, f - 6, 36, "#7d2836"); catSleep(S, x + 39, f - 13, "#f0d9b8", "#d98a4a");
    move("zz", [x + 48, f - 30, x + 58, f - 12], (L) => L.sprite(x + 52, f - 20, ["###", ".#.", "###"], { "#": "#cbb8ff" }));
    const cab = (cx, body, dark, a, b2, dur) => { S.rect(cx, f - 44, 18, 44, dark).rect(cx + 1, f - 44, 15, 44, body).rect(cx + 1, f - 43, 15, 6, "#ffd451").rect(cx + 2, f - 35, 13, 12, C.black).rect(cx, f - 21, 17, 4, dark).set(cx + 4, f - 22, "#ff5a4c").vline(cx + 4, f - 24, 2, C.steel).set(cx + 10, f - 22, "#5fd3ff").set(cx + 12, f - 22, "#8df07a").rect(cx + 5, f - 12, 7, 7, dark); two([cx, f - 36, cx + 16, f - 22], a, b2, dur); };
    cab(x + 97, "#d8463a", "#8f2620", (L) => L.sprite(x + 100, f - 33, [".#.#.#.", "..###..", ".#.#.#.", ".......", "...o..."], { "#": "#8df07a", o: "#ffffff" }), (L) => L.sprite(x + 101, f - 32, [".#.#.#.", "..###..", ".#.#.#.", "...o...", ".......", "...w..."], { "#": "#8df07a", o: "#ffffff", w: "#5fd3ff" }), 0.8);
    cab(x + 118, "#3a6fd8", "#22458f", (L) => L.hline(x + 121, f - 26, 11, "#8df07a").rect(x + 123, f - 30, 3, 4, "#ffb648").rect(x + 129, f - 28, 2, 2, "#ff5a4c"), (L) => L.hline(x + 121, f - 26, 11, "#8df07a").rect(x + 124, f - 33, 3, 4, "#ffb648").rect(x + 127, f - 28, 2, 2, "#ff5a4c"), 1);
    const jx = x + 143; for (let i = -14; i <= 14; i++) { const t = Math.round(14 - Math.sqrt(Math.max(0, 196 - i * i))); S.vline(jx + 15 + i, f - 46 + t, 46 - t, Math.abs(i) > 11 ? "#8f3dbb" : Math.abs(i) > 9 ? "#ff8ad0" : Math.abs(i) > 7 ? "#ffb648" : "#6b3a1e"); } S.rect(jx + 8, f - 36, 15, 9, "#fff1c9").rect(jx + 9, f - 35, 13, 7, "#17202e").rect(jx + 8, f - 23, 15, 17, C.black).rect(jx + 6, f - 2, 19, 2, C.ink);
    for (let k = 0; k < 6; k++) move("eq", [jx + 8, f - 23, jx + 23, f - 6], (L) => L.rect(jx + 9 + k * 2 + (k > 2 ? 1 : 0), f - 20, 2, 13, ["#ff8ad0", "#ffb648", "#ffd451", "#8df07a", "#5fd3ff", "#cbb8ff"][k]), `transform-origin:0 ${f - 7}px;animation-delay:-${(k * 0.4).toFixed(1)}s;animation-duration:${1 + (k % 3)}s`);
    glow("jb", jx + 15, f - 26, 30, "#ff8ad0", 0.45, "fl"); move("note", [jx - 4, f - 60, jx + 14, f - 36], (L) => L.sprite(jx - 5, f - 42, ["..##", "..#.", "..#.", "##..", "##.."], { "#": "#ffd451" })); }

  // ===== −2 right: the archive =====
  { const x = 250, y = 244, w = 178, h = 58, f = y + h - 5;
    room(x, y, w, h, "#4d5a52", "#39443d"); plate(x + 2, 225, "ARCHIVE", "#3b5a4a", "#e6f5d8");
    const cw = 13, ch = 12; S.rect(x + 5, f - 51, cw * 7 + 3, 51, C.woodD); // the drawers of what was pushed lately have a lamp on
    for (let k = 0; k < 28; k++) { const dx = x + 7 + (k % 7) * cw, dy = f - 49 + Math.floor(k / 7) * ch, fresh = d.repos[(k * 11 + 3) % 28]?.fresh; S.rect(dx, dy, cw - 1, ch - 1, "#a9744a").hline(dx, dy, cw - 1, "#c99465").rect(dx + 3, dy + 3, 6, 3, fresh ? "#ffd451" : "#f0e2c4").rect(dx + 5, dy + 8, 2, 1, C.ink); if (fresh) glow(`d${k}`, dx + 6, dy + 4, 10, "#ffd451", 0.5, "fl"); }
    // one drawer opens and shuts
    move("draw", [x + 5, f - 26, x + 60, f - 8], (L) => L.rect(x + 7 + cw * 2, f - 49 + ch * 2 + 2, cw - 1, ch - 1, "#c99465").rect(x + 10 + cw * 2, f - 49 + ch * 2 + 5, 6, 3, "#f0e2c4").rect(x + 9 + cw * 2, f - 49 + ch * 2 - 1, 8, 3, "#ffffff"));
    // the old computer and somebody asleep on it
    S.rect(x + 106, f - 15, 46, 3, C.woodL).rect(x + 109, f - 12, 3, 12, C.wood).rect(x + 146, f - 12, 3, 12, C.wood).rect(x + 113, f - 39, 30, 24, "#d8d0b8").rect(x + 113, f - 17, 30, 2, "#a89f86").rect(x + 116, f - 36, 24, 16, "#1a2f8f").rect(x + 116, f - 36, 24, 3, "#e9e9ee"); S.text(x + 118, f - 32, "C:", "#ffffff"); move("bl", [x + 130, f - 32, x + 136, f - 25], (L) => L.rect(x + 131, f - 32, 5, 7, "#ffffff")); catSleep(S, x + 121, f - 43, "#efe6d6", "#c9b89c"); glow("pc", x + 128, f - 28, 24, "#8fb0ff", 0.4);
    // a rack
    S.rect(x + 156, f - 50, 18, 50, "#20242f").rect(x + 157, f - 49, 16, 48, "#2d3342"); for (let j = 0; j < 7; j++) S.rect(x + 159, f - 47 + j * 6, 12, 4, "#171a22").hline(x + 160, f - 45 + j * 6, 5, "#4a5268"); two([x + 156, f - 50, x + 174, f], (L) => [0, 2, 3, 5].forEach((j) => L.rect(x + 168, f - 46 + j * 6, 2, 1, "#8df07a")), (L) => [1, 2, 4, 6].forEach((j) => L.rect(x + 168, f - 46 + j * 6, 2, 1, "#5fd3ff")), 0.8);
    S.vline(x + 104, y + 2, 5, C.ink).rect(x + 100, y + 7, 9, 3, "#3b7a5a"); glow("al", x + 104, y + 14, 34, "#ffe9a6", 0.36); }

  // ===== −3: Genesis. A cave with a whole valley in it =====
  { const page = S, from = anim.length, UP = 14; S = new Layer(W, H + UP);
    const cx = 240, cy = 383, rx = 128, ry = 42;
    const inCave = (x, y) => { const a = Math.atan2(y - cy, x - cx), k = 1 + 0.045 * Math.sin(a * 9 + 1) + 0.03 * Math.sin(a * 17), n = 2.6; return (Math.abs(x - cx) / (rx * k)) ** n + (Math.abs(y - cy) / (ry * k)) ** n <= 1; };
    const HZ = 382, sky = ["#5fa8dc", "#7dbce6", "#9fd0ee", "#c7e3ef", "#f3e3bd", "#f9cf96"];
    for (let y = cy - ry - 5; y <= cy + ry + 5; y++) for (let x = cx - rx - 8; x <= cx + rx + 8; x++) {
      if (!inCave(x, y)) { if (inCave(x + 1, y) || inCave(x - 1, y) || inCave(x, y - 1) || inCave(x, y + 1) || inCave(x + 2, y) || inCave(x - 2, y)) S.set(x, y, "#6f769c"); continue; }
      if (y < HZ) { const f2 = ((y - (cy - ry)) / (HZ - (cy - ry))) * 6, i = Math.max(0, Math.min(5, Math.floor(f2))); S.set(x, y, sky[i > 0 && f2 - i < 0.25 && (x + y) % 2 ? i - 1 : i]); }
      else S.set(x, y, y < HZ + 5 ? "#a9b06a" : (x * 3 + y * 7) % 13 === 0 ? "#b39a48" : y > 402 ? "#c2a652" : "#cdb45f");
    }
    const put = (x, y, c) => inCave(x, y) && S.set(x, y, c);
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 60 && HZ - 9 + y < HZ) put(322 + x, HZ - 9 + y, x * x + y * y < 34 ? "#fff8dc" : "#ffe9a6");
    for (let x = cx - rx; x <= cx + rx; x++) { const h1 = Math.round(9 + 5 * Math.sin(x * 0.045) + 3 * Math.sin(x * 0.13)), h2 = Math.round(4 + 3 * Math.sin(x * 0.08 + 2)); for (let y = HZ - h1; y < HZ; y++) put(x, y, y === HZ - h1 ? "#a7bcd8" : "#8ea6c8"); for (let y = HZ - h2; y < HZ + 2; y++) put(x, y, "#7f9a72"); }
    for (let k = 0; k < 130; k++) { const x = cx - rx + Math.floor(r() * rx * 2), y = HZ + 6 + Math.floor(r() * 36); if (inCave(x, y) && inCave(x, y - 2)) S.set(x, y, "#93863c").set(x, y - 1, "#a99a44").set(x + 1, y - 2, "#b8a94e"); }
    // the river
    const glint = new Layer(W, H); for (let y = HZ + 2; y <= cy + ry + 4; y++) { const t = (y - HZ) / 44, mid = 224 + 46 * t + 24 * Math.sin(t * 5.6), half = 1.5 + t * 11; for (let x = Math.round(mid - half) - 2; x <= mid + half + 2; x++) put(x, y, Math.abs(x - mid) <= half ? (Math.abs(x - mid) > half - 1.5 ? "#5aa9d8" : "#3e8cc6") : "#7fa256"); if (y % 3 === 0) for (let x = Math.round(mid - half + 2); x < mid + half - 3; x += 7) if (inCave(x, y) && inCave(x + 6, y)) glint.hline(x + (y % 5), y, 3, "#c9ecfa"); } anim.push({ box: [110, HZ, 370, 430], svg: `<g class="gl">${glint.paths()}</g>` });
    const acacia = (x, y, s) => { const w2 = Math.round(16 * s), h2 = Math.round(13 * s); S.vline(x, y - h2, h2, "#5b4330").vline(x + 1, y - h2 + 3, h2 - 3, "#4a3526").line(x, y - h2 + 4, x - w2 / 2, y - h2 - 1, "#5b4330").line(x + 1, y - h2 + 4, x + w2 / 2, y - h2 - 1, "#5b4330"); for (let i = -w2; i <= w2; i++) { const t = Math.round(2.4 * s * Math.sqrt(1 - (i / (w2 + 1)) ** 2)); S.vline(x + i, y - h2 - 3 - t, t + 2, "#4a6a35").set(x + i, y - h2 - 3 - t, "#6d9450"); } };
    acacia(150, 398, 1.15); acacia(336, 400, 1.3); acacia(283, 387, 0.65); acacia(182, 387, 0.55);
    for (const [x, y] of [[296, 390], [306, 391], [303, 388]]) S.sprite(x, y - 4, ["......#", ".....##", "#####..", "#####..", "#...#.."], { "#": "#8a6a48" });
    // three berry bushes: the game under the picture is about them
    for (const [x, c] of [[190, "#e23a3a"], [204, "#4a6fe8"], [218, "#ffffff"]].map(([x, c], i) => [140 + i * 15, c])) { S.ellipse(x, 408, 6, 4, "#3f6a36").ellipse(x - 1, 407, 4, 2, "#5a8a48"); for (const [i, j] of [[-3, -1], [1, -2], [3, 1], [-1, 2], [-4, 2]]) S.set(x + i, 408 + j, c).set(x + i + 1, 408 + j, c); }
    // people and a fire
    const fur = { top: "#a8683c", topD: "#8a5230", legs: C.skin3, feet: C.skin3, skin: C.skin3, hair: "#1f1512" };
    person(S, 186, 399, { ...fur, sit: true, arms: "front" }); person(S, 214, 399, { ...fur, sit: true, arms: "front", flip: true, hair: "#33221a" });
    S.rect(199, 414, 10, 2, "#5a3a22").line(199, 415, 208, 413, "#3b2418"); two([198, 402, 210, 415], (L) => L.sprite(200, 403, ["...#....", "..##..#.", ".#YY#.#.", ".#YYY##.", "#YYWYY#.", "#YWWWY##", ".YWWWYY.", "..YWWY.."], { "#": "#e8562a", Y: "#ffb43a", W: "#fff2b0" }), (L) => L.sprite(200, 403, [".....#..", ".#..##..", ".#.#YY#.", ".##YYY#.", ".#YYWYY#", "##YWWWY#", ".YYWWWY.", "..YWWY.."], { "#": "#e8562a", Y: "#ffb43a", W: "#fff2b0" }), 0.4); glow("fr", 204, 409, 30, "#ff9a3a", 0.55, "fl");
    move("wander", [300, 396, 352, 416], (L) => { person(L, 318, 398, { ...fur }); L.vline(327, 396, 18, "#6b4a30"); L.sprite(308, 404, [".hh.", ".ss.", "cccc", "scsc", ".ss.", ".s.s", ".s.s"].slice(0, 7), { h: "#1f1512", s: C.skin3, c: "#c07a48" }); });
    move("bird", [150, 350, 330, 372], (L) => L.sprite(160, 356, ["#...#", ".#.#.", "..#.."], { "#": "#41506e" }).sprite(172, 360, ["#...#", ".#.#.", "..#.."], { "#": "#41506e" }));
    // the hash chain: every tick is linked to the one before it
    plate(192, 323, "GENESIS", "#2f3a66", "#7dffd6");
    for (const [a, b2] of [[96, 184], [296, 384]]) { S.hline(a, 332, b2 - a, "#59648c"); for (let x = a; x <= b2; x += 11) S.rect(x, 329, 7, 7, "#7d8bc0").rect(x + 1, 330, 5, 5, "#4c5890").set(x + 3, 332, "#cfe0ff"); }
    for (let k = 0; k < 9; k++) for (const a of [96, 296]) { const x = a + k * 11; if (x <= (a === 96 ? 184 : 384)) move("tick", [x, 329, x + 7, 336], (L) => L.rect(x, 329, 7, 7, "#7dffd6").rect(x + 1, 330, 5, 5, "#c9fff0"), `animation-delay:${((a === 96 ? 0 : 1.5) + k * 0.2 - 4).toFixed(1)}s`); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) page.set(x, y, S.get(x, y + UP));
    for (const a of anim.slice(from)) { a.box = [a.box[0], a.box[1] - UP, a.box[2], a.box[3] - UP]; a.svg = `<g transform="translate(0 -${UP})">${a.svg}</g>`; }
    S = page;
    // what the saw found: a fossil, a floppy disk and the oldest layer of all
    S.sprite(84, 336, ["...........aaa......", ".a..a.a.a.aaaaa.....", ".aa.a.a.a.aaaaaaa...", "..aaaaaaaaaaaoaaaa..", ".aa.a.a.a.aaaaaaa...", ".a..a.a.a.aaaaa.....", "...........aaa......"], { a: "#a7abc4", o: "#2f3350" });
    S.rect(382, 330, 13, 13, "#23262f").rect(385, 330, 7, 4, "#b9c0cf").rect(389, 331, 2, 2, "#23262f").rect(384, 337, 9, 6, "#efe9d8").hline(385, 339, 7, "#c8392e").hline(385, 341, 5, "#9aa3b5");
    const old = "HELLO WORLD"; S.text(Math.round(247 - textWidth(old) / 2), 417, old, "#22263c").text(Math.round(247 - textWidth(old) / 2), 416, old, "#8f97c8"); }

  // ===== icicles: one for each of the last 52 weeks, the longer the busier =====
  { const weeks = (d.weeks.length ? d.weeks : new Array(52).fill(0)).slice(-52), max = Math.max(1, ...weeks);
    weeks.forEach((c, i) => { const x = Math.round(24 + (i * 432) / 51); let y = 431; while (y > 130 && !inside(x, y)) y--; const len = Math.round(c ? 7 + 24 * Math.sqrt(c / max) : 3); for (let j = 0; j < len; j++) { const w2 = Math.max(1, Math.round((c ? 5 : 3) * (1 - j / len))); S.hline(x - (w2 >> 1), y + 1 + j, w2, j % 6 === 4 ? "#e9f8ff" : "#8fc9ee").set(x - (w2 >> 1), y + 1 + j, w2 > 1 ? "#d3f0ff" : "#8fc9ee"); if (w2 > 2) S.set(x - (w2 >> 1) + w2 - 1, y + 1 + j, "#5f9fd0"); }
      if (c > 0 && i % 2 === 0) move("tw", [x - 1, y + 3, x, y + 4], (L) => L.rect(x - 1, y + 3, 1, 2, "#ffffff"), `animation-delay:-${i % 4}s`); }); }

  // snow, only above the ground
  const snow = (k, n, dur, color) => { const L = new Layer(W, 272), q = rng(77 + k); for (let i = 0; i < n; i++) { const x = Math.floor(q() * W), y = Math.floor(q() * 136); for (const dy of [0, 136]) { L.set(x, y + dy, color); if (k && i % 3 === 0) L.set(x + 1, y + dy, color).set(x, y + dy + 1, color).set(x + 1, y + dy + 1, color); } } return { L, dur }; };
  const flakes = [snow(0, 52, 19, night ? "#8fa0d0" : "#c9dbee"), snow(1, 34, 12, p.flake)];

  return { S, anim, flakes };
}

// Everything moves in steps, and every step falls on a fifth of a second: however much is going on, a browser repaints a tile
// five times a second at most, and it looks like pixel art should.
const CSS = `.f1,.f2{animation:f1 1.2s steps(1) infinite}.f2{animation-name:f2}@keyframes f1{50%{opacity:0}}@keyframes f2{0%,100%{opacity:0}50%{opacity:1}}
.tw{animation:tw 3.6s steps(3) infinite}@keyframes tw{0%,100%{opacity:0}50%{opacity:1}}
.bl{animation:f1 1.2s steps(1) infinite}
.dk{opacity:0}@media(prefers-color-scheme:dark){.dk{opacity:1}}
.fl{animation:fl 3s steps(1) infinite}@keyframes fl{0%,100%{opacity:.8}20%{opacity:1}40%{opacity:.68}73.3333%{opacity:.94}}
.drift{animation:drift 24s steps(24) infinite alternate}@keyframes drift{from{transform:translateX(-10px)}to{transform:translateX(14px)}}
.petal{animation:petal 9.6s steps(8) infinite}@keyframes petal{0%{transform:translate(0,0);opacity:0}16.6667%{opacity:1}50%{transform:translate(9px,18px)}83.3333%{opacity:1}100%{transform:translate(2px,38px);opacity:0}}
.rise{animation:rise 4s steps(20) infinite}@keyframes rise{from{transform:translateY(0);opacity:.9}to{transform:translateY(-30px);opacity:0}}
.plane{animation:plane 8s steps(20) infinite,planeo 8s steps(1) infinite}@keyframes plane{0%{transform:translate(0,14px)}50%{transform:translate(30px,-17px)}100%{transform:translate(86px,-52px)}}@keyframes planeo{0%,95%{opacity:0}5%{opacity:1}}
.drip{animation:drip 1.8s steps(9) infinite}@keyframes drip{from{transform:translateY(0)}to{transform:translateY(23px)}}
.drip2{animation:drip2 1s steps(5) infinite}@keyframes drip2{from{transform:translateY(-2px)}to{transform:translateY(2px)}}
.steam{animation:steam 2s steps(5) infinite}@keyframes steam{0%{transform:translateY(2px);opacity:0}50%{opacity:.8}100%{transform:translate(2px,-9px);opacity:0}}
.push{animation:push 8s steps(16) infinite alternate}@keyframes push{0%,10%{transform:translateX(-5px)}90%,100%{transform:translateX(11px)}}
.art{animation:art 9.6s steps(3) infinite}@keyframes art{0%,27.0833%{opacity:1}33.3333%,93.75%{opacity:0}100%{opacity:1}}
.bob{animation:bob 1.2s steps(3) infinite alternate}@keyframes bob{to{transform:translateY(3px)}}
.pop{animation:pop 6.4s steps(1) infinite}@keyframes pop{0%{opacity:1;transform:translateY(3px)}3.125%{opacity:1;transform:translateY(-1px)}6.25%{opacity:1;transform:none}28.125%,100%{opacity:0;transform:none}}
.eq{animation:eq 1s steps(5) infinite alternate}@keyframes eq{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.note,.zz{animation:note 3.6s steps(6) infinite}@keyframes note{0%{transform:translate(0,4px);opacity:0}33.3333%{opacity:1}100%{transform:translate(-6px,-12px);opacity:0}}
.draw{animation:draw 8s steps(1) infinite}@keyframes draw{0%,95%{opacity:0}75%{opacity:1}}
.gl{animation:gl 2.4s steps(6) infinite}@keyframes gl{from{transform:translate(-2px,-1px)}to{transform:translate(4px,2px)}}
.wander{animation:wander 12.8s steps(32) infinite alternate}@keyframes wander{to{transform:translateX(16px)}}
.bird{animation:bird 26s steps(130) infinite,birdo 26s steps(1) infinite}@keyframes bird{from{transform:translateX(-10px)}to{transform:translate(140px,-6px)}}@keyframes birdo{0%,95.3846%{opacity:0}4.6154%{opacity:1}}
.tick{animation:tick 4s steps(1) infinite}@keyframes tick{0%{opacity:1}5%,100%{opacity:0}}
.stir{animation:stir 2s steps(5) infinite alternate}@keyframes stir{from{transform:translateX(-3px)}to{transform:translateX(3px)}}
.s0{animation:sn 54.4s steps(136) infinite}.s1{animation:sn 27.2s steps(136) infinite}@keyframes sn{to{transform:translateY(136px)}}`;
const STILL = ".f2,.pop,.art,.tick,.draw,.plane,.bird,.steam{opacity:0}";
/** The size a tile asks for. In GitHub's 846 px column every tile then has whole pixels on both sides, and no line of page shows between tiles. */
const SIZE = { me: [846, 488], world: [423, 488], mail: [423, 488], sorevis: [846, 304], workshop: [846, 304], rec: [846, 296], archive: [846, 296], genesis: [1692, 528] };

/**
 * Cuts a layer to a tile and writes it as paths. The tile takes two more pixels on every side than it shows, and its rim is sealed.
 */
function crop(L, [x, y, w, h], bleed = 2) {
  const cut = (i, j, a, b) => { const T = new Layer(a, b); for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) T.px[q * a + p] = L.get(i + p, j + q); return T.image(i, j); };
  const X = x - bleed, Y = y - bleed, W = w + bleed * 2, H = h + bleed * 2, r = bleed + 1;
  return cut(X, Y, W, H) + seal(cut(X, Y, W, r) + cut(X, Y + H - r, W, r) + cut(X, Y, r, H) + cut(X + W - r, Y, r, H));
}

/** All tiles of the map for one theme: { name: svg }. */
export function tiles(d, theme, alts) {
  const { S, anim, flakes } = island(d, theme), out = {};
  for (const [name, box] of Object.entries(TILES)) {
    if (theme === "day" && !THEMED.has(name)) continue;
    const [x, y, w, h] = box, used = anim.filter(({ box: [a, b, c, e] }) => c >= x - 2 && a <= x + w + 2 && e >= y - 2 && b <= y + h + 2);
    const css = CSS.split("\n").filter((line) => { const cls = [...line.replace(/@keyframes.*/, "").matchAll(/\.([a-z]\w*)/g)].map((m) => m[1]); return cls.some((c) => used.some((u) => u.svg.includes(`class="${c}"`)) || (THEMED.has(name) && /^s[01]$/.test(c))); }).join("") + calm(STILL);
    const fall = THEMED.has(name) ? flakes.map(({ L }, k) => { const T = new Layer(w, 272); for (let j = 0; j < 272; j++) for (let i = 0; i < w; i++) T.px[j * w + i] = L.get(x + i, j); return `<g transform="translate(${x} -136)"><g class="s${k}">${T.paths()}</g></g>`; }).join("") : "";
    out[name + (THEMED.has(name) ? `-${theme}` : "")] = `<svg xmlns="http://www.w3.org/2000/svg" id="still" width="${SIZE[name][0]}" height="${SIZE[name][1]}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${esc(alts?.[name] ?? name)}"><style>${css}</style><g shape-rendering="crispEdges">${crop(S, box)}${used.map((u) => u.svg).join("")}${fall}</g></svg>`;
  }
  return out;
}
