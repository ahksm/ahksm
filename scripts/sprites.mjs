// What the island is made of: colours, people, cats, roofs, trees. Shared by the map and the pictures around it.
import { Layer } from "./pixel.mjs";

/** A layer whose text() can be chained like everything else. */
export class Pen extends Layer { text(...a) { super.text(...a); return this; } }

export const C = {
  ink: "#1b1720", skin: "#e0ab83", skin2: "#b97a52", skin3: "#8a5a3c", wood: "#7a4b30", woodL: "#a46a3e", woodD: "#4c2f20",
  red: "#c8392e", redD: "#8f2620", cream: "#f0dca8", creamD: "#d8b873", maroon: "#4a1f2b", maroonL: "#6b2c39", maroonD: "#321420",
  emerald: "#0e4d3a", emeraldL: "#1a6a51", emeraldD: "#093529", amber: "#ffb648", amberD: "#d98a1f", mint: "#a9ecd0", white: "#f8f6ee",
  steel: "#9aa3b5", steelD: "#5f6779", steelL: "#cfd6e2", glass: "#bfe6ff", black: "#17161d"
};
/** What stands on GitHub's own page: "night" for the dark theme, "day" for the light one. */
export const PAGE = {
  night: { title: "#fff1d0", shade: "#c2362d", sub: "#aebbe6", snow: "#f2f6ff", snowM: "#cbd8f4", snowD: "#93a4d4", line: "#6d7fb8", flake: "#dfe8ff", win: "#ffc35c", pink: ["#b58ad0", "#cfa3e2", "#9a70b8"], glass: ["#7fe0c4", "#c8fff0", "#4fae98"] },
  day: { title: "#1c2747", shade: "#e2483b", sub: "#4a5f8a", snow: "#e6f0fb", snowM: "#cfe0f2", snowD: "#9fbddd", line: "#7f9fc6", flake: "#a9c6e4", win: "#ffe3a0", pink: ["#f29cc0", "#ffbfd8", "#d8769f"], glass: ["#8fe3cd", "#e2fff7", "#58b7a0"] }
};

export function person(L, x, y, o = {}) {
  const { hair = "#2a211f", skin = C.skin, top = "#3f6fb5", topD, legs = "#2f3346", feet = C.ink, arms = "down", sit = false, hat, flip = false, apron } = o;
  const p = { h: hair, s: skin, c: top, C: topD ?? top, p: legs, b: feet, e: C.ink, H: hat ?? hair, a: apron ?? top };
  const head = ["..HHHH..", ".HHHHHH.", ".hssssh.", ".hsesse.", "..ssss..", "...ss..."];
  const body = {
    down: [".cccccc.", "ccaaaacc", "ccaaaacc", "sCaaaaCs", "s.aaaa.s"],
    up: ["s......s", "cccccccc", ".caaaac.", ".caaaac.", "..aaaa.."],
    front: [".cccccc.", "ccaaaacc", "Ccaaaccs", ".Ccccss.", "..aaaa.."],
    reach: [".cccccc.", "ccaaaaccs", "ccaaaa...", "sCaaaa..", "..aaaa.."]
  }[arms];
  const low = sit ? ["..ppppp.", "..pppppp", "......pb"] : ["..pppp..", "..pppp..", "..p..p..", "..p..p..", "..b..b.."];
  L.sprite(x, y, [...(arms === "up" ? head.slice(0, 5).concat(["s..ss..s"]) : head), ...body, ...low], p, flip);
}
export const cat = (L, x, y, c, d, flip) => L.sprite(x, y, ["c...c.....", "ccccc.....", "cgcgc....c", "ccccccccc.", ".cccccccc.", ".cdccccdc."], { c, d, g: "#d9f26a" }, flip);
export const catSleep = (L, x, y, c, d) => L.sprite(x, y, [".....dddd..", "c.c.ccccccc", "cccccccccccd", "ddccccccccdd"], { c, d });

/** A curved roof: maroon tiles, cream trim, snow. cx, y: the ridge; half: half width; h: height; lift: how far the corners turn up. */
export function roof(L, cx, y, half, h, lift, p, ridge = 4) {
  for (let dx = -half; dx <= half; dx++) {
    const t = Math.abs(dx) / half, up = lift * t ** 5, top = Math.round(y + (Math.abs(dx) <= ridge ? 0 : h * ((Math.abs(dx) - ridge) / (half - ridge)) ** 0.75) - up), bot = Math.round(y + h + 2 - up);
    for (let yy = top; yy <= bot; yy++) L.set(cx + dx, yy, (dx + 200) % 4 === 0 ? C.maroonD : (yy - top) % 3 === 2 ? C.maroon : C.maroonL);
    L.set(cx + dx, bot, C.cream).set(cx + dx, bot + 1, C.creamD);
    if ((dx * 7 + 300) % 11 < 9) L.set(cx + dx, top, p.snow).set(cx + dx, top + 1, (dx * 5 + 100) % 7 < 5 ? p.snow : p.snowM);
  }
  L.rect(cx - half - 1, Math.round(y + h - lift - 1), 2, 3, C.cream).rect(cx + half, Math.round(y + h - lift - 1), 2, 3, C.cream);
}

export function pine(L, x, base, h, p, r) {
  const g = ["#1f5a45", "#17452f", "#2d7257"];
  L.rect(x - 1, base - 4, 3, 5, C.woodD);
  const tiers = Math.max(3, Math.round(h / 8));
  for (let t = 0; t < tiers; t++) {
    const th = Math.round((h - 4) / tiers) + 4, ty = base - 4 - Math.round(((t + 1) * (h - 4)) / tiers), half = 3 + (tiers - t) * 2.6;
    for (let j = 0; j < th; j++) { const hw = Math.max(1, Math.round((half * (j + 1)) / th)); for (let i = -hw; i <= hw; i++) L.set(x + i, ty + j, i < -hw / 3 ? g[2] : i > hw / 3 ? g[1] : g[0]); if (j < 3) L.hline(x - hw, ty + j, hw * 2 + (j < 2 ? 1 : -1), j < 2 ? p.snow : p.snowM); else if (r() < 0.4) L.hline(x - hw + Math.floor(r() * hw), ty + j, 2, p.snowM); }
  }
}
