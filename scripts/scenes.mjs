// The close-ups inside the rooms, drawn as pixel art. Each function returns a complete SVG string.
// Data comes from build.mjs (public data only); themes: "night" for GitHub's dark theme, "day" for light.
import { Layer, rng, svg, clip, wrap, textWidth, FONT } from "./pixel.mjs";

// ---------- palettes ----------
const PAL = {
  night: {
    sky: ["#090e22", "#0c1330", "#10183b", "#141e47", "#192555", "#1f2d63"],
    star: "#eef1ff", starDim: "#7d88bd", moon: "#f4efd0",
    mtnLit: "#2b3766", mtnDark: "#222c55", cap: "#c9d4f4", capDark: "#9eacd9", flag: "#ff5a4c",
    sea: "#0b1430", seaLine: "#16224b", glint: "#7f95d6",
    snow: "#eef3ff", snowMid: "#c3cfee", snowDeep: "#8d9bcb", rock: "#2b3049", rockDark: "#1c2035",
    pine: "#1f5143", pineDark: "#143529", trunk: "#4c3122",
    torii: "#d7463b", toriiDark: "#8e2a23", beam: "#2a1a1c",
    stone: "#7d849f", stoneDark: "#575d78", light: "#ffd27a", lightCore: "#fff4cc",
    wall: "#8f8470", wallDark: "#6e6555", roof: "#2c3048", roofDark: "#1e2133", window: "#ffc35c",
    title: "#fff4dc", extrude: "#c2362d", extrude2: "#6e1c18", sub: "#cbd4f4", dim: "#7c88bd",
    bar: "#ece6d2", barText: "#12172e", flake: "#ffffff", flakeDim: "#8f9cd0",
    hair: "#1b1720", skin: "#d9a47c", hoodie: "#3f6fb5", hoodieDark: "#2c4f86", screen: "#bfe3ff"
  },
  day: {
    sky: ["#6db8ec", "#7fc2ef", "#93ccf2", "#a8d7f5", "#bfe2f7", "#d6edf9"],
    star: null, starDim: null, sun: "#fff6d2", sunHalo: "#ffeaa8",
    mtnLit: "#8eb0cc", mtnDark: "#7898b6", cap: "#ffffff", capDark: "#dbe7f3", flag: "#e3392d",
    sea: "#4d9fd3", seaLine: "#6fb4df", glint: "#eaf7ff",
    snow: "#ffffff", snowMid: "#dce8f5", snowDeep: "#b5c9df", rock: "#6c6a78", rockDark: "#4f4d5a",
    pine: "#2f6d52", pineDark: "#21503c", trunk: "#6a4530",
    torii: "#e2483b", toriiDark: "#a3322a", beam: "#3a2526",
    stone: "#a3a8bb", stoneDark: "#7c8197", light: "#f8d58c", lightCore: "#fff1c9",
    wall: "#efe3c8", wallDark: "#d3c3a2", roof: "#4a4f68", roofDark: "#353a52", window: "#f6e7bd",
    title: "#1c2747", extrude: "#e2483b", extrude2: "#9c2c25", sub: "#203258", dim: "#3f5a82",
    bar: "#1c2747", barText: "#f3eedd", flake: "#ffffff", flakeDim: "#e8f3fb",
    hair: "#1b1720", skin: "#d9a47c", hoodie: "#3f6fb5", hoodieDark: "#2c4f86", screen: "#e9f6ff"
  }
};

// ---------- shared pieces ----------
// steps only, every step on a tenth of a second: see island.mjs
export const CSS_BASE = `
.fa{animation:fall 18s steps(90) infinite}.fb{animation:fall 27s steps(90) infinite}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(var(--h))}}
.sw{animation:sway 6s steps(3) infinite alternate}@keyframes sway{from{transform:translateX(-1px)}to{transform:translateX(2px)}}
.fl{animation:fl 3s steps(1) infinite}@keyframes fl{0%,100%{opacity:.5}20%{opacity:.75}40%{opacity:.42}70%{opacity:.66}}
.bl{animation:bl 1.2s steps(1) infinite}@keyframes bl{50%{opacity:0}}
`;
/** Two frames that take turns: class f1 and f2. */

/** Banded sky with dithered seams between the bands. */
function sky(L, w, h, colors) {
  const band = h / colors.length;
  for (let i = 0; i < colors.length; i++) {
    const y0 = Math.round(i * band), y1 = Math.round((i + 1) * band);
    L.rect(0, y0, w, y1 - y0, colors[i]);
    if (i > 0) L.dither(0, y0, w, 2, colors[i - 1], colors[i], 0.5);
  }
}

/** Falling snow: two layers of flakes drawn twice over, so the loop has no seam. */
function snowfall(w, h, flake, dim, seed) {
  const r = rng(seed), near = new Layer(w, h * 2), far = new Layer(w, h * 2);
  for (let k = 0; k < 26; k++) {
    const x = Math.floor(r() * w), y = Math.floor(r() * h), big = r() < 0.3;
    for (const dy of [0, h]) { near.set(x, y + dy, flake); if (big) { near.set(x + 1, y + dy, flake); near.set(x, y + dy + 1, flake); near.set(x + 1, y + dy + 1, flake); } }
  }
  for (let k = 0; k < 70; k++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); for (const dy of [0, h]) far.set(x, y + dy, dim); }
  return `<g transform="translate(0 -${h})" style="--h:${h}px"><g class="fb">${far.paths(' opacity=".7"')}</g><g class="sw"><g class="fa">${near.paths(' opacity=".9"')}</g></g></g>`;
}

