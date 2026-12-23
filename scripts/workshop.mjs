// The workshop, seen close: six products, a picture and a link for each. Together the six make one wall cabinet.
import { rng, svg, textWidth, mix } from "./pixel.mjs";
import { Pen, C } from "./sprites.mjs";

const W = 128, H = 80, BENCH = 64;
const layer = (draw) => { const L = new Pen(W, H); draw(L); return L.paths(); };
const g = (cls, draw, style = "") => `<g class="${cls}"${style ? ` style="${style}"` : ""}>${typeof draw === "string" ? draw : layer(draw)}</g>`;
const light = (id, x, y, r, c, o = 0.5) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".5" stop-color="${c}" stop-opacity="${o * 0.32}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;

/** One compartment of the cabinet: frame, wall, bench, the name on a plate and a few words on the drawer. */
function box({ name, words, wall, sign, ink = "#ffe7b0", lamp = C.amber, inside, css = "", still = "", desc }) {
  const L = new Pen(W, H), dark = mix(wall, "#000000", 0.28), pale = mix(wall, "#ffffff", 0.1);
  L.rect(0, 0, W, H, C.woodD).rect(1, 1, W - 2, H - 2, C.wood).rect(2, 2, W - 4, H - 4, C.woodD).rect(3, 3, W - 6, BENCH - 3, wall).hline(3, 3, W - 6, dark).hline(3, 4, W - 6, dark);
  for (let j = 0; j * 6 < BENCH - 12; j++) for (let x = j % 2 ? 10 : 4; x < W - 13; x += 14) L.hline(x, 9 + j * 6, 9, pale);
  L.rect(3, BENCH, W - 6, 3, C.woodL).hline(3, BENCH, W - 6, "#c08a58").hline(3, BENCH + 2, W - 6, C.woodD).rect(3, BENCH + 3, W - 6, 10, "#5b3724").hline(3, BENCH + 3, W - 6, C.woodD);
  L.text(Math.round((W - textWidth(words)) / 2), BENCH + 5, words, "#f0dca8");
  const top = new Pen(W, H), w = textWidth(name) + 8; top.rect(4, 4, w, 13, C.woodD).rect(5, 5, w - 2, 11, sign).hline(5, 5, w - 2, mix(sign, "#ffffff", 0.25)).text(8, 7, name, ink);
  return svg({ w: W, h: H, fit: [846, 528], edge: C.woodD, radius: 0, css, still, title: name, desc, body: L.image() + light("lamp", 64, 22, 62, lamp, 0.34) + inside + top.paths() });
}

const QR = ["###.#.###", "#.#..##.#", "###.#.###", "...##....", "#.#.##.#.", ".#.#..###", "###.##..#", "#.#.#.##.", "###..#.##"];

