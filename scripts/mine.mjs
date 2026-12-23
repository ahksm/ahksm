// The contribution calendar as a mine under the island. A column is a week, a block is a day, ore is work.
// The miner digs from ore to ore in the order the days came, and leaves tunnels, ladders and torches behind him.
import { rng, svg, textWidth, mix } from "./pixel.mjs";
import { Pen, C } from "./sprites.mjs";

// what a day is worth: from, the colour of the ore, its shade, the colour of the number in the tunnel
const TIERS = [[1, "#e08a4a", "#a5561f", "#ffc79b"], [2, "#ffd76a", "#c08d22", "#ffe9a8"], [5, "#7ff0e0", "#2f9688", "#c5fff6"], [10, "#d56bff", "#8233b0", "#f0ccff"]];
const tier = (n) => TIERS.findLast((t) => n >= t[0]);
const DIGITS = ["###,#.#,#.#,#.#,###", ".#.,##.,.#.,.#.,###", "###,..#,###,#..,###", "###,..#,.##,..#,###", "#.#,#.#,###,..#,..#", "###,#..,###,..#,###", "###,#..,###,#.#,###", "###,..#,..#,.#.,.#.", "###,#.#,###,#.#,###", "###,#.#,###,..#,###"].map((s) => s.split(","));
/** Numbers of 3 by 5 pixels: two of them fit into a block. */
const tiny = (L, x, y, n, c) => [...String(n)].forEach((d, i) => L.sprite(x + i * 4, y, DIGITS[d], { "#": c }));
const GEM = ["..ab....", ".abb..a.", "..b..abb", ".......b", ".ab..ab.", "abbb.bb.", ".bb...b."];
const MINER = [["..yyyy..", ".yyyyyy.", ".hhssss.", ".hssess.", "..ssss..", ".cccccs.", ".cccc...", ".pp.pp..", ".bb.bb.."], ["..yyyy..", ".yyyyyy.", ".hhssss.", ".hssess.", "..ssss..", ".cccccs.", ".cccc...", "..ppp...", "..bbb..."]];
const PICK = [[[6, 6, "w"], [7, 5, "w"], [8, 4, "w"], [9, 3, "w"], [7, 2, "m"], [8, 2, "m"], [9, 2, "m"], [10, 3, "m"], [10, 4, "m"], [10, 5, "m"]], [[7, 6, "w"], [8, 6, "w"], [9, 6, "w"], [10, 4, "m"], [10, 5, "m"], [10, 6, "m"], [10, 7, "m"], [10, 8, "m"]]];
const LAYOUT = { wide: { W: 320, H: 122, scale: 3.2, B: 10, weeks: 28, shaft: 5, gx: 30, gy: 30 }, phone: { W: 200, H: 184, scale: 2, B: 14, weeks: 12, shaft: 3, gx: 25, gy: 38 } };
const n2 = (v) => +v.toFixed(2);