/** The caption bar: the place on the left, a live number on the right. */
export function statusBar(L, w, y, left, right, p) {
  L.rect(0, y, w, 12, p.bar);
  L.text(5, y + 2, left, p.barText);
  if (right) L.text(w - 5 - textWidth(right), y + 2, right, p.barText);
}

function pine(L, x, base, h, p, r) {
  // a snowy pine: stacked triangles, snow on the upper edge of each tier
  const tiers = Math.max(3, Math.round(h / 6));
  L.rect(x - 1, base - 3, 2, 3, p.trunk);
  for (let t = 0; t < tiers; t++) {
    const ty = base - 3 - Math.round(((t + 1) * (h - 3)) / tiers), th = Math.round((h - 3) / tiers) + 3, half = Math.max(2, Math.round((tiers - t) * 2.2 + 1));
    for (let j = 0; j < th; j++) {
      const hw = Math.round((half * (j + 1)) / th);
      L.hline(x - hw, ty + j, hw * 2, j < 2 ? p.pine : p.pineDark);
      L.hline(x - hw, ty + j, Math.max(1, hw), p.pine);
      if (j === th - 1 || (j > 0 && r() < 0.18)) L.set(x - hw + Math.floor(r() * hw * 2), ty + j, p.snowMid);
      if (j === 0 || j === 1) L.hline(x - hw, ty + j, hw * 2, p.snow);
    }
  }
}

export function glow(id, color, cx, cy, rad, cls = "fl", opacity = 1) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${0.75 * opacity}"/><stop offset=".45" stop-color="${color}" stop-opacity="${0.25 * opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>` +
    `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${id})" shape-rendering="auto"/>`;
}

// ---------- 2. the market: Sorevis ----------
const ICONS = {
  house: ["....#....", "...###...", "..#####..", ".#######.", "..#...#..", "..#.#.#..", "..#.#.#.."],
  screen: [".#######.", ".#.....#.", ".#.....#.", ".#######.", "....#....", "..#####..", "........."],
  people: [".##...##.", ".##...##.", ".........", "####.####", "####.####", "####.####", "........."],
  cake: ["...#.#...", "...#.#...", ".#######.", ".#.#.#.#.", ".#######.", "#########", "#########"]
};