const ayalito = () => {
  // the machine: its stock on the screen, a cup under the tap; next to it a cartridge under the scanner
  const body = layer((L) => {
    L.rect(9, 18, 60, 46, "#222838").rect(10, 19, 58, 44, "#3d475c").vline(67, 19, 44, "#2e374a").rect(13, 21, 52, 13, "#121a27");
    ["#c9783e", "#f3ead8", "#7dffd6"].forEach((c, i) => L.rect(42, 23 + i * 3, 20, 2, "#22304a").rect(42, 23 + i * 3, [15, 9, 17][i], 2, c)); L.text(16, 24, "18", "#7dffd6").text(29, 24, "%", "#4fb39a");
    L.rect(13, 36, 36, 24, "#0d1119").rect(26, 36, 10, 4, C.steel).rect(28, 40, 6, 2, C.steelD).rect(13, 58, 36, 2, "#56627c"); for (let x = 14; x < 49; x += 3) L.set(x, 58, "#1b2230");
    L.rect(52, 37, 13, 21, "#2e374a").rect(54, 39, 9, 3, "#7dffd6").rect(54, 44, 9, 3, "#56627c").rect(54, 49, 9, 3, "#56627c").rect(57, 54, 3, 3, "#ffb648");
    L.rect(24, 47, 14, 11, C.white).rect(25, 58, 12, 1, "#d8d4c6").rect(38, 49, 3, 1, C.white).rect(40, 50, 1, 4, C.white).rect(38, 54, 3, 1, C.white).rect(26, 49, 10, 8, "#efe9da");
    // the cartridge
    L.rect(83, 30, 34, 34, "#a87a48").rect(83, 30, 34, 5, "#c69a63").hline(83, 35, 34, "#8a6238").vline(116, 30, 34, "#8a6238").rect(88, 38, 24, 23, C.white); QR.forEach((r, j) => [...r].forEach((c, i) => c === "#" && L.rect(91 + i * 2, 40 + j * 2, 2, 2, C.ink)));
    L.rect(94, 6, 12, 8, "#2b3242").rect(96, 14, 8, 2, "#ff5a4c").vline(99, 3, 3, C.ink);
  });
  return box({
    name: "Ayalito", words: "Coffee machine ERP", wall: "#4c5468", sign: "#6b3f22", lamp: "#ffd9a0",
    desc: "A coffee machine pours a cup. Its stock is on the screen, and a cartridge gets its QR code read.",
    inside: body + g("lv", (L) => L.rect(26, 49, 10, 8, "#6b3a1e").hline(26, 49, 10, "#a8683c")) + g("po", (L) => L.rect(30, 42, 2, 9, "#7a4524").vline(30, 42, 9, "#9a5f34")) +
      [0, 1].map((k) => g("st", (L) => L.set(28 + k * 5, 44, "#ffffff").set(29 + k * 5, 43, "#ffffff").set(28 + k * 5, 42, "#ffffff"), `animation-delay:-${k}s`)).join("") +
      g("sc", (L) => L.hline(88, 40, 24, "#ff5a4c")) + g("ok", (L) => L.rect(106, 24, 13, 12, "#2f8a5a").sprite(108, 26, ["........#", ".......##", "......##.", "#....##..", "##..##...", ".####....", "..##....."], { "#": "#ffffff" })) + light("scr", 40, 27, 30, "#7dffd6", 0.22),
    css: `.lv{transform-origin:0 57px;animation:lv 8s steps(8) infinite}@keyframes lv{0%,10%{transform:scaleY(0)}50%,100%{transform:none}}.po{animation:po 8s steps(1) infinite}@keyframes po{0%,50%,100%{opacity:0}7.5%{opacity:1}}` +
      `.st{animation:st 2s steps(5) infinite}@keyframes st{0%{transform:translateY(2px);opacity:0}50%{opacity:.8}100%{transform:translate(2px,-5px);opacity:0}}.sc{animation:sc 8s steps(20) infinite,so 8s steps(1) infinite}@keyframes sc{0%{transform:none}25%,100%{transform:translateY(20px)}}@keyframes so{0%{opacity:1}30%,100%{opacity:0}}.ok{animation:ok 8s steps(1) infinite}@keyframes ok{0%,95%,100%{opacity:0}30%{opacity:1}}`,
    still: ".po,.sc,.st{opacity:0}"
  });
};

const invitebloom = () => {
  const flower = (L, x, y, c, m = "#ffd451") => L.sprite(x - 2, y - 2, [".##..", "##m##", ".mmm.", "##m##", "..##."], { "#": c, m });
  const X = 26, Y = 39, w = 76, h = 24, F = 15, paper = "#fff4e6", edge = "#e2c9ac";
  const half = (y) => Math.round((w / 2 - 1) * (1 - y / F)), flap = (up) => (L) => { for (let y = 0; y < F; y++) { const yy = up ? Y - y : Y + y; L.hline(64 - half(y), yy, half(y) * 2, up ? "#f3dcc0" : "#fbe9d3").set(64 - half(y), yy, edge).set(63 + half(y), yy, edge); } };
  return box({
    name: "InviteBloom", words: "Online invitations", wall: "#8a5a6c", sign: "#a83a5a", ink: "#ffe3ec", lamp: "#ffd9e6",
    desc: "An envelope with a wax seal opens and a card with flowers comes out: you're invited.",
    inside: g("op", flap(true)) + layer((L) => L.rect(X, Y, w, h, "#d9b894")) +
      g("card", (L) => { L.rect(34, 40, 60, 22, "#ffffff").rect(35, 41, 58, 20, "#f3b6c6").rect(36, 42, 56, 18, "#fffdf7").text(46, 43, "You're", "#5a2f3f").text(44, 52, "invited", "#c23a5a"); flower(L, 39, 45, "#e8739a"); flower(L, 88, 45, "#f29cc0"); flower(L, 39, 57, "#f29cc0"); flower(L, 88, 57, "#e8739a"); }) +
      layer((L) => { L.rect(X, Y + 1, w, h, paper).hline(X, Y + h, w, edge).vline(X, Y + 1, h, edge).vline(X + w - 1, Y + 1, h, edge); for (let y = 0; y < h; y++) { const a = Math.round((y / (h - 1)) * 37); L.set(X + a, Y + h - y, edge).set(X + w - 1 - a, Y + h - y, edge); } }) +
      g("cl", (L) => { flap(false)(L); L.ellipse(64, Y + 14, 5, 5, "#a52a2a").ellipse(64, Y + 14, 4, 4, "#d8402e").sprite(62, Y + 12, ["#.#.#", "#####", ".###.", "..#.."], { "#": "#8f2620" }); }) +
      [[20, 30, "#ffd451"], [108, 28, "#8df0c0"], [16, 46, "#ff8ad0"], [112, 46, "#5fd3ff"], [27, 20, "#ffffff"], [102, 16, "#ffd451"]].map(([x, y, c], i) => g("cf", (L) => L.rect(x, y, 2, 2, c), `animation-delay:${((i * 3) % 5) / 10}s`)).join(""),
    css: `.cl{animation:cl 8s steps(1) infinite}@keyframes cl{0%,95%,100%{opacity:1}15%{opacity:0}}.op{animation:op 8s steps(1) infinite}@keyframes op{0%,95%,100%{opacity:0}15%{opacity:1}}` +
      `.card{animation:card 8s steps(8) infinite}@keyframes card{0%,20%{transform:none}40%,85%{transform:translateY(-21px)}95%,100%{transform:none}}.cf{opacity:0;animation:cf 8s steps(5) infinite}@keyframes cf{0%,40%{opacity:0;transform:translateY(6px)}45%{opacity:1}70%,100%{opacity:0;transform:none}}`,
    still: ".cl{opacity:0}.card{transform:translateY(-21px)}"
  });
};

