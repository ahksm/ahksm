// Public data for the live pictures: GitHub's API and the JSON of akasymov.com.
// Two rules. A source that is down never breaks the page: the last good answer is kept in data/ and used again.
// And data/ is public too, so it only ever holds what the page shows.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { drawable, wrap } from "./pixel.mjs";

const SITE = "https://akasymov.com/api", GITHUB = "https://api.github.com", USER = "ahksm";
/** The repositories the page talks about. Nothing else is read into data/ or drawn. */
export const REPOS = {
  genesis: "the simulation in the cave.",
  portfolio: "the code of the 3D island.",
  invitation: "InviteBloom, the whole platform.",
  Renamer: "a Telegram bot that renames files and really converts them.",
  "Grinch-Bot": "a quest for one Secret Santa present. You prove every task with a photo or a video.",
  "vue-cinema": "my first landing site, 2022. It stays."
};
/** Only messages about the simulation itself are quoted; for maintenance commits the date is enough. */
const QUIET = /\b(deploy\w*|server\w*|secrets?|tokens?|passwords?|keys?|ssh|infra\w*|env|staging|prod\w*|workflows?|\.github|ya?ml|cloudflare|worker|gpu|pc|admin\w*|hosts?|ip)\b/i;
const GAMES = [["parkour", "PARKOUR"], ["dropper", "DROPPER"], ["tntrun", "TNT RUN"], ["range", "RANGE"]];

async function get(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "user-agent": "ahksm-readme", ...options.headers }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}
const auth = () => (process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {});
/** The first source that answers; when none does, the error of the last one. */
async function first(...sources) { let error; for (const source of sources) try { return await source(); } catch (e) { error = e; } throw error; }

/** The contribution calendar straight from GitHub, for the days when the site is down. */
async function calendarFromGitHub() {
  if (!process.env.GITHUB_TOKEN) throw new Error("no GITHUB_TOKEN for the calendar");
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const c = (await get(`${GITHUB}/graphql`, { method: "POST", headers: auth(), body: JSON.stringify({ query }) })).data.user.contributionsCollection.contributionCalendar;
  const days = c.weeks.flatMap((w) => w.contributionDays);
  return { total: c.totalContributions, start: days[0].date, counts: days.map((x) => x.contributionCount) };
}