/** A street of four shops that all run on Sorevis: home visits, online lessons, group classes, orders. */
export function market(theme) {
  const p = PAL[theme], W = 256, H = 102, GROUND = 80, BAR = 90, night = theme === "night";
  const r = rng(21);
  const bg = new Layer(W, H), fg = new Layer(W, H), ui = new Layer(W, H), plane = new Layer(14, 8), walker = new Layer(8, 12);
  const bubbles = [new Layer(W, H), new Layer(W, H), new Layer(W, H), new Layer(W, H)];
  sky(bg, W, GROUND, p.sky);
  if (night) for (let k = 0; k < 40; k++) bg.set(Math.floor(r() * W), Math.floor(r() * 36), k % 3 ? p.starDim : p.star);
  else for (const [cx, cy] of [[30, 16], [210, 22]]) for (let k = 0; k < 3; k++) bg.ellipse(cx + k * 7, cy - (k % 2) * 2, 6, 2, "#ffffff");
  // distant roofs for depth
  const far = night ? "#18214a" : "#a9c6dc", farDark = night ? "#141b3d" : "#97b6cf";
  for (let x = 0; x < W; x += 18) { const h = 8 + ((x * 7) % 9); bg.rect(x, 44 - h + 10, 16, h + 26, far); bg.hline(x - 1, 44 - h + 10, 18, farDark); }

  // the gate: posts, beam, the hanging sign
  const wood = night ? "#5a3826" : "#7a4b30", woodDark = night ? "#3b2418" : "#5a3622";
  fg.rect(3, 3, 3, GROUND - 3, wood).rect(250, 3, 3, GROUND - 3, wood).vline(5, 3, GROUND - 3, woodDark).vline(252, 3, GROUND - 3, woodDark);
  fg.rect(0, 2, W, 3, wood).hline(0, 4, W, woodDark).hline(0, 1, W, p.snow);
  const bx = 80, by = 6, bw = 96, bh = 21;
  fg.vline(bx + 10, 5, 2, woodDark).vline(bx + bw - 11, 5, 2, woodDark);
  fg.rect(bx, by, bw, bh, "#093529").rect(bx + 2, by + 2, bw - 4, bh - 4, "#0e4d3a");
  fg.hline(bx, by, bw, p.snow);
  const label = "SOREVIS", lw = textWidth(label, 2);
  fg.text(bx + Math.round((bw - lw) / 2) + 1, by + 4 + 1, label, "#06261d", 2);
  fg.text(bx + Math.round((bw - lw) / 2), by + 4, label, "#ffb648", 2);

  // strings of paper lanterns from the sign to the posts
  const lanterns = [];
  for (const [x0, x1] of [[6, bx], [bx + bw, 250]]) {
    for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), y = 6 + Math.round(7 * Math.sin(Math.PI * t)); fg.set(x, y, woodDark); if ((x - x0) % 13 === 6 && x - x0 > 3 && x1 - x > 3) lanterns.push([x, y]); }
  }
  for (const [x, y] of lanterns) { fg.rect(x - 2, y + 1, 5, 6, "#ffb648").hline(x - 2, y + 3, 5, "#d98a1f").hline(x - 1, y + 1, 3, "#ffd99a").hline(x - 1, y + 7, 3, p.beam); }

  // four shops
  const shops = [
    { x: 9, name: "VISITS", icon: "house", noren: "#2d4b8e", bubble: "BOOKED ✓" },
    { x: 70, name: "ONLINE", icon: "screen", noren: "#1d6e68", bubble: "PAID ✓" },
    { x: 132, name: "CLASSES", icon: "people", noren: "#7b3561", bubble: "+1 SEAT" },
    { x: 193, name: "ORDERS", icon: "cake", noren: "#a6362c", bubble: "NEW ORDER" }
  ];
  const inside = night ? ["#f4c47c", "#d9954f"] : ["#e9dcc2", "#cdb995"], counter = night ? "#7a4a2c" : "#8d5a38";
  const glows = [];
  shops.forEach((s, i) => {
    const x = s.x, w = 54;
    // walls and interior
    fg.rect(x, 46, w, GROUND - 46, night ? "#0e4d3a" : "#1a6a51");
    fg.rect(x + 3, 57, w - 6, GROUND - 57, inside[0]).rect(x + 3, 72, w - 6, GROUND - 72, inside[1]);
    fg.rect(x, 46, 2, GROUND - 46, wood).rect(x + w - 2, 46, 2, GROUND - 46, wood);
    // roof with snow
    for (let j = 0; j < 7; j++) fg.hline(x - 3 + Math.floor(j / 3), 39 + j, w + 6 - Math.floor(j / 3) * 2, j < 2 ? p.snow : j === 2 ? p.snowMid : j % 2 ? p.roof : p.roofDark);
    for (let k = 0; k < 6; k++) fg.set(x + 4 + k * 9, 46, p.snow).set(x + 4 + k * 9, 47, p.snowMid);
    // signboard
    fg.rect(x + 6, 48, w - 12, 9, woodDark);
    fg.text(x + Math.round((w - textWidth(s.name)) / 2), 49, s.name, night ? "#ffd27a" : "#f6e7c2");
    // noren curtain in three panels, with the icon
    for (let k = 0; k < 3; k++) fg.rect(x + 3 + k * 16, 57, 15, 9, s.noren);
    fg.hline(x + 3, 57, w - 6, woodDark);
    fg.sprite(x + Math.round((w - 9) / 2), 58, ICONS[s.icon], { "#": "#f4efe2" });
    // the specialist behind the counter
    const hats = ["#d6402e", "#2b2b38", "#2f8a6a", "#ffffff"], sx = x + 22;
    fg.sprite(sx, 66, [".hhh.", "hhhhh", ".sss.", ".sss.", "ccccc", "ccccc"], { h: hats[i], s: p.skin, c: s.noren });
    // counter and what is on it
    fg.rect(x + 5, 74, w - 10, 6, counter).hline(x + 5, 74, w - 10, night ? "#a46a3e" : "#b07a4f");
    if (i === 0) fg.rect(x + 8, 70, 9, 4, "#c8382c").hline(x + 10, 69, 5, "#5a5a66").rect(x + 36, 68, 2, 6, "#9aa0aa").rect(x + 36, 68, 7, 2, "#9aa0aa");
    if (i === 1) { fg.rect(x + 34, 67, 11, 6, "#3a3f4f").rect(x + 35, 68, 9, 4, p.screen).hline(x + 32, 73, 15, "#8d93a3"); fg.rect(x + 9, 70, 3, 4, "#7a5a3a").ellipse(x + 10, 68, 2, 2, "#3f8f4f"); glows.push([x + 39.5, 70, 8, p.screen]); }
    if (i === 2) { fg.rect(x + 34, 60, 14, 9, "#f7f7f2").hline(x + 36, 63, 8, "#4b7bd1").hline(x + 36, 66, 5, "#d1594b"); fg.rect(x + 8, 70, 3, 4, "#4b7bd1").rect(x + 12, 70, 3, 4, "#e5a83b"); }
    if (i === 3) { fg.rect(x + 35, 68, 10, 6, "#f3d6dc").hline(x + 35, 68, 10, "#fff6f0").rect(x + 39, 66, 1, 2, "#ffd27a").rect(x + 41, 66, 1, 2, "#ffd27a").rect(x + 8, 70, 8, 4, "#c9a26b").rect(x + 9, 66, 6, 4, "#d9b47e"); }
    if (night) glows.push([x + 27, 66, 26, "#ffcf86"]);
    // the notification bubble over the roof
    const bw2 = textWidth(s.bubble) + 6, bx2 = Math.min(x + Math.round((w - bw2) / 2), 248 - bw2), B = bubbles[i];
    B.rect(bx2 + 1, 28, bw2 - 2, 9, "#ffffff").rect(bx2, 29, bw2, 7, "#ffffff").rect(bx2 + Math.round(bw2 / 2) - 1, 37, 3, 1, "#ffffff").set(bx2 + Math.round(bw2 / 2), 38, "#ffffff");
    B.text(bx2 + 3, 29, s.bubble, i === 1 ? "#1d7a4a" : "#1c2747");
  });

  // street: snow, a curb, footprints
  fg.rect(0, GROUND, W, BAR - GROUND, p.snow).hline(0, GROUND, W, p.snowMid);
  for (let x = 4; x < W; x += 7) fg.set(x, GROUND + 4 + (x % 3), p.snowDeep).set(x + 2, GROUND + 6 - (x % 2), p.snowDeep);
  // a customer walking across, and a paper plane (Telegram) flying over
  walker.sprite(1, 0, [".hhh.", "hsss.", ".sss.", "rrrrr", ".ccc.", ".ccc.", ".ccc.", ".c.c.", ".d.d."], { h: p.hair, s: p.skin, r: p.torii, c: "#3d6f5a", d: "#2b2b38" });
  plane.sprite(0, 0, ["......##", "....####", "..######", "#####.##", "..##.#..", "...#...."], { "#": night ? "#cfe6ff" : "#ffffff" });

  statusBar(ui, W, BAR, "Any kind of service", "sorevis.com", p);
  const css = CSS_BASE + `
.walk{animation:walk 54.4s steps(272) infinite}@keyframes walk{from{transform:translateX(-10px)}to{transform:translateX(262px)}}
.fly{animation:fly 12s steps(30) infinite}@keyframes fly{0%{transform:translate(-20px,36px)}50%{transform:translate(118px,30px)}100%{transform:translate(270px,36px)}}
.b0,.b1,.b2,.b3{animation:pop 8s steps(1) infinite}.b1{animation-delay:-6s}.b2{animation-delay:-4s}.b3{animation-delay:-2s}
@keyframes pop{0%{opacity:1;transform:translateY(2px)}1.25%{opacity:1;transform:none}32.5%,100%{opacity:0}}`;
  const glowSvg = glows.map(([x, y, rad, c], i) => glow(`g${i}`, c, x, y, rad, i % 2 ? "fl" : "", night ? 0.8 : 0.5)).join("") +
    (night ? lanterns.map(([x, y], i) => glow(`l${i}`, "#ff9a5a", x + 0.5, y + 4, 7, "fl", 0.9)).join("") : "");
  const body = bg.image() + fg.image() + glowSvg + `<g class="walk"><g transform="translate(0 ${GROUND - 10})">${walker.paths()}</g></g>` +
    bubbles.map((B, i) => `<g class="b${i}">${B.paths()}</g>`).join("") + `<g class="fly">${plane.paths()}</g>` +
    snowfall(W, BAR, p.flake, p.flakeDim, 5) + ui.paths();
  return svg({
    w: W, h: H, body, css, still: ".fly,.b2,.b3{opacity:0}.walk{transform:translateX(120px)}", title: "Sorevis",
    desc: "A snowy street under a big sign that says SOREVIS. Four shops: home visits, online lessons, group classes and orders. Little notes pop up over the roofs: booked, paid, plus one seat, new order. A paper plane flies over."
  });
}

