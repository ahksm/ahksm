// Draws the whole page: node scripts/cards.mjs [--offline]     (Node 20, no packages)
//   cards/     what changes: the map, the notice board, the mine, Genesis, the rec room, the archive
//   assets/    what does not: Sorevis, the workshop, the career, the flyer, the stack, the void
//   README.md  the texts between the <!-- live:name --> marks
// One picture that fails, or one source that is down, never stops the rest: the previous picture stays.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { load, derive } from "./data.mjs";
import { tiles } from "./island.mjs";
import * as scenes from "./scenes.mjs";
import { tonight } from "./tonight.mjs";
import { mine } from "./mine.mjs";
import { shops } from "./workshop.mjs";
import { career } from "./career.mjs";
import { flyer, tabs, theVoid } from "./mailbox.mjs";
import { liveBlocks } from "./live-text.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const d = derive(await load({ dir: `${root}data`, offline: process.argv.includes("--offline") }));
const themes = ["night", "day"], prefix = (p, files) => Object.fromEntries(Object.entries(files).map(([k, v]) => [p + k, v]));

const CARDS = [
  ...themes.map((t) => () => prefix("map-", tiles(d, t))),
  ...themes.map((t) => () => ({ [`tonight-${t}`]: tonight(d, t), [`tonight-phone-${t}`]: tonight(d, t, "phone") })),
  () => { if (!d.calendar) throw new Error("no calendar yet"); return { mine: mine(d), "mine-phone": mine(d, "phone") }; },
  () => ({ genesis: scenes.twins(d) }), () => { if (!d.track) throw new Error("no playlist yet"); return { "rec-room": scenes.recroom(d) }; }, () => { if (!d.repos.length) throw new Error("no repositories yet"); return { archive: scenes.saves(d) }; }
];
const ASSETS = [
  () => ({ "sorevis-night": scenes.market("night"), "sorevis-day": scenes.market("day"), stack: scenes.core() }), shops,
  () => ({ career: career(), "career-phone": career("phone") }), () => ({ flyer: flyer(), "flyer-phone": flyer("phone") }), tabs, () => ({ void: theVoid() })
];

/** Writes a file only when it is new or different, so git sees a change only when there is one. */
async function save(file, text) { if (await readFile(root + file, "utf8").catch(() => null) !== text) { await writeFile(root + file, text); return 1; } return 0; }

let files = 0, changed = 0, bytes = 0;
for (const [dir, list] of [["cards", CARDS], ["assets", ASSETS]]) {
  await mkdir(root + dir, { recursive: true });
  for (const draw of list) try { for (const [name, text] of Object.entries(draw())) { files++; bytes += text.length; changed += await save(`${dir}/${name}.svg`, text); } } catch (error) { console.warn(`${dir}: kept the previous picture (${error.message})`); }
}
try {
  let md = await readFile(`${root}README.md`, "utf8");
  for (const [name, text] of Object.entries(liveBlocks(d))) md = md.replace(new RegExp(`(<!-- live:${name} -->)[\\s\\S]*?(<!-- /live:${name} -->)`), (_, a, b) => a + text + b);
  changed += await save("README.md", md);
} catch (error) { console.warn(`README.md: left as it is (${error.message})`); }
console.log(`${files} pictures, ${Math.round(bytes / 1024)} KB; ${changed} files changed`);