export function mine({ calendar, total }, layout = "wide") {
  const { W, H, scale, B, weeks, shaft, gx, gy } = LAYOUT[layout], wide = layout === "wide", all = calendar.counts, r = rng(19);
  // the days, Sunday on top like on GitHub; the last column is this week
  const dow = new Date(`${calendar.start}T00:00:00Z`).getUTCDay(), at = (i) => [Math.floor((i + dow) / 7), (i + dow) % 7], lastWeek = at(all.length - 1)[0], first = lastWeek - weeks + 1;
  const days = all.map((n, i) => { const [w, d] = at(i); return { n, w: w - first, d }; }).filter((c) => c.w >= 0), today = days[days.length - 1], ores = days.filter((c) => c.n);
  const X = (w) => gx + w * B, Y = (d) => gy + d * B, find = (w, d) => days.find((q) => q.w === w && q.d === d);

  // the rock and the shaft
  const L = new Pen(W, H).rect(0, 0, W, H, "#3c4059");
  for (let k = 0; k < (W * H) / 170; k++) L.rect(Math.floor(r() * W), Math.floor(r() * H), 3 + Math.floor(r() * 6), 1 + (k % 2), k % 3 ? "#34374d" : "#474b69");
  L.rect(shaft, 0, 18, H, C.black).vline(shaft - 1, 0, H, C.woodD).vline(shaft + 18, 0, H, C.woodD); for (let y = 0; y < H; y++) { L.set(shaft + 3, y, C.woodL).set(shaft + 4, y, C.wood).set(shaft + 13, y, C.woodL).set(shaft + 14, y, C.wood); if (y % 5 === 2) L.hline(shaft + 5, y, 8, C.woodL).hline(shaft + 5, y + 1, 8, C.woodD); }
  // the blocks
  L.rect(gx - 1, gy - 1, weeks * B + 2, 7 * B + 2, "#1c1e2c");
  for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
    const cell = find(w, d), x = X(w), y = Y(d); if (!cell) { L.rect(x, y, B, B, "#2a2c3e"); for (let k = 0; k < B; k += 4) L.set(x + k, y + ((k * 3) % B), "#343750"); continue; } // tomorrow is not here yet
    L.rect(x, y, B, B, "#4c5170").hline(x, y, B - 1, "#5d6387").vline(x, y, B - 1, "#5d6387").hline(x, y + B - 1, B, "#383c56").vline(x + B - 1, y, B, "#383c56"); if ((w * 5 + d * 3) % 7 < 3) L.hline(x + 2 + ((w + d) % 4), y + 3 + ((w * 2 + d) % 4), 3, "#424662");
    if (cell.n) { const t = tier(cell.n), o = (B - 8) >> 1; L.sprite(x + o, y + o + 1, GEM, { a: mix(t[1], "#ffffff", 0.5), b: t[1] }).set(x + o + 3, y + o + 3, t[2]).set(x + o + 7, y + o + 4, t[2]).set(x + o + 2, y + o + 7, t[2]); }
  }

  // the way: out of the shaft along the row of the first ore, then from ore to ore
  const path = [[-1, ores[0]?.d ?? 3]], stops = new Map(), step = (w, d) => { const [a, b] = path[path.length - 1]; if (a !== w || b !== d) path.push([w, d]); };
  for (const o of today.n ? ores : [...ores, today]) { let [w, d] = path[path.length - 1]; while (w !== o.w) step((w += Math.sign(o.w - w)), d); while (d !== o.d) step(w, (d += Math.sign(o.d - d))); if (o.n) stops.set(path.length - 1, o); }
  const px = path.map(([w, d]) => [X(w) + B / 2, Y(d) + B / 2]), end = px[px.length - 1], LEN = (path.length - 1) * B;
  // time: 0.2 s a block, a stop with the pick at every ore, all on tenths of a second
  const runs = []; let t = 0.6, from = 0; const when = [0];
  for (let i = 1; i < path.length; i++) { when[i] = (when[i - 1] === undefined ? 0 : when[i - 1]); const go = (a, b) => { const steps = b - a; runs.push({ a, b, t0: t, t1: (t += steps * 0.2) }); for (let k = 1; k <= steps; k++) when[a + k] = t - (steps - k) * 0.2; };
    const turn = i < path.length - 1 && (px[i + 1][0] - px[i][0] !== px[i][0] - px[i - 1][0] || px[i + 1][1] - px[i][1] !== px[i][1] - px[i - 1][1]);
    if (stops.has(i)) { if (i - 1 > from) go(from, i - 1); t += stops.get(i).n >= 10 ? 1 : 0.6; go(i - 1, i); from = i; } else if (turn || i === path.length - 1) { go(from, i); from = i; } }
  const T = Math.ceil(t + 6), pc = (q) => `${n2((q / T) * 100)}%`;
  const track = (value) => runs.map(({ a, b, t0, t1 }) => `${pc(t0)}{${value(a)};animation-timing-function:steps(${(b - a) * 2})}${pc(t1)}{${value(b)}}`).join("");

  // what he leaves: a dark tunnel, ladders where he climbed, a torch now and then, the number of the day
  const cave = new Pen(W, H), seen = new Map(); let torches = "";
  path.forEach(([w, d], i) => { const v = seen.get(`${w},${d}`) ?? {}; for (const q of [path[i - 1], path[i + 1]]) if (q) { if (q[0] !== w) v.h = true; else v[q[1] > d ? "down" : "up"] = true; } seen.set(`${w},${d}`, v); });
  for (const [key, v] of seen) {
    const [w, d] = key.split(",").map(Number), x = X(w), y = Y(d), has = (a, b) => seen.has(`${a},${b}`), o = find(w, d); if (w < 0) { cave.rect(shaft + 18, y, gx - shaft - 18, B, "#12111a").hline(shaft + 18, y + B - 1, gx - shaft - 18, "#6d4a2e"); continue; }
    cave.rect(x, y, B, B, "#12111a"); if ((w * 3 + d * 5) % 4 === 0) cave.rect(x + 2, y + 3, 3, 1, "#1d1b28"); if (!has(w, d + 1)) cave.hline(x, y + B - 1, B, "#6d4a2e"); if (!has(w, d - 1)) cave.hline(x, y, B, "#08080d");
    if (v.down || v.up) for (let j = 0; j < B; j++) { cave.set(x + 1, y + j, C.wood).set(x + B - 2, y + j, C.wood); if (j % 3 === 1) cave.hline(x + 2, y + j, B - 4, "#8f5c36"); }
    if (o?.n) { const q = tier(o.n), s = String(o.n), tw = wide ? s.length * 4 - 1 : textWidth(s), nx = x + Math.ceil((B - tw) / 2); cave.rect(x + 1, y + 1, B - 2, B - 2, mix(q[2], "#12111a", 0.45)); if (wide && o.n > 99) cave.sprite(x + 2, y + 2, ["..#..", ".###.", "#####", ".###.", "..#.."], { "#": q[3] }); /* three digits do not fit: a gem */ else if (wide) tiny(cave, nx, y + 3, o.n, q[3]); else cave.text(nx, y + 4, s, q[3]); }
    else if (v.h && !v.up && !v.down && w % 4 === 1) { cave.vline(x + B / 2, y + 4, 3, C.woodL).set(x + B / 2, y + 3, "#ffe27a"); torches += `<circle cx="${x + B / 2 + 0.5}" cy="${y + 3.5}" r="${B}" fill="url(#torch)"/>`; }
  }
  // the words: the total on top, the price of the ore below, and the whole year on a sheet of paper
  const m = 2, mw = (lastWeek + 1) * m + 8, mh = 7 * m + 6, mx = wide ? gx + weeks * B - mw : gx, long = `${total} contributions in a year`, title = gx + textWidth(long) + 3 > mx ? `${total} contribs in a year` : long; // the sheet hangs next to it
  if (wide) L.text(gx, 6, title, "#ffffff").text(gx, 17, "One block is one day.", "#aeb6dc"); else L.text(gx, 6, `${total} contributions`, "#ffffff").text(gx, 16, "in a year.", "#ffffff").text(gx, 26, "One block is one day.", "#aeb6dc");
  const ly = gy + 7 * B + 6; let lx = gx; TIERS.forEach((q, i) => { const s = i === 3 ? "10+" : TIERS[i + 1][0] - q[0] > 1 ? `${q[0]}-${TIERS[i + 1][0] - 1}` : String(q[0]); L.sprite(lx, ly, ["..#..", ".###.", "#####", "#####", ".###.", "..#.."], { "#": q[1] }).set(lx + 1, ly + 1, "#ffffff").set(lx + 3, ly + 4, q[2]).set(lx + 2, ly + 5, q[2]); L.text(lx + 8, ly - 0, s, "#d5dbf5"); lx += textWidth(s) + (wide ? 16 : 17); });
  if (wide) { const s = "dug in the order I worked"; L.text(gx + weeks * B - textWidth(s), ly, s, "#8a93bd"); }
  const my = wide ? 5 : ly + 13;
  L.rect(mx, my, mw, mh, "#8a6a3c").rect(mx + 1, my + 1, mw - 2, mh - 2, "#efe2bd"); all.forEach((n, i) => { const [w, d] = at(i); if (n) L.rect(mx + 4 + w * m, my + 3 + d * m, m, m, mix(tier(n)[2], "#2a1a10", 0.15)); else if (d === 3 && w % 2) L.set(mx + 4 + w * m, my + 3 + d * m, "#d9c795"); });
  const fx = mx + 3 + first * m, fw = weeks * m + 2; L.hline(fx, my + 1, fw, "#c8392e").hline(fx, my + mh - 2, fw, "#c8392e").vline(fx, my + 1, mh - 2, "#c8392e").vline(fx + fw - 1, my + 1, mh - 2, "#c8392e");
  if (!wide) L.text(mx + mw + 6, my + 6, "the year", "#aeb6dc");

  // where he turns straight back the stroke would end in the middle of a block: these blocks open by themselves
  const back = px.map((_, i) => i).filter((i) => i > 0 && i < px.length - 1 && px[i - 1][0] === px[i + 1][0] && px[i - 1][1] === px[i + 1][1]);
  const man = (f) => { const M = new Pen(12, 10); M.sprite(0, 1, MINER[f], { y: "#ffd451", h: "#2a211f", s: C.skin, e: C.ink, c: "#3f6fb5", p: "#2f3346", b: C.ink }); PICK[f].forEach(([x, y, k]) => M.set(x, y, k === "w" ? "#a46a3e" : "#dfe5f0")); M.set(6, 2, "#ffffff"); return M.paths(); };
  const rich = [...stops].filter(([, o]) => o.n >= 10), k = wide ? 1 : 1.25;
  const plus = rich.map(([i, o], j) => { const P = new Pen(W, H), s = `+${o.n}`, w = textWidth(s), x = Math.max(gx, Math.min(W - w - 3, Math.round(px[i][0] - w / 2))), y = Y(o.d) - 11; P.textShadow(x, y, s, tier(o.n)[3], "#12111a", 1, true); return `<g class="p p${j}">${P.paths()}</g>`; }).join("");
  const body = `<defs><radialGradient id="torch"><stop offset="0" stop-color="#ffb84a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="dig" d="M${px.map((q) => q.join(" ")).join("L")}" fill="none" stroke="#fff" stroke-width="${B}" stroke-linecap="square" stroke-dasharray="${LEN + B} ${LEN + B}"/>${back.map((i, j) => `<rect class="u u${j}" x="${px[i][0] - B / 2}" y="${px[i][1] - B / 2}" width="${B}" height="${B}" fill="#fff"/>`).join("")}</mask></defs>` +
    `${L.image()}<g mask="url(#m)">${cave.image()}${torches}</g><path class="now" fill="none" stroke="#fff" d="M${X(today.w) + 0.5} ${Y(today.d) + 0.5}h${B - 1}v${B - 1}h-${B - 1}z"/>` +
    `<g class="go" style="transform:translate(${end[0]}px,${end[1]}px)"><circle r="${B * 1.9}" fill="url(#torch)"/><g transform="translate(${-4 * k} ${B / 2 - 10 * k}) scale(${k})"><g class="f1">${man(0)}</g><g class="f2">${man(1)}</g></g></g>${plus}`;
  const css = `.go{animation:go ${T}s steps(1) infinite}@keyframes go{0%{transform:translate(${px[0].join("px,")}px)}${track((i) => `transform:translate(${px[i].join("px,")}px)`)}}` +
    `.dig{animation:dig ${T}s steps(1) infinite}@keyframes dig{0%{stroke-dashoffset:${LEN + B}}${track((i) => `stroke-dashoffset:${LEN - i * B + (i ? 0 : B)}`)}100%{stroke-dashoffset:0}}` +
    `.now{animation:now 1.2s steps(1) infinite}@keyframes now{50%{opacity:.25}}.f1,.f2{animation:f1 .4s steps(1) infinite}.f2{animation-name:f2}@keyframes f1{50%{opacity:0}}@keyframes f2{0%,100%{opacity:0}50%{opacity:1}}` +
    (back.length ? `.u{animation:0s steps(1) infinite;animation-duration:${T}s}` : "") + back.map((i, j) => `.u${j}{animation-name:u${j}}@keyframes u${j}{0%{opacity:0}${pc(when[i])},100%{opacity:1}}`).join("") +
    (rich.length ? `.p{opacity:0;animation:0s steps(1) infinite;animation-duration:${T}s}` : "") + rich.map(([i], j) => `.p${j}{animation-name:p${j}}@keyframes p${j}{0%{opacity:0}${pc(when[i])}{opacity:1;transform:none}${pc(when[i] + 0.4)}{opacity:1;transform:translateY(-2px)}${pc(when[i] + 0.8)}{opacity:1;transform:translateY(-4px)}${pc(when[i] + 1.4)},100%{opacity:0}}`).join("");
  return svg({ w: W, h: H, scale, body, css, still: ".f2,.p{opacity:0}", title: "The mine", desc: `The contribution calendar as a mine: ${total} contributions in a year. Every block is a day, ore is work, and a miner digs it out in the order the days came.` });
}