// ---------- the rec room: records and the jukebox ----------
const GAME_ICON = {
  parkour: ["..###..", "..###..", "......#", ".....##", "##.....", "##.....", "......."], dropper: ["#.....#", ".#...#.", "..#.#..", "...#...", "..###..", "...#...", "......."],
  tntrun: ["rrrrrrr", "rrrrrrr", "wwwwwww", "wkwkwkw", "rrrrrrr", "rrrrrrr", "......."], range: ["..###..", ".#####.", ".#####.", ".#####.", "..###..", ".......", "......."]
};
/** A wall-mounted high-score screen (the minigames of the 3D island: results only) and a jukebox (the track of the day). */
export function recroom(d) {
  const W = 256, H = 102, BAR = 90, FLOOR = 78, p = PAL.night;
  const bg = new Layer(W, H), fg = new Layer(W, H), ui = new Layer(W, H), neon = [new Layer(W, H), new Layer(W, H), new Layer(W, H)];
  // wall planks and a tatami floor
  for (let x = 0; x < W; x += 8) bg.rect(x, 0, 8, FLOOR, (x / 8) % 2 ? "#3a2921" : "#33241d").vline(x, 0, FLOOR, "#271a15");
  bg.rect(0, 0, W, 3, "#271a15").hline(0, 3, W, "#4a3428");
  bg.rect(0, FLOOR, W, BAR - FLOOR, "#b5a466").hline(0, FLOOR, W, "#5b4a2a").hline(0, FLOOR + 6, W, "#a39257");
  for (let x = 0; x < W; x += 32) bg.vline(x, FLOOR, BAR - FLOOR, "#5b4a2a");

  // the high-score screen
  const sx = 4, sy = 7, sw = 138, sh = 69;
  fg.rect(sx, sy, sw, sh, "#15151c").rect(sx + 1, sy + 1, sw - 2, 1, "#2e2e3a").rect(sx + 4, sy + 4, sw - 8, sh - 8, "#070b10");
  for (let y = sy + 4; y < sy + sh - 4; y += 2) fg.hline(sx + 4, y, sw - 8, "#0b1118");
  const head = "HIGH SCORES"; fg.text(sx + Math.round((sw - textWidth(head)) / 2), sy + 7, head, "#ffd23f");
  fg.hline(sx + 8, sy + 16, sw - 16, "#2a3a4a");
  const colors = ["#46d9ff", "#ff5fa2", "#ff6a3d", "#7ee06a"];
  d.games.forEach((g, i) => {
    const y = sy + 19 + i * 9, res = g.result ?? "-----", x0 = sx + 8, x1 = sx + sw - 8 - textWidth(res);
    fg.sprite(x0, y, GAME_ICON[g.key], { "#": colors[i], r: "#e23a2e", w: "#f4f1e6", k: "#15151c" });
    const end = x0 + 11 + fg.text(x0 + 11, y, g.name, colors[i]);
    for (let x = end + 4; x < x1 - 3; x += 4) fg.set(x, y + 6, "#3a4a5a");
    fg.text(x1, y, res, g.result != null ? "#f4f1e6" : "#4a5a6a");
  });
  const coin = "PLAY AT AKASYMOV.COM", coinL = new Layer(W, H); coinL.text(sx + Math.round((sw - textWidth(coin)) / 2), sy + sh - 12, coin, "#ffd23f");

  // the jukebox
  const jx = 149, jw = 103, jy = 5, top = (x) => { const t = (x - jx - (jw - 1) / 2) / (jw / 2); return jy + Math.round(15 * (1 - Math.sqrt(Math.max(0, 1 - t * t)))); };
  for (let x = jx; x < jx + jw; x++) { const t0 = top(x); fg.vline(x, t0, FLOOR - t0, "#6b3b22").vline(x, t0, 2, "#8a5232"); }
  for (let x = jx + 4; x < jx + jw - 4; x++) { const t0 = top(x) + 4; neon[0].set(x, t0, "#ff5fa2").set(x, t0 + 1, "#ff5fa2"); neon[1].set(x, t0 + 3, "#ffb43f"); neon[2].set(x, t0 + 5, "#46d9ff"); }
  fg.rect(jx + 4, 22, jw - 8, 44, "#c9ccd6").rect(jx + 5, 23, jw - 10, 42, "#141018").text(jx + 7, 25, "TRACK OF TODAY", "#ffb43f");
  if (d.track) {
    const lines = wrap(d.track.title, 15).slice(0, 2);
    lines.forEach((l, i) => fg.text(jx + 7, 36 + i * 10, l, "#fff4dc"));
    fg.text(jx + 7, 36 + lines.length * 10, d.track.artist, "#c9b7d9");
  } else fg.text(jx + 7, 36, "resting", "#c9b7d9");
  // speaker grille with an equalizer
  fg.rect(jx + 8, 67, jw - 16, 10, "#2a1a12");
  const bars = Array.from({ length: 14 }, (_, k) => { const x = jx + 10 + k * 6, h = 4 + ((k * 7) % 5); return `<rect x="${x}" y="${76 - h}" width="4" height="${h}" fill="${["#ff5fa2", "#ffb43f", "#46d9ff"][k % 3]}" class="eq" style="animation-duration:${[1, 1.5, 0.5][(k * 5) % 3]}s;animation-delay:-${((k * 7) % 5) / 10}s"/>`; });
  fg.rect(jx + 2, FLOOR - 1, jw - 4, 1, "#4a2816");

  statusBar(ui, W, BAR, "Rec room", `${d.trackCount} tracks · ${d.playTime}`, p);
  const css = CSS_BASE + `
.n0,.n1,.n2{animation:neon 3s steps(1) infinite}.n1{animation-delay:-1s}.n2{animation-delay:-2s}@keyframes neon{0%,100%{opacity:1}60%{opacity:.35}}
.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq 1s steps(5) infinite alternate}@keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}`;
  const body = bg.image() + glow("cg", "#46d9ff", sx + sw / 2, sy + sh / 2, 80, "", 0.18) + fg.image() + neon.map((L, i) => `<g class="n${i}">${L.paths()}</g>`).join("") + `<g class="bl">${coinL.paths()}</g>` + bars.join("") + ui.paths();
  return svg({
    w: W, h: H, body, css, title: "The rec room: high scores and the jukebox",
    desc: `High scores of the minigames on akasymov.com: ${d.games.map((g) => `${g.name.toLowerCase()} ${g.result ?? "no record yet"}`).join("; ")}. Track of today: ${d.track ? `${d.track.title}, ${d.track.artist}` : "none"}.`
  });
}

