// The live texts of README.md: what stands between the <!-- live:name --> marks.
// Phones shrink the pictures and screen readers skip them, so every live number is also here as real text.
import { REPOS } from "./data.mjs";

/** Escapes text from outside (commit messages, track titles) so it cannot become markdown, HTML or a mention. */
const md = (s) => String(s).replace(/[\\`*_{}[\]()<>#+!|~&]/g, (c) => `\\${c}`).replace(/@/g, "@\u200b").replace(/\s+/g, " ").trim();
const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cut = (s, n) => { const a = [...String(s)]; return a.length > n ? `${a.slice(0, n - 1).join("").trimEnd()}…` : a.join(""); };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
// a line that starts with an HTML comment is raw HTML for GitHub, so the blocks stand between blank lines
const block = (text) => `\n\n${text}\n\n`;

/**
 * A picture for every visitor: the dark theme, a phone, less motion (the same file with #still, see pixel.mjs).
 * The first source that matches wins, so the narrowest conditions come first.
 * "(prefers-color-scheme:dark)" next to another condition has no space on purpose. For people with a fixed theme GitHub's script
 * makes every source with "prefers-color-scheme: dark" match always or never, and the other half of the condition is lost.
 */
export function picture(name, { dir = "cards", themed = false, phone = false, still = true, width = "100%", alt = "", align = "" }) {
  const file = (small, theme) => `./${dir}/${name}${small ? "-phone" : ""}${themed ? `-${theme}` : ""}.svg`, sources = [];
  for (const calm of still ? [true, false] : [false]) for (const small of phone ? [true, false] : [false]) for (const theme of themed ? ["night", "day"] : [""]) {
    const media = [calm && "(prefers-reduced-motion: reduce)", small && "(max-width: 600px)", theme === "night" && (calm || small ? "(prefers-color-scheme:dark)" : "(prefers-color-scheme: dark)")].filter(Boolean).join(" and ");
    if (media) sources.push(`<source media="${media}" srcset="${file(small, theme)}${calm ? "#still" : ""}">`);
  }
  const img = `<img src="${file(false, "day")}" width="${width}"${align ? ` align="${align}"` : ""} alt="${attr(alt)}">`;
  return sources.length ? `<picture>${sources.join("")}${img}</picture>` : img;
}

const fold = (name, summary, body) => `<details name="${name}"><summary>${summary}</summary><blockquote>\n\n${body}\n\n</blockquote></details>`;
/** The berry game: nested <details> of one name close each other, so it is a real choice. No script, the page itself keeps the state. */
function game({ seed, berry }) {
  const night = (k) => `**Night. There's a fire on the bank, and people around it.**\n\n` +
    fold(`night-${k}`, "Sit down with them", `They move over. In the morning a child follows you to the ${berry.good} bush and picks the same berries as you.\n\nYou lived a day and somebody learned from it. The real one goes on from here: [ahksm/genesis](https://github.com/ahksm/genesis).`) + "\n" +
    fold(`night-${k}`, "Sleep on your own", "It gets cold before dawn, but you wake up. Nobody saw what you know, so nobody else knows it.");
  const evening = (k) => `**Evening. You're thirsty.**\n\n` +
    fold(`water-${k}`, "Drink from the puddle, it's right here", "In two days you have a fever, in four you're dead.\n\n**Why?** Dirty water ← thirst ← the river looked too far.") + "\n" +
    fold(`water-${k}`, "Walk to the river", `It's far, but you drink as much as you want.\n\n${night(k)}`);
  const end = { poison: (c) => `You died on day one.\n\n**Why?** The ${c} berries ← hunger ← nobody had told you.\n\nThe others saw it. They won't touch the ${c} ones.`, sour: (c) => `Bitter, and your stomach hurts till evening. You're alive, and you'll remember this bush.\n\n${evening(c)}`, good: (c) => `Sweet. You'll remember this bush.\n\n${evening(c)}` };
  return `\n**You're hungry, and there are three bushes.**<br><sub>Seed ${seed}. The berries change every night, and everybody gets the same ones.</sub>\n\n` +
    ["red", "blue", "white"].map((c) => fold("berries", `Eat the ${c} berries`, end[berry[c]](c))).join("\n") + "\n" +
    fold("berries", "Don't eat, watch the others first", `Look at the picture above: somebody ate the ${berry.poison} ones. Now you know, and it cost you nothing.\n\n${evening("watch")}`) + "\n";
}

export function liveBlocks(d) {
  const label = { parkour: "parkour", dropper: "dropper", tntrun: "TNT Run", range: "snowball range" }, holiday = d.next.name;
  const records = d.games.filter((g) => g.result), free = d.games.filter((g) => !g.result).map((g) => label[g.key]);
  const push = d.repos[0], soon = d.next.days ? `${plural(d.next.days, "day")} to ${holiday}` : `today is ${holiday}`;
  const out = {
    tonight: picture("tonight", { themed: true, phone: true, alt: `Tonight on the island: ${push ? `last push ${push.name}, ${push.date}; ` : ""}${plural(d.week, "contribution")} in the last 7 days; ${d.track ? `on the jukebox ${d.track.title}, ${d.track.artist}; ` : ""}${soon}.` }),
    mine: picture("mine", { phone: true, alt: `The last months of contributions as a mine: a block is a day, ore is work. ${plural(d.total, "contribution")} in a year.` }),
    game: game(d),
    genesis: block(d.commit ? (d.commit.message ? `Last commit, ${d.commit.date}: [${md(cut(d.commit.message, 90))}](${d.commit.url})` : `[Last commit, ${d.commit.date}](${d.commit.url})`) : "[The commits](https://github.com/ahksm/genesis/commits)"),
    records: block(`**Records:** ${records.map((g) => `${label[g.key]} ${g.result}`).join(" · ") || "none yet"}.${free.length && records.length ? ` Nobody has a record in ${free.join(" and ")} yet.` : ""}`),
    music: block(`**Jukebox today:** ${d.track ? `${md(d.track.title)}, ${md(d.track.artist)}. ` : ""}${d.trackCount} tracks in the playlist, ${d.playTime}.`),
    builds: block(d.builds === "0" ? "The gallery of the AI builder is empty right now, so the first build in it could be yours." : `The AI builder's gallery: ${d.builds === "1" ? "1 build" : `${d.builds} builds`} so far.`),
    saves: block(d.repos.map((r) => `- [${r.name}](${r.url}): ${REPOS[r.name]} ${r.language || "Text"}, ${r.date.replace(/ /g, "\u00a0")}.`).join("\n"))
  };
  if (!d.calendar) delete out.mine; if (!d.repos.length) delete out.saves; if (!d.track) { delete out.music; delete out.records; } // nothing to say: what is written stays
  return out;
}