const montix = () => {
  // a picture that comes out of a prompt: the same view in 10, 5, 2 and 1 pixel blocks
  const PW = 70, PH = 34, X = 29, Y = 19, r = rng(4), noise = Array.from({ length: 120 }, () => r());
  const HZ = 24, peak = (x, at, top, slope) => top - Math.abs(x - at) * slope + (noise[(x * 5 + at) % 120] > 0.5 ? 0.6 : 0);
  const view = (x, y) => {
    const sky = ["#2a1a4a", "#4a2360", "#8a3a6a", "#d9635a", "#f29a55", "#ffd07a"];
    if (y >= HZ) { if ((y - HZ) % 3 === 1 && noise[(y * 9 + (x >> 2)) % 120] > 0.55) return "#ffc98a"; return mix(view(x, 2 * HZ - y - 1), "#2a2a6a", 0.42); }
    const [a, b, c] = [peak(x, 20, 19, 0.85), peak(x, 60, 15, 0.7), peak(x, 38, 8, 0.42)], u = HZ - y;
    if (u <= a) return u > a - 5 + ((x * 3) % 5 < 2 ? 1.5 : 0) ? (x < 20 ? "#ffe6dc" : "#c9a5c4") : x < 20 ? "#5a3560" : "#38244e";
    if (u <= b) return u > b - 4 + ((x * 3) % 5 < 2 ? 1.5 : 0) ? (x < 60 ? "#ffd9cc" : "#b894bd") : x < 60 ? "#6a3f68" : "#452a58";
    if (u <= c) return "#a04a68"; if ((x - 41) ** 2 + (y - 11) ** 2 < 24) return "#fff1b8"; if ((x - 41) ** 2 + (y - 11) ** 2 < 42) return "#ffd07a";
    const f = (y / HZ) * 6, i = Math.floor(f); return y < 6 && (x * 31 + y * 17) % 67 === 0 ? "#ffffff" : sky[Math.min(5, f - i > 0.6 && (x + y) % 2 ? i + 1 : i)];
  };
  const stage = (n) => (L) => { for (let y = 0; y < PH; y += n) for (let x = 0; x < PW; x += n) L.rect(X + x, Y + y, Math.min(n, PW - x), Math.min(n, PH - y), view(Math.min(PW - 1, x + (n >> 1)), Math.min(PH - 1, y + (n >> 1)))); };
  const gold = ["#8a6418", "#d9a93a", "#ffe08a", "#b8862a"];
  return box({
    name: "Montix", words: "AI images and video", wall: "#211c22", sign: "#0f0d12", ink: "#ffd76a", lamp: "#ffd76a",
    desc: "In a black-and-gold frame a picture appears, from big blocks to a sharp mountain at dawn.",
    inside: layer((L) => { for (let k = 0; k < 4; k++) L.rect(X - 5 + k, Y - 5 + k, PW + 10 - 2 * k, PH + 10 - 2 * k, gold[k]); L.rect(X - 1, Y - 1, PW + 2, PH + 2, "#0a080c"); for (const [x, y] of [[X - 6, Y - 6], [X + PW + 1, Y - 6], [X - 6, Y + PH + 1], [X + PW + 1, Y + PH + 1]]) L.rect(x, y, 5, 5, gold[1]).rect(x + 1, y + 1, 3, 3, gold[2]).set(x + 2, y + 2, gold[0]); L.rect(X, Y, PW, PH, "#0f0d12"); }) +
      [10, 5, 2, 1].map((n, i) => g(`m${i}`, stage(n))).join("") + g("sw", (L) => L.vline(X, Y, PH, "#fff6d2")) + light("gd", 64, 36, 50, "#ffd76a", 0.16),
    css: [0, 1, 2, 3].map((i) => `.m${i}{animation:m${i} 9s steps(1) infinite}@keyframes m${i}{0%{opacity:0}${(10 + i * 10).toFixed(0)}%,100%{opacity:1}}`).join("") + `.sw{animation:sw 9s steps(18) infinite}@keyframes sw{0%{transform:none;opacity:.5}40%{transform:translateX(69px);opacity:.5}40.01%,100%{opacity:0}}`,
    still: ".sw{opacity:0}"
  });
};

