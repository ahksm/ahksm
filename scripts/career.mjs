// The career as a climb: a ladder shaft under the snow, one room for every job, and a hatch that is still locked.
import { rng, svg, textWidth, mix } from "./pixel.mjs";
import { Pen, C, person } from "./sprites.mjs";

const ROOM = 34; // the height of a room with its floor
const desk = (L, x, f, w = 20) => L.rect(x, f - 9, w, 2, C.woodL).vline(x + 2, f - 7, 7, C.wood).vline(x + w - 3, f - 7, 7, C.wood);
/** From the bottom up. draw(L, x, f): a scene 48 wide, f is the floor. */
const JOBS = [
  { name: ["Mirasoft"], date: "Aug 2022", wall: "#31565a", draw: (L, x, f) => { // the first desk: an old monitor and a pile of books
    desk(L, x + 18, f, 28); L.rect(x + 24, f - 23, 16, 13, "#d8d0b8").rect(x + 26, f - 21, 12, 9, "#12303a").rect(x + 29, f - 10, 6, 1, "#a89f86").hline(x + 27, f - 19, 7, "#7dffd6").hline(x + 27, f - 17, 9, "#7dffd6").hline(x + 27, f - 15, 5, "#ffd451"); person(L, x + 8, f - 16, { top: "#3f6fb5", topD: "#2c4f86", arms: "reach" }); ["#c8392e", "#ffd451", "#2f8a6a"].forEach((c, i) => L.rect(x + 41 - (i % 2), f - 11 - i * 2, 5, 2, c)); } },
  { name: ["amoCRM"], date: "Aug 2023", wall: "#2d4a78", draw: (L, x, f) => { // a wall of deals moving from column to column
    L.rect(x + 2, f - 26, 32, 18, "#17263f"); [["#5fd3ff", 4], ["#ffd451", 3], ["#ff9a5a", 2], ["#8df07a", 1]].forEach(([c, n], i) => { L.rect(x + 4 + i * 7, f - 24, 6, 1, c); for (let j = 0; j < n; j++) L.rect(x + 4 + i * 7, f - 22 + j * 3, 6, 2, mix(c, "#ffffff", 0.55)); }); person(L, x + 36, f - 16, { top: "#3f6fb5", topD: "#2c4f86", arms: "reach", flip: true }); } },
  { name: ["Web Themes", "Development"], date: "Oct 2023", wall: "#5a3d72", draw: (L, x, f) => { // websites hang on the wall like paintings, one is still wet
    [["#e8739a", 2, 25], ["#5fd3ff", 17, 25], ["#ffb648", 32, 25]].forEach(([c, i, u]) => L.rect(x + i, f - u, 13, 12, C.ink).rect(x + i + 1, f - u + 1, 11, 10, "#f8f6ee").rect(x + i + 1, f - u + 1, 11, 3, c).rect(x + i + 2, f - u + 5, 5, 4, mix(c, "#ffffff", 0.5)).hline(x + i + 8, f - u + 5, 3, "#9aa3b5").hline(x + i + 8, f - u + 7, 3, "#9aa3b5"));
    person(L, x + 22, f - 13, { top: "#3f6fb5", topD: "#2c4f86", arms: "up", sit: true }); L.rect(x + 21, f - 3, 10, 3, C.woodL).rect(x + 36, f - 5, 5, 5, C.steel).hline(x + 36, f - 5, 5, "#ffb648").vline(x + 39, f - 7, 3, "#ffb648"); } },
  { name: ["Codico"], date: "Jul 2025", wall: "#3a4458", draw: (L, x, f) => { // two screens of interface code
    desk(L, x + 2, f, 32); L.rect(x + 3, f - 25, 14, 13, C.ink).rect(x + 18, f - 25, 14, 13, C.ink).rect(x + 4, f - 24, 12, 11, "#141c2e").rect(x + 19, f - 24, 12, 11, "#f1f4f8").vline(x + 10, f - 12, 3, C.steelD).vline(x + 25, f - 12, 3, C.steelD); [["#ff8ad0", 1, 5], ["#5fd3ff", 3, 6], ["#8df07a", 3, 4], ["#ffd451", 1, 7]].forEach(([c, i, w], j) => L.hline(x + 4 + i, f - 22 + j * 2, w, c)); L.rect(x + 20, f - 23, 10, 3, "#4a7bd1").rect(x + 20, f - 19, 4, 4, "#ffb648").rect(x + 26, f - 19, 4, 4, "#8fd0b0"); person(L, x + 34, f - 16, { top: "#3f6fb5", topD: "#2c4f86", arms: "reach", flip: true }); } },
  { name: ["Sorevis"], date: "Jun 2026 - now", wall: "#0e4d3a", draw: (L, x, f) => { // his own shop
    L.rect(x + 3, f - 26, 40, 9, C.emeraldD).hline(x + 3, f - 26, 40, "#2f8a6a"); [0, 1, 2, 3, 4].forEach((i) => L.rect(x + 4 + i * 8, f - 17, 7, 3, i % 2 ? "#f4efe2" : "#d8402e")); L.text(x + 11, f - 25, "OPEN", C.amber); person(L, x + 19, f - 14, { top: "#3f6fb5", topD: "#2c4f86", arms: "front", sit: true }); L.rect(x + 5, f - 7, 36, 7, "#8d5a38").hline(x + 5, f - 7, 36, "#b07a4f").rect(x + 32, f - 11, 6, 4, "#f7d6df").hline(x + 32, f - 11, 6, "#ffffff").rect(x + 9, f - 12, 8, 5, C.ink).rect(x + 10, f - 11, 6, 3, "#a9ecd0"); } },
  { name: ["Ayalito"], date: "Jul 2026 - now", wall: "#5a4a40", draw: (L, x, f) => { // the coffee machine
    L.rect(x + 4, f - 27, 20, 27, "#222838").rect(x + 5, f - 26, 18, 25, "#3d475c").rect(x + 7, f - 24, 14, 6, "#121a27").hline(x + 8, f - 22, 9, "#7dffd6").hline(x + 8, f - 20, 6, "#c9783e").rect(x + 7, f - 16, 14, 11, "#0d1119").rect(x + 12, f - 16, 4, 2, C.steel).rect(x + 11, f - 10, 6, 5, C.white).vline(x + 17, f - 9, 3, C.white).hline(x + 11, f - 8, 6, "#c9783e"); person(L, x + 35, f - 16, { top: "#3f6fb5", topD: "#2c4f86", arms: "front", flip: true }); L.rect(x + 26, f - 9, 9, 9, "#c69a63").hline(x + 26, f - 9, 9, "#e0b983").rect(x + 28, f - 6, 4, 4, C.white).set(x + 29, f - 5, C.ink).set(x + 31, f - 3, C.ink); } }
];
const LAYOUT = {
  // rooms on both sides of the shaft, every next one half a floor higher
  wide: { W: 320, H: 144, scale: 3.2, shaft: 149, sign: [8, 16], bubble: [97, 17], at: (i) => (i % 2 ? { x: 174, w: 142, scene: 178, text: 230 } : { x: 4, w: 142, scene: 96, text: 9 }), floor: (i) => 140 - i * 19 },
  phone: { W: 200, H: 278, scale: 2, shaft: 5, sign: [44, 13], bubble: [30, 28], at: () => ({ x: 31, w: 165, scene: 35, text: 90 }), floor: (i) => 274 - i * 39 }
};