// ---------- the archive: public repositories as saved games ----------
const LANG = { Rust: "#dea584", TypeScript: "#3178c6", JavaScript: "#e0c52a", Python: "#3572a5", PHP: "#4f5d95", Vue: "#41b883", CSS: "#563d7c" };

/** A "restore a saved game" dialog in the style of old adventure games: the repositories worth opening are the save slots. */
export function saves(d) {
  const W = 256, H = 102, BAR = 90, p = PAL.night;
  const bg = new Layer(W, H), fg = new Layer(W, H), ui = new Layer(W, H), sel = new Layer(W, H);
  for (let y = 0; y < BAR; y++) bg.hline(0, y, W, y % 2 ? "#0e1538" : "#111a42");
  const r = rng(9); for (let k = 0; k < 50; k++) bg.set(Math.floor(r() * W), Math.floor(r() * BAR), "#26306a");
  // the dialog
  const x = 12, y = 5, w = 232, h = 80;
  fg.rect(x - 1, y - 1, w + 2, h + 2, "#000000").rect(x, y, w, h, "#c6c6c6").hline(x, y, w, "#ffffff").vline(x, y, h, "#ffffff").hline(x, y + h - 1, w, "#7b7b7b").vline(x + w - 1, y, h, "#7b7b7b");
  fg.text(x + 6, y + 4, "Restore a saved game", "#000000");
  // the list box
  const lx = x + 6, ly = y + 15, lw = 164, lh = 61;
  fg.rect(lx, ly, lw, lh, "#ffffff").hline(lx, ly, lw, "#7b7b7b").vline(lx, ly, lh, "#7b7b7b").hline(lx, ly + lh - 1, lw, "#e6e6e6");
  const rows = d.repos.slice(0, 6);
  rows.forEach((repo, i) => {
    const ry = ly + 2 + i * 10, L = i === 0 ? sel : fg, tw = textWidth(repo.short);
    if (i === 0) sel.rect(lx + 1, ry - 1, lw - 2, 10, "#000080");
    L.rect(lx + 3, ry + 2, 4, 4, LANG[repo.language] ?? "#9a9a9a");
    L.text(lx + 10, ry, clip(repo.name, Math.floor((lw - 14 - tw - 8) / FONT.advance)), i === 0 ? "#ffffff" : "#000000");
    L.text(lx + lw - 4 - tw, ry, repo.short, i === 0 ? "#c8d0ff" : "#555555");
  });
  // buttons, and the floppy disk the saves are on
  const bx = x + w - 58, btn = (by, label, def) => {
    fg.rect(bx - 1, by - 1, 52, 14, def ? "#000000" : "#c6c6c6").rect(bx, by, 50, 12, "#c6c6c6").hline(bx, by, 50, "#ffffff").vline(bx, by, 12, "#ffffff").hline(bx, by + 11, 50, "#7b7b7b").vline(bx + 49, by, 12, "#7b7b7b");
    fg.text(bx + Math.round((50 - textWidth(label)) / 2), by + 2, label, "#000000");
  };
  btn(ly + 1, "Restore", true); btn(ly + 18, "Cancel", false);
  fg.rect(bx + 14, ly + 36, 23, 23, "#23262f").rect(bx + 19, ly + 36, 13, 8, "#b9c0cf").rect(bx + 27, ly + 37, 3, 6, "#23262f").rect(bx + 17, ly + 47, 17, 12, "#efe9d8").hline(bx + 19, ly + 50, 13, "#c8392e").hline(bx + 19, ly + 53, 10, "#9aa3b5").hline(bx + 19, ly + 56, 12, "#9aa3b5").set(bx + 36, ly + 36, "#c6c6c6");

  statusBar(ui, W, BAR, "Archive", "github.com/ahksm", p);
  return svg({
    w: W, h: H, body: bg.image() + fg.image() + sel.paths() + ui.image(), title: "Saved games: public repositories",
    desc: `An old restore-a-saved-game dialog. The save slots are public repositories: ${rows.map((r2) => `${r2.name} (${r2.language || "text"}, ${r2.date})`).join(", ")}.`
  });
}