const smari = () => {
  const X = 48, Y = 13;
  return box({
    name: "smari", words: "Link in, video out", wall: "#2c5f86", sign: "#1d86c4", ink: "#ffffff", lamp: "#bfe6ff",
    desc: "A link falls into a phone, a bar fills up, and a video comes out.",
    inside: g("ln", (L) => { L.rect(50, 4, 28, 11, "#ffffff").rect(49, 5, 30, 9, "#ffffff").text(52, 6, "link", "#1d5fa8").hline(52, 14, 23, "#8fb6dc"); }) +
      layer((L) => { L.rect(X, Y + 8, 32, 43, C.ink).rect(X + 1, Y + 7, 30, 45, C.ink).rect(X + 2, Y + 10, 28, 38, "#d6ecf8").rect(X + 2, Y + 10, 28, 8, "#2aabee").rect(X + 11, Y + 50, 10, 1, "#5f6779").rect(X + 5, Y + 12, 4, 4, "#ffffff").hline(X + 11, Y + 13, 14, "#bfe6ff").hline(X + 11, Y + 15, 9, "#8fd0f4"); L.rect(X + 2, Y + 9, 28, 1, "#0d4a70"); }) +
      g("b1", (L) => L.rect(X + 11, Y + 21, 17, 6, "#b9f0b0").rect(X + 13, Y + 23, 12, 1, "#4a8f4a").rect(X + 13, Y + 25, 8, 1, "#4a8f4a")) +
      g("b2", (L) => L.rect(X + 4, Y + 30, 22, 14, "#ffffff").rect(X + 6, Y + 40, 18, 2, "#d5dbe4").rect(X + 6, Y + 32, 10, 2, "#9ab4c8").rect(X + 6, Y + 36, 14, 1, "#c4d3e0")) + g("bar", (L) => L.rect(X + 6, Y + 40, 18, 2, "#2aabee")) +
      g("vd", (L) => { L.rect(84, 24, 36, 27, "#17161d"); for (let x = 85; x < 119; x += 4) L.rect(x, 25, 2, 2, "#f8f6ee").rect(x, 48, 2, 2, "#f8f6ee"); L.rect(86, 29, 32, 17, "#ff9a5a").rect(86, 38, 32, 8, "#7a4fd0").rect(86, 36, 32, 2, "#ffd07a").ellipse(108, 34, 3, 3, "#fff1b8"); L.sprite(98, 32, ["##.....", "####...", "######.", "#######", "######.", "####...", "##....."], { "#": "#ffffff" }); }) +
      g("nt", (L) => L.sprite(12, 28, ["...####", "...#..#", "...#..#", "...#..#", ".###.##", "####.##", ".##...."], { "#": "#ffffff" })) + g("ph", (L) => L.rect(22, 40, 15, 12, "#ffffff").rect(23, 41, 13, 8, "#5fb8e8").rect(23, 46, 13, 3, "#4f9a5a").rect(31, 42, 2, 2, "#ffe08a")),
    css: `.ln{animation:ln 8s steps(12) infinite}@keyframes ln{0%{transform:translateY(-16px)}15%,20%{transform:none}35%,100%{transform:translateY(24px)}}.b1,.b2{animation:b1 8s steps(1) infinite}.b2{animation-name:b2}@keyframes b1{0%,100%{opacity:0}30%{opacity:1}}@keyframes b2{0%,100%{opacity:0}37.5%{opacity:1}}` +
      `.bar{transform-origin:54px 0;animation:bar 8s steps(6) infinite}@keyframes bar{0%,40%{transform:scaleX(0)}55%,100%{transform:none}}.vd{animation:vd 8s steps(8) infinite,vo 8s steps(1) infinite}@keyframes vd{0%,57.5%{transform:translateX(-38px)}67.5%,100%{transform:none}}@keyframes vo{0%,97.5%,100%{opacity:0}58.75%{opacity:1}}` +
      `.nt,.ph{animation:nt 8s steps(1) infinite}.ph{animation-name:ph}@keyframes nt{0%,97.5%,100%{opacity:0}75%{opacity:1}}@keyframes ph{0%,97.5%,100%{opacity:0}80%{opacity:1}}`,
    still: ".ln{opacity:0}"
  });
};