export function career(layout = "wide") {
  const { W, H, scale, shaft, sign, bubble: [bx, by], at, floor } = LAYOUT[layout], r = rng(2208), L = new Pen(W, H), cx = shaft + 11, lights = [], dark = [];
  // the rock under the snow
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.set(x, y, y < 30 ? "#6b4a39" : y < H * 0.62 ? "#574139" : "#4a4a5c");
  for (let k = 0; k < (W * H) / 130; k++) { const x = Math.floor(r() * W), y = Math.floor(r() * H), c = L.get(x, y); L.rect(x, y, 3 + Math.floor(r() * 5), 1 + (k % 2), mix(c, k % 3 ? "#000000" : "#ffffff", k % 3 ? 0.14 : 0.08)); }
  // the shaft and its ladder
  L.rect(shaft, 12, 22, H - 12, C.black).vline(shaft - 1, 12, H - 12, C.woodD).vline(shaft + 22, 12, H - 12, C.woodD); for (let y = 14; y < H; y++) { L.set(shaft + 4, y, C.woodL).set(shaft + 5, y, C.wood).set(shaft + 16, y, C.woodL).set(shaft + 17, y, C.wood); if (y % 5 === 0) L.hline(shaft + 6, y, 10, C.woodL).hline(shaft + 6, y + 1, 10, C.woodD); }
  JOBS.forEach((job, i) => {
    const { x, w, scene, text } = at(i), b = floor(i), y = b - ROOM + 1, f = b - 4;
    L.rect(x - 1, y - 1, w + 2, ROOM + 1, C.woodD).rect(x, y, w, ROOM - 5, job.wall).hline(x, y, w, mix(job.wall, "#000000", 0.35)).rect(x, f, w, 4, "#9a673f").hline(x, f, w, "#c08a58"); for (let k = 9; k < w; k += 14) L.vline(x + k, f + 1, 3, C.wood);
    for (let j = 0; j < 4; j++) for (let k = j % 2 ? 11 : 3; k < w - 6; k += 16) L.hline(x + k, y + 5 + j * 6, 7, mix(job.wall, "#ffffff", 0.07));
    const right = x > shaft; L.rect(right ? shaft + 20 : x + w - 1, f, right ? x - shaft - 19 : shaft - x - w + 4, 3, "#9a673f").hline(right ? shaft + 20 : x + w - 1, f, right ? x - shaft - 19 : shaft - x - w + 4, "#c08a58"); // the ledge into the shaft
    const S = new Pen(W, H); job.draw(S, scene, f); for (let k = 0; k < S.px.length; k++) if (S.px[k]) L.px[k] = S.px[k];
    const lines = [...job.name, job.date], top = y + (lines.length > 2 ? 0 : 5); lines.forEach((l, k) => L.text(text, top + k * (lines.length > 2 ? 9 : 10) + (lines.length > 2 ? 2 : 1), l, k < job.name.length ? "#fff6dc" : "#ffc46a"));
    lights.push(`<circle class="c${i}" cx="${scene + 23}" cy="${y + 10}" r="34" fill="url(#lamp)"/>`); dark.push(`<rect class="d${i}" x="${scene - 3}" y="${y}" width="${x > shaft ? 50 : x + w - scene + 3}" height="${ROOM - 5}" fill="#0b0a10"/>`);
  });
  // the snow, and the hatch in it: closed until 2027
  for (let x = 0; x < W; x++) { const t = 7 + Math.round(1.3 * Math.sin(x / 11) + 0.8 * Math.sin(x / 4)); L.vline(x, 0, t, "#f2f6ff").set(x, t, "#cbd8f4").set(x, t + 1, "#93a4d4"); if (x % 5 === 0) L.set(x, 2, "#cbd8f4"); }
  L.rect(shaft - 6, 2, 34, 11, C.woodD).rect(shaft - 5, 3, 32, 9, "#8a5a38"); for (let k = 0; k < 4; k++) L.vline(shaft + 2 + k * 8, 3, 9, C.wood); L.rect(shaft - 5, 5, 32, 1, C.steelD).rect(shaft - 5, 9, 32, 1, C.steelD);
  L.rect(cx - 4, 13, 9, 8, "#d9a93a").rect(cx - 4, 13, 9, 1, "#ffe08a").vline(cx - 3, 9, 4, C.steelL).vline(cx + 3, 9, 4, C.steelL).hline(cx - 2, 8, 5, C.steelL).rect(cx, 15, 1, 4, C.ink).set(cx - 1, 16, C.ink).set(cx + 1, 16, C.ink);
  // a sign that says what is behind it
  { const [x, y] = sign, t = "TUIT, 2027", w = textWidth(t) + 22, right = x < shaft; L.rect(x, y, w, 13, C.woodD).rect(x + 1, y + 1, w - 2, 11, "#2f3a66").hline(x + 1, y + 1, w - 2, "#59648c").text(x + 5, y + 3, t, "#ffe08a");
    if (right) L.sprite(x + w - 13, y + 4, ["....#..", ".....#.", "#######", ".....#.", "....#.."], { "#": "#ffe08a" }); else L.sprite(x + w - 13, y + 4, ["..#....", ".#.....", "#######", ".#.....", "..#...."], { "#": "#ffe08a" }); }
  if (layout === "wide") { const y = floor(0) - 12; L.text(180, y + 1, "← first job, 2022", mix("#4a4a5c", "#ffffff", 0.5)); }
  // me on the ladder, seen from the back, a lamp on the head
  const back = (flip) => { const M = new Pen(10, 13); M.sprite(1, 0, ["...LL...", "..HHHH..", ".HHHHHH.", ".HHHHHH.", "..HHHH..", "s.cccc..", "cccccccc", ".ccCCcc.", ".ccCCccs", "..cccc..", "..pppp..", "..p..bb.", "..bb...."], { H: "#2a211f", L: "#fff2b0", s: C.skin, c: "#3f6fb5", C: "#2c4f86", p: "#2f3346", b: C.ink }, flip); return M.paths(); };
  const T = 26, stops = [...JOBS.map((_, i) => floor(i) - 3), 34], pct = (t) => `${+((t / T) * 100).toFixed(3)}%`, last = stops[6];
  let t = 0, keys = `0%{transform:translateY(${H - last}px)}`; const on = [];
  stops.forEach((y, i) => { t += i === 0 || i === 6 ? 1 : 2; on.push(t); keys += pct(t) + (i < 6 ? `,${pct(t + 1)}` : ",100%") + `{transform:translateY(${y - last}px)}`; t += 1; });
  const css = `.me{animation:me ${T}s steps(10) infinite}@keyframes me{${keys}}.f1,.f2{animation:f1 .8s steps(1) infinite}.f2{animation-name:f2}@keyframes f1{50%{opacity:0}}@keyframes f2{0%,100%{opacity:0}50%{opacity:1}}` +
    JOBS.map((_, i) => `.d${i}{opacity:0;animation:d${i} ${T}s steps(1) infinite}@keyframes d${i}{0%{opacity:.5}${pct(on[i])},100%{opacity:0}}.c${i}{animation:c${i} ${T}s steps(1) infinite}@keyframes c${i}{0%{opacity:0}${pct(on[i])},100%{opacity:1}}`).join("") + `.no{opacity:0;animation:no ${T}s steps(1) infinite}@keyframes no{0%,100%{opacity:0}${pct(on[6] + 1)}{opacity:1}}`;
  const B = new Pen(W, H), bt = "not yet", bw = textWidth(bt) + 6, side = layout === "wide" ? bx + bw : bx - 2; B.rect(bx + 1, by, bw - 2, 11, "#ffffff").rect(bx, by + 1, bw, 9, "#ffffff").rect(side, by + 6, 2, 2, "#ffffff").text(bx + 3, by + 2, bt, "#1c2747");
  const body = `<radialGradient id="lamp"><stop offset="0" stop-color="#ffcf86" stop-opacity=".42"/><stop offset=".5" stop-color="#ffcf86" stop-opacity=".14"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></radialGradient>` + L.image() + dark.join("") + lights.join("") +
    `<g class="me"><circle cx="${cx}" cy="${last - 8}" r="19" fill="url(#lamp)"/><g transform="translate(${cx - 5} ${last - 13})"><g class="f1">${back(false)}</g><g class="f2">${back(true)}</g></g></g><g class="no">${B.paths()}</g>`;
  return svg({ w: W, h: H, scale, body, css, still: ".f2{opacity:0}", title: "Six jobs and a locked hatch", desc: `Rooms along a ladder shaft, from the bottom up: ${JOBS.map((j) => `${j.name.join(" ")}, ${j.date}`).join("; ")}. The hatch at the top is locked: TUIT, 2027.` });
}