// ---------- Genesis: find the differences ----------
/** Two runs of one seed, side by side: the same person eats the same berry at the same moment. There is nothing to find. */
export function twins(d) {
  const W = 256, H = 106, BAR = 94, PW = 121, PH = 76, HZ = 36, r = rng(Number(d.seed) || 1);
  const v = new Layer(PW, PH), fire = [new Layer(PW, PH), new Layer(PW, PH)], glint = new Layer(PW, PH), ui = new Layer(W, H);
  const skyC = ["#5fa8dc", "#7dbce6", "#9fd0ee", "#c7e3ef", "#f3e3bd", "#f9cf96"];
  for (let y = 0; y < HZ; y++) for (let x = 0; x < PW; x++) { const f = (y / HZ) * 6, i = Math.floor(f); v.set(x, y, skyC[i > 0 && f - i < 0.3 && (x + y) % 2 ? i - 1 : i]); }
  v.ellipse(96, HZ - 6, 6, 6, "#fff3c8");
  for (let x = 0; x < PW; x++) { const h1 = Math.round(8 + 4 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.19)), h2 = Math.round(3 + 2 * Math.sin(x * 0.12 + 2)); v.vline(x, HZ - h1, h1, "#8ea6c8").set(x, HZ - h1, "#a7bcd8").vline(x, HZ - h2, h2 + 2, "#7f9a72"); }
  v.rect(0, HZ + 1, PW, PH - HZ, "#cdb45f").rect(0, HZ + 1, PW, 3, "#a9b06a");
  for (let k = 0; k < 90; k++) { const x = Math.floor(r() * PW), y = HZ + 6 + Math.floor(r() * 34); v.set(x, y, "#93863c").set(x, y - 1, "#a99a44"); }
  for (let y = HZ + 1; y < PH; y++) { const t = (y - HZ) / 40, mid = 84 + 26 * t + 9 * Math.sin(t * 5), half = 1 + t * 6; v.hline(Math.round(mid - half) - 1, y, Math.round(half * 2) + 3, "#7fa256").hline(Math.round(mid - half), y, Math.round(half * 2), "#3e8cc6"); if (y % 3 === 0 && t > 0.2) glint.hline(Math.round(mid - half / 2) + (y % 4), y, 3, "#c9ecfa"); }
  for (const [x, y, w] of [[70, 44, 12], [14, 50, 17]]) { v.vline(x, y - 13, 13, "#5b4330").line(x, y - 8, x - 7, y - 14, "#5b4330").line(x, y - 8, x + 7, y - 14, "#5b4330"); for (let i = -w; i <= w; i++) { const t = Math.round(3 * Math.sqrt(1 - (i / (w + 1)) ** 2)); v.vline(x + i, y - 14 - t, t + 1, "#4a6a35").set(x + i, y - 14 - t, "#6d9450"); } }
  // the bush in question
  v.ellipse(30, 66, 9, 6, "#3f6a36").ellipse(28, 64, 6, 3, "#5a8a48"); for (const [i, j] of [[-5, -1], [1, -3], [5, 1], [-2, 2], [3, 3], [-7, 2]]) v.rect(30 + i, 66 + j, 2, 2, d.berry.poisonHex);
  const P = { h: "#1f1512", s: "#8a5a3c", b: "#a8683c", B: "#8a5230", g: "#7f9a52", w: "#ffffff" };
  const stand = [".hhh.", "hhhhh", "hssss", ".sss.", "bbbbb", "sbbbs", "sbbbs", ".BBB.", ".s.s.", ".s.s."], step = [...stand.slice(0, 8), ".s.s.", "s...s"], eat = [".hhh.", "hhhhh", "hssss", ".ssss", "bbbs.", "sbbb.", "sbbb.", ".BBB.", ".s.s.", ".s.s."];
  const child = [".hh.", "hhss", ".ss.", "bbbb", "sbbs", ".s.s"], sitting = [".hhh.", "hhhhh", "ssssh", ".sss.", "bbbbb", "sbbbs", ".ssss"];
  const L = (draw) => { const l = new Layer(PW, PH); draw(l); return l.paths(); };
  // the fire and the two who watch
  v.rect(56, 70, 9, 2, "#3b2418"); fire[0].sprite(57, 63, ["...#...", ".##..#.", ".#Y#.#.", "#YYY##.", "#YWWY#.", ".YWWY.."], { "#": "#e8562a", Y: "#ffb43a", W: "#fff2b0" }); fire[1].sprite(57, 63, [".#..#..", ".#.##..", "..#Y#..", ".#YYY#.", "#YWWYY#", "..YWWY."], { "#": "#e8562a", Y: "#ffb43a", W: "#fff2b0" });
  const bubble = (l, x, y, t, c = "#1c2747") => { const w = textWidth(t) + 6; l.rect(x + 1, y, w - 2, 11, "#ffffff").rect(x, y + 1, w, 9, "#ffffff").rect(x + 5, y + 11, 3, 1, "#ffffff").set(x + 5, y + 12, "#ffffff").text(x + 3, y + 2, t, c); };
  const scene = v.image() + `<g class="gl2">${glint.paths()}</g><g class="t1">${fire[0].paths()}</g><g class="t2">${fire[1].paths()}</g>` +
    L((l) => l.sprite(70, 62, sitting, P).sprite(50, 61, child, P)) +
    `<g class="go"><g class="t1">${L((l) => l.sprite(38, 58, stand, P, true))}</g><g class="t2">${L((l) => l.sprite(38, 58, step, P, true))}</g></g>` +
    `<g class="eat">${L((l) => l.sprite(38, 58, eat, P, true).rect(37, 61, 2, 2, d.berry.poisonHex))}</g>` +
    `<g class="ill">${L((l) => l.sprite(38, 58, stand, { ...P, s: "#8c9a4e" }, true))}</g>` +
    `<g class="rip">${L((l) => l.sprite(36, 64, ["..BBbb....", "ssBBbbbshh", "ssBBbbbssh", ".......shh"], { ...P, s: "#8c9a4e" }))}</g>` +
    `<g class="why">${L((l) => bubble(l, 34, 44, "WHY?", "#c8392e"))}</g><g class="oh">${L((l) => bubble(l, 47, 46, "!"))}</g>`;
  // the page around the two panels: newspaper puzzle
  ui.rect(0, 0, W, H, "#f3ead2").rect(4, 14, PW + 2, PH + 2, "#2a2620").rect(129, 14, PW + 2, PH + 2, "#2a2620");
  [[5, "RUN 1"], [130, "RUN 2"]].forEach(([x, t]) => { const id = `seed ${d.seed}`; ui.text(x, 4, t, "#2a2620"); ui.text(x + 36, 4, id, "#97896a"); });
  statusBar(ui, W, BAR, "Find the differences", "0 found", { bar: "#1c2747", barText: "#f3eedd" });
  const css = `.t1,.t2{animation:t1 .4s steps(1) infinite}.t2{animation-name:t2}@keyframes t1{50%{opacity:0}}@keyframes t2{0%,100%{opacity:0}50%{opacity:1}}
.gl2{animation:g2 2s steps(4) infinite}@keyframes g2{from{transform:translate(-1px,-1px)}to{transform:translate(2px,2px)}}
.go{animation:go 12s steps(36) infinite,goo 12s steps(1) infinite}@keyframes go{0%{transform:translateX(54px)}30%,100%{transform:none}}@keyframes goo{0%{opacity:1}30%,100%{opacity:0}}
.eat,.ill,.rip,.why,.oh{animation:eat 12s steps(1) infinite}@keyframes eat{0%,42.5%,100%{opacity:0}30%{opacity:1}}
.ill{animation-name:ill}@keyframes ill{0%,52.5%,100%{opacity:0}42.5%{opacity:1}}
.rip{animation-name:rip}@keyframes rip{0%,97.5%,100%{opacity:0}52.5%{opacity:1}}
.why{animation-name:why}@keyframes why{0%,95%,100%{opacity:0}60%{opacity:1}}
.oh{animation-name:oh}@keyframes oh{0%,60%,100%{opacity:0}52.5%{opacity:1}}`;
  return svg({
    w: W, h: H, css, still: ".go,.ill,.eat,.oh,.t2{opacity:0}", body: ui.image() + `<g transform="translate(5 15)"><svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}">${scene}</svg></g><g transform="translate(130 15)"><svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}">${scene}</svg></g>`,
    title: "Genesis: find the differences",
    desc: `Two runs of the same seed, ${d.seed}, side by side. In both a person walks to a bush, eats a berry, falls ill and dies, and a bubble asks why. Differences found: 0.`
  });
}