const ironlab = () => {
  const route = (pts) => pts.slice(1).flatMap(([x, y], i) => { const [a, b] = pts[i], n = Math.max(Math.abs(x - a), Math.abs(y - b)); return Array.from({ length: n }, (_, k) => [Math.round(a + ((x - a) * k) / n), Math.round(b + ((y - b) * k) / n)]); });
  const pathL = route([[21, 48], [21, 57], [24, 60], [44, 60], [48, 57], [51, 54]]), pathR = pathL.map(([x, y]) => [127 - x, y]);
  const msg = (x, y, w, c, ink) => (L) => L.rect(x + 1, y, w - 2, 7, c).rect(x, y + 1, w, 5, c).rect(x + 2, y + 2, w - 6, 1, ink).rect(x + 2, y + 4, w - 9, 1, ink);
  return box({
    name: "IronLab", words: "One conversation", wall: "#5a4a40", sign: "#3a4a5c", ink: "#cfe6ff", lamp: "#ffe0a8",
    desc: "A switchboard: a wire from the site and a wire from Telegram meet in one conversation.",
    inside: layer((L) => {
      L.rect(6, 20, 30, 28, "#2b2622").rect(7, 21, 28, 22, "#e9eef5").rect(7, 21, 28, 5, "#8a93a8").set(9, 23, "#ff5a4c").set(11, 23, "#ffd451").set(13, 23, "#8df07a").rect(9, 28, 24, 6, "#4a7bd1").hline(9, 36, 20, "#a8b3c6").hline(9, 38, 14, "#a8b3c6").hline(9, 40, 17, "#a8b3c6");
      L.rect(92, 20, 30, 28, "#2b2622").rect(93, 21, 28, 26, "#2aabee").sprite(98, 26, ["...............##", "............#####", ".........#######.", "......####..###..", "..######..#####..", "########.######..", ".....##.#######..", "......#####.###..", "......###....##..", "......#.........."], { "#": "#ffffff" });
      L.rect(43, 12, 42, 44, "#241f1c").rect(44, 13, 40, 42, "#f1f4f8").rect(44, 13, 40, 6, "#3a4a5c").hline(47, 15, 18, "#cfe6ff").hline(47, 17, 11, "#8fa8c4");
      for (const [path, c, d] of [[pathL, "#ffb648", "#c9822a"], [pathR, "#5fd3ff", "#2f8fc0"]]) for (const [x, y] of path) L.set(x, y, c).set(x, y + 1, d); for (const [x, c] of [[21, "#ffb648"], [106, "#5fd3ff"]]) L.rect(x - 1, 47, 4, 4, c).set(x, 48, C.ink).set(x + 1, 48, C.ink); for (const x of [49, 76]) L.rect(x, 53, 5, 4, "#c9cfdb").rect(x + 1, 54, 3, 2, C.ink);
    }) + g("q0", msg(46, 21, 26, "#ffe0ae", "#b07a30")) + g("q1", msg(56, 29, 26, "#c8ecfb", "#3f8fb8")) + g("q2", msg(46, 37, 22, "#ffe0ae", "#b07a30")) + g("q3", msg(54, 45, 28, "#c8ecfb", "#3f8fb8")) +
      [[pathL, "a", "#fff1c9"], [pathR, "b", "#ffffff"]].map(([path, k, c]) => g(`w${k}`, (L) => L.rect(path[0][0] - 1, path[0][1] - 1, 3, 3, c))).join(""),
    css: [0, 1, 2, 3].map((i) => `.q${i}{animation:q${i} 8s steps(1) infinite}@keyframes q${i}{0%,97.5%,100%{opacity:0}${10 + i * 20}%{opacity:1}}`).join("") +
      [["a", pathL], ["b", pathR]].map(([k, path], i) => `.w${k}{animation:w${k} 3.2s steps(1) ${i ? "1.6s " : ""}infinite}@keyframes w${k}{${Array.from({ length: 12 }, (_, j) => { const [x, y] = path[Math.round((j / 11) * (path.length - 1))]; return `${j * 6.25}%{opacity:1;transform:translate(${x - path[0][0]}px,${y - path[0][1]}px)}`; }).join("")}75%,100%{opacity:0}}`).join(""),
    still: ".wa,.wb{opacity:0}"
  });
};