const SOURCES = {
  calendar: () => first(async () => { const { total, start, counts } = (await get(`${SITE}/github`)).calendar; if (!counts?.length) throw new Error("the calendar is empty"); return { total, start, counts }; }, calendarFromGitHub),
  repos: async () => {
    const list = await first(async () => (await get(`${GITHUB}/users/${USER}/repos?type=owner&sort=pushed&per_page=100`, { headers: auth() })).filter((r) => !r.private && !r.fork).map((r) => ({ name: r.name, language: r.language, pushed: r.pushed_at })), async () => (await get(`${SITE}/github`)).repos);
    const shown = list.filter((r) => Object.hasOwn(REPOS, r.name)).map(({ name, language, pushed }) => ({ name, language: language ?? "", pushed }));
    if (!shown.length) throw new Error("no known repository in the answer"); return shown.sort((a, b) => Date.parse(b.pushed) - Date.parse(a.pushed));
  },
  commit: async () => {
    // a merged pull request keeps its title in the body of the merge commit; other merges say nothing
    const title = (m) => { const [head, ...rest] = m.split("\n").map((l) => l.trim()).filter(Boolean); return /^Merge pull request/.test(head) ? rest[0] : /^Merge /.test(head) ? null : head; };
    const list = await first(async () => (await get(`${GITHUB}/repos/${USER}/genesis/commits?per_page=20`, { headers: auth() })).map((c) => ({ message: title(c.commit.message), date: c.commit.author.date, sha: c.sha })), async () => (await get(`${SITE}/github`)).commits.filter((c) => c.repo === "genesis").map((c) => ({ message: c.message, date: c.date, sha: c.url.split("/").pop() })));
    const { message, date, sha } = list.find((c) => c.message); if (!/^[0-9a-f]{7,40}$/.test(sha)) throw new Error("not a commit");
    return { message: QUIET.test(message) ? null : message.replace(/\s*\((refs )?#\d[^)]*\)$/, ""), date, sha };
  },
  playlist: async () => {
    const p = await get(`${SITE}/playlist`), plain = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
    // only what the pixel font can write and the jukebox can fit: two lines of 15 for the title, one for the artist
    const tracks = p.tracks.map((t) => ({ title: plain(t.title), artist: plain(t.artists).split(", ")[0] })).filter(({ title, artist }) => { const lines = wrap(title, 15); return title && artist && drawable(title + artist) && lines.length <= 2 && lines.every((l) => l.length <= 15) && artist.length <= 15; });
    if (!tracks.length) throw new Error("the playlist is empty"); return { count: p.count, ms: p.ms, tracks };
  },
  scores: async () => { const s = await get(`${SITE}/scores`); return Object.fromEntries(GAMES.map(([key]) => [key, Number(s[key]?.[0]?.[1]) || null])); }, // results only: names stay on the site
  builds: async () => { // the general gallery, eight a page
    let count = 0, page = 0, more = true; while (more && page < 10) { const one = await get(`${SITE}/builds?page=${page++}&sort=top`); count += one.builds.length; more = one.more; } return { count, more };
  }
};
const EMPTY = { calendar: null, repos: [], commit: null, playlist: { count: 0, ms: 0, tracks: [] }, scores: {}, builds: { count: 0, more: false } };

/** Asks every source at once. A source that fails keeps its last answer from data/. */
export async function load({ dir, offline = false }) {
  await mkdir(dir, { recursive: true });
  const read = (name) => readFile(`${dir}/${name}.json`, "utf8").then(JSON.parse).catch(() => EMPTY[name]);
  return Object.fromEntries(await Promise.all(Object.entries(SOURCES).map(async ([name, ask]) => {
    if (offline) return [name, await read(name)];
    try { const fresh = await ask(); await writeFile(`${dir}/${name}.json`, `${JSON.stringify(fresh)}\n`); return [name, fresh]; }
    catch (error) { console.warn(`${name}: kept the last answer (${error.message})`); return [name, await read(name)]; }
  })));
}

// ---------- the calendar on the wall ----------
const DAY = 86400000, MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Tashkent is UTC+5 all year. Read the result with getUTC*. */
const tashkent = (t) => new Date(t + 5 * 3600000);
/** "16 Dec" this year, "21 Dec 2025" before it: a date stays true however old the picture is. */
export function day(iso, now) { const a = tashkent(Date.parse(iso)), y = a.getUTCFullYear(); return `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}${y === tashkent(now).getUTCFullYear() ? "" : ` ${y}`}`; }
/** The phase of the moon, 0..1 (0 new, 0.5 full), from the new moon of 6 January 2000. */
const moon = (now) => ((((now - Date.UTC(2000, 0, 6, 18, 14)) / DAY) % 29.530588853) + 29.530588853) % 29.530588853 / 29.530588853;
/** What the calendar changes on the island: a tree for New Year, a cake on 5 January, a pot of sumalak for Navruz. */
export function season(t) { const m = t.getUTCMonth() + 1, d = t.getUTCDate(); return { newYear: (m === 12 && d >= 15) || (m === 1 && d <= 14), birthday: m === 1 && d === 5, navruz: m === 3 && d >= 20 && d <= 22 }; }
/** The next holiday: New Year, then Navruz on 21 March. */
export function next(t) {
  const y = t.getUTCFullYear(), today = Date.UTC(y, t.getUTCMonth(), t.getUTCDate());
  const [name, at] = [["New Year", Date.UTC(y, 0, 1)], ["Navruz", Date.UTC(y, 2, 21)], ["New Year", Date.UTC(y + 1, 0, 1)]].find(([, d]) => d >= today);
  return { name, days: (at - today) / DAY };
}
/** Random numbers from a date: the same for everybody today, different tomorrow. */
function dice(seed) { let s = Number(seed) >>> 0; const roll = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let i = 0; i < 8; i++) roll(); return roll; }
/** Which berry is which today. */
export function berries(seed) {
  const roll = dice(seed), kinds = ["poison", "sour", "good"], HEX = { red: "#e23a3a", blue: "#4a6fe8", white: "#ffffff" };
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const berry = Object.fromEntries(Object.keys(HEX).map((c, i) => [c, kinds[i]])), is = (kind) => Object.keys(berry).find((c) => berry[c] === kind);
  return { ...berry, poison: is("poison"), poisonHex: HEX[is("poison")], good: is("good") };
}

/** Everything the pictures and the texts need, worked out once. */
export function derive({ calendar, repos, commit, playlist, scores, builds }, now = Date.now()) {
  const counts = calendar?.counts ?? [], t = tashkent(now), seed = t.toISOString().slice(0, 10).replace(/-/g, "");
  const weeks = []; for (let i = 0; i < counts.length; i += 7) weeks.push(counts.slice(i, i + 7).reduce((a, b) => a + b, 0));
  const minutes = Math.round(playlist.ms / 60000), { tracks } = playlist;
  const clock = (ticks) => { const s = ticks / 20, m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(2).padStart(5, "0")}`; }; // the island counts 20 ticks a second
  return {
    calendar, total: calendar?.total ?? 0, weeks: weeks.slice(-52), last7: counts.slice(-7), week: counts.slice(-7).reduce((a, b) => a + b, 0),
    repos: repos.map((r) => { const date = day(r.pushed, now); return { ...r, url: `https://github.com/${USER}/${r.name}`, date, short: date.replace(/^\d+ (\w+ \d{4})$/, "$1"), fresh: now - Date.parse(r.pushed) < 90 * DAY }; }),
    commit: commit && { ...commit, date: day(commit.date, now), url: `https://github.com/${USER}/genesis/commit/${commit.sha}` },
    track: tracks.length ? tracks[Math.floor(dice(Number(seed) + 7)() * tracks.length)] : null, trackCount: playlist.count, playTime: `${Math.floor(minutes / 60)} h ${minutes % 60} min`,
    games: GAMES.map(([key, name]) => { const v = scores[key]; return { key, name, result: v ? (key === "range" ? `${v} points` : clock(v)) : null, short: v ? (key === "range" ? String(v) : clock(v).slice(0, -3)) : null }; }),
    moon: moon(now), season: season(t), next: next(t), seed, berry: berries(seed), builds: builds.count + (builds.more ? "+" : "")
  };
}