// ---------- the stack: a drill core ----------
export const STACK = [
  ["FRONTEND", "React, Next.js, Vue, Three.js", "#7dbce6", "#5fa4d2", "#1b3a52"],
  ["MOBILE", "React Native, Expo", "#8fd0b0", "#6fb893", "#17402f"],
  ["BACKEND", "NestJS, Go, Node.js, Laravel", "#e2b36a", "#cf9b4e", "#4a3110"],
  ["REALTIME", "WebSockets, Redis, LiveKit", "#e58f6a", "#d17650", "#4f2010"],
  ["DATA", "PostgreSQL, Prisma, raw SQL", "#a58fd0", "#8d76bd", "#2c1f4a"],
  ["AI", "Claude, GPT, speech, images", "#e08fb4", "#cb759d", "#4a1a30"],
  ["OPS", "Docker, Nginx, Cloudflare", "#8b93ad", "#747d99", "#1e2436"],
  ["BEDROCK", "TypeScript, Python, Go, Rust, PHP", "#5a5f7d", "#4b5070", "#e6e9ff"]
];
/** The drill core: what the island stands on, from the surface down to bedrock. */
export function core() {
  const W = 268, RH = 13, H = STACK.length * RH + 14, L = new Layer(W, H), r = rng(88), X0 = 3, X1 = 265, DEEP = 57;
  STACK.forEach(([label, text, a, b, ink], i) => {
    const y0 = 6 + i * RH;
    for (let y = y0; y < (i === STACK.length - 1 ? H - 6 : y0 + RH); y++) for (let x = X0; x < X1; x++) { const edge = Math.round(1.4 * Math.sin(x * 0.11 + i * 2) + 0.8 * Math.sin(x * 0.31 + i)); const k = y - y0 < 2 + edge && i > 0 ? i - 1 : i; L.set(x, y, STACK[k][2]); }
    for (let k = 0; k < 46; k++) { const x = X0 + Math.floor(r() * (X1 - X0 - 6)), y = y0 + 3 + Math.floor(r() * (RH - 3)); if (i % 3 === 0) L.hline(x, y, 3 + Math.floor(r() * 5), b); else if (i % 3 === 1) L.rect(x, y, 2, 1, b).set(x + 1, y + 1, b); else L.set(x, y, b).set(x + 1, y - 1, b).set(x + 2, y, b); }
  });
  // a core is round: light along the top edge, shade along both sides
  const ui = new Layer(W, H);
  STACK.forEach(([label, text, a, b, ink], i) => { const y = 6 + i * RH + 4; ui.text(X0 + 5, y, label, ink); ui.text(X0 + DEEP, y, text, ink); });
  const shade = `<linearGradient id="cy" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".05" stop-color="#000" stop-opacity=".1"/><stop offset=".12" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>`;
  return svg({
    w: W, h: H, radius: 0, body: `<defs>${shade}<clipPath id="cc"><path d="M${X0} 9q0-3 6-3H${X1 - 6}q6 0 6 3V${H - 9}q0 3-6 3H${X0 + 6}q-6 0-6-3z"/></clipPath></defs><g clip-path="url(#cc)">${L.image()}<rect x="${X0}" y="6" width="${X1 - X0}" height="${H - 12}" fill="url(#cy)"/></g>${ui.paths()}`,
    title: "The stack as a drill core", desc: STACK.map(([l, t]) => `${l.toLowerCase()}: ${t}`).join("; ")
  });
}