const anilay = () => {
  const cx = 66, cy = 47, ear = (L, x, flip) => L.sprite(x, 18, ["......##.", "....##p#.", "...#ppp#.", "..#pppp##", ".#ppppp##", "#pppppp##", "#ppppppp#", "##pppppp#", "###pppp##"], { "#": "#ff8ad0", p: "#ffd3ec" }, flip);
  const wave = (k) => (L) => { for (const s of [-1, 1]) for (let t = -6 - k * 3; t <= 6 + k * 3; t++) L.rect(cx + s * (33 + k * 7 - Math.round((t * t) / (14 + k * 10))), cy - 1 + t, 2, 1, ["#ffd3ec", "#ff8ad0", "#b86be0"][k]); };
  return box({
    name: "Anilay", words: "Anime, chat, voice", wall: "#3f2a5c", sign: "#8f3dbb", ink: "#ffe3f6", lamp: "#ff8ad0",
    desc: "A headset with cat ears on a stand; sound waves run out on both sides.",
    inside: light("hd", cx, 42, 48, "#ff8ad0", 0.3) + [0, 1, 2].map((k) => g(`v${k}`, wave(k))).join("") + layer((L) => {
      L.rect(cx - 2, 22, 4, 40, "#2a1a3d").vline(cx - 2, 22, 40, "#4a3068").rect(cx - 12, 61, 24, 3, "#2a1a3d").hline(cx - 12, 61, 24, "#4a3068");
      ear(L, cx - 23, false); ear(L, cx + 14, true);
      for (let y = -26; y <= 0; y++) for (let x = -24; x <= 24; x++) { const q = (x / 24.5) ** 2 + (y / 26) ** 2; if (q <= 1.03 && q >= 0.68) L.set(cx + x, cy + y, q > 0.9 ? "#ffb6e2" : q > 0.78 ? "#ff8ad0" : "#c45aa0"); }
      for (const s of [0, 1]) { const x = cx + (s ? 16 : -28); L.rect(x, 38, 12, 22, "#7a34a6").rect(x + 1, 37, 10, 24, "#7a34a6").rect(x + (s ? 1 : 3), 40, 8, 18, "#a24fd8").rect(x + (s ? 2 : 5), 44, 5, 10, "#5fd3ff").rect(x + (s ? 2 : 5), 44, 5, 2, "#c8f2ff"); }
      L.line(cx - 22, 60, cx - 15, 62, C.ink).rect(cx - 15, 60, 5, 3, "#5fd3ff");
    }) + g("ch", (L) => L.rect(99, 9, 22, 12, "#ffffff").rect(98, 10, 24, 10, "#ffffff").rect(101, 21, 3, 1, "#ffffff").set(101, 22, "#ffffff").sprite(102, 12, [".#....#.", "#.#..#.#", "........", "..#..#..", "...##..."], { "#": "#8f3dbb" }).sprite(114, 13, ["#.#", "###", ".#."], { "#": "#ff5a8a" })),
    css: [0, 1, 2].map((k) => `.v${k}{animation:v${k} 1.6s steps(1) infinite}@keyframes v${k}{0%,100%{opacity:0}${25 + k * 25}%{opacity:1}}`).join("") + `.ch{animation:ch 6s steps(1) infinite}@keyframes ch{0%,100%{opacity:0}30%{opacity:1}}`
  });
};

/** { "shop-ayalito": svg, … } */
export const shops = () => ({ "shop-ayalito": ayalito(), "shop-invitebloom": invitebloom(), "shop-montix": montix(), "shop-smari": smari(), "shop-ironlab": ironlab(), "shop-anilay": anilay() });
