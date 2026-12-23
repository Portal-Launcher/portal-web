// How a life in Minecraft is said: hours, what somebody is known for in sizes a person can picture, first times, badges.
// The launcher says the same things in the same words (launcher/qml/Portal/people/PeopleWords.js): change them there first.
const whole = (n) => Math.round(n || 0).toLocaleString();
const one = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const short = (n) => (n >= 1e9 ? `${one(n / 1e9)} billion` : n >= 1e6 ? `${one(n / 1e6)} million` : whole(n));
/** 11460000 -> "3,183": whole hours, and a tenth while there are few. */
export function hoursOf(seconds) {
  const h = (seconds || 0) / 3600;
  return h >= 10 ? whole(Math.floor(h)) : (Math.floor(h * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 });
}
export function hoursLong(seconds) {
  const h = Math.floor((seconds || 0) / 3600);
  return h < 1 ? "Under an hour" : h === 1 ? "1 hour" : `${whole(h)} hours`;
}
// The service rounds some dates to a day or a month, and rounds them in UTC: those are read in UTC too, or somebody west of
// Greenwich would see the day before.
const zone = (ms) => (ms % 864e5 ? undefined : "UTC");
export const monthOf = (ms) => new Date(ms).toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: zone(ms) });
export const dayOf = (ms) =>
  new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: zone(ms) });
/** A day, for what is only known by the day. */
export function dayAgo(ms, now = Date.now()) {
  const start = (t) => new Date(t).setHours(0, 0, 0, 0),
    then = new Date(ms),
    day = zone(ms) ? new Date(then.getUTCFullYear(), then.getUTCMonth(), then.getUTCDate()).getTime() : start(ms),
    days = Math.round((start(now) - day) / 864e5);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : days < 14 ? `${days} days ago` : `on ${dayOf(ms)}`;
}

// Roads people know, in kilometres. A distance is said with the longest one it covers that is not on the page yet.
const roads = [
  [42.195, "A marathon", "marathons"],
  [344, "From London to Paris", "times from London to Paris", true],
  [878, "From Paris to Berlin", "times from Paris to Berlin", true],
  [1184, "From Berlin to Rome", "times from Berlin to Rome", true],
  [3940, "From New York to Los Angeles", "times from New York to Los Angeles", true],
  [9560, "From London to Tokyo", "times from London to Tokyo", true],
  [40075, "Once around the Earth", "times around the Earth"],
  [384400, "From here to the Moon", "times to the Moon", true],
];
/** `used`: the roads the page has already named, so two distances never say the same one. */
export function road(km, used = {}) {
  for (let i = roads.length - 1; i >= 0; i--) {
    const [far, once, times, there] = roads[i],
      n = km / far;
    if (n < 0.97 || used[i]) continue;
    used[i] = true;
    if (n < 1.15) return once;
    if (there && n < 1.9) return `Farther than ${once[0].toLowerCase()}${once.slice(1)}`;
    if (there && n < 2.2) return far > 1e5 ? "To the Moon and back" : `${once} and back`;
    return `${n < 10 ? (Math.round(n * 10) / 10).toLocaleString() : whole(n)} ${times}`;
  }
  return "";
}
/** Hours that add up: how many Portal timed, and how many are from before it or elsewhere. Null when that says nothing. */
export function split(life, rough = false) {
  const years = Object.values(life.years ?? {});
  if (!years.length) return null;
  const dated = Math.floor(years.reduce((sum, s) => sum + s, 0) / 3600),
    all = life.total / 3600,
    before = Math.floor(all) - dated;
  return dated >= 1 && before >= Math.max(1, all * (rough ? 0.1 : 0.01)) ? { dated, before } : null;
}

const chests = (n, words) => (n >= 3456 ? `${whole(n / 3456)} double chests${words}` : "");
// what was counted -> its words, and what that much is like. Distances come in centimetres, as the game keeps them.
const traits = {
  mined: ["blocks mined", (n) => (n >= 1e5 ? `A tunnel you could walk ${whole(n / 2000)} km through` : chests(n, ", full to the lid"))],
  placed: [
    "blocks placed",
    (n) =>
      n >= 26e5 ? "More than the Great Pyramid" : n >= 3e4 ? `A wall three high, ${whole(n / 3000)} km long` : chests(n, ", emptied"),
  ],
  crafted: ["things made by hand"],
  walked: ["on foot", "cm"],
  flown: ["on wings", "cm"],
  sailed: ["by boat", "cm"],
  ridden: ["on rails and hooves", "cm"],
  swum: ["under water", "cm"],
  killed: ["monsters beaten"],
  fished: ["fish landed", (n) => (n >= 3456 ? `${(Math.round(n / 345.6) / 10).toLocaleString()} double chests of them` : "")],
  bred: ["animals raised"],
  traded: ["deals with villagers"],
  enchanted: ["things enchanted"],
  slept: ["nights slept through"],
  jumped: ["jumps", (n) => (n * 1.25 >= 8849 ? `Everest, climbed ${whole((n * 1.25) / 8849)} times` : "")],
  raids: ["villages defended"],
  advancements: ["advancements"],
  deaths: ["times back on their feet"],
};
/** {number, unit, label, like} of one thing, or null for one this page does not know. */
export function trait(key, n, used) {
  const known = Object.hasOwn(traits, key) && traits[key];
  if (!known || !(n > 0)) return null;
  const [label, like] = known;
  if (like !== "cm") return { number: short(n), unit: "", label, like: like?.(n) ?? "" };
  const km = n / 1e5;
  return { number: km >= 10 ? whole(km) : one(km), unit: "km", label, like: km >= 42 ? road(km, used) : "" };
}

export const FIRSTS = {
  world: "First world",
  diamonds: "First diamonds",
  nether: "First Nether trip",
  end: "First sight of the End",
  dragon: "First dragon",
  elytra: "First flight",
  wither: "First Wither",
  beacon: "First beacon",
  netherite: "First netherite",
};
// Badges by the name the service gives them, in its order. One this page does not know yet still shows, by a plain mark.
// The launcher says the same (launcher/qml/Portal/people/PeopleWords.js), and /help/badges has what each is for.
const since = (when) => `Since ${when}`,
  here = (when) => `Here since ${when}`;
export const BADGES = {
  staff: {
    name: "Portal staff",
    says: "Works on Portal. Only Portal itself can give this, and it can't be hidden.",
    since: (when) => `On the team since ${when}`,
  },
  early: { name: "Early supporter", says: "Was here before almost anybody else.", since: here },
  years: { name: "Years on Portal", says: "A candle for being here this long.", since: (when) => `Reached on ${when}` },
  creator: { name: "Creator", says: "Makes mods or packs that other people play.", since: (when) => `Creator since ${when}` },
  maker: { name: "Contributor", says: "Made a part of Portal: code, art or words.", since },
  guide: { name: "Guide", says: "Helps other players when they are stuck.", since },
  bugs: { name: "Bug hunter", says: "Found a bug and helped get it fixed.", since },
  words: { name: "Translator", says: "Helped Portal speak another language.", since },
  tester: { name: "Tester", says: "Tried new versions first and said what broke.", since },
  lock: { name: "Locksmith", says: "Found a weak spot and told us privately, so it could be fixed.", since },
};
/** `n`: of the badge for years, how many. */
export const badgeOf = (id, n) => {
  if (!Object.hasOwn(BADGES, id))
    return { known: false, name: "A new badge", says: "This page doesn't know it yet. Portal itself does.", since };
  const years = id === "years" && n > 0 && { name: `${n} ${n === 1 ? "year" : "years"} on Portal`, says: "One candle for every year." };
  return { known: true, art: id, ...BADGES[id], ...years };
};
/** The parts of a profile, each with a choice of its own of who sees it. */
export const PARTS = {
  name: "Name and pronouns",
  words: "Description",
  place: "Location",
  links: "Links",
  likes: "What you like to do",
  hours: "Hours",
  stats: "First times and what you are known for",
  packs: "What you play",
  skins: "Skins you wore",
  capes: "Capes",
  names: "Names you had",
  friends: "Friends in common, and how many you have",
  guests: "Guest book",
  badges: "Badges",
  joined: "When you joined Minecraft and Portal",
};

// Where else somebody is. The service only takes a name on a site it knows, never an address, so the address is made here;
// a site this page does not know is left out. Discord has no page for a name: it is only said.
// `is` is what a name there looks like, the same as in the service.
export const SITES = {
  youtube: { name: "YouTube", is: /^[\w.-]{3,30}$/, at: (n) => `https://www.youtube.com/@${n}` },
  twitch: { name: "Twitch", is: /^\w{3,25}$/, at: (n) => `https://www.twitch.tv/${n}` },
  tiktok: { name: "TikTok", is: /^[\w.]{2,24}$/, at: (n) => `https://www.tiktok.com/@${n}` },
  instagram: { name: "Instagram", is: /^[\w.]{1,30}$/, at: (n) => `https://www.instagram.com/${n}/` },
  x: { name: "X", is: /^\w{1,15}$/, at: (n) => `https://x.com/${n}` },
  bluesky: { name: "Bluesky", is: /^[a-zA-Z0-9.-]{3,64}$/, at: (n) => `https://bsky.app/profile/${n}` },
  discord: { name: "Discord", is: /^[a-z0-9._]{2,32}$/ },
  github: { name: "GitHub", is: /^[a-zA-Z0-9-]{1,39}$/, at: (n) => `https://github.com/${n}` },
  modrinth: { name: "Modrinth", is: /^[\w.-]{1,40}$/, at: (n) => `https://modrinth.com/user/${n}` },
  curseforge: { name: "CurseForge", is: /^[\w-]{1,40}$/, at: (n) => `https://www.curseforge.com/members/${n}` },
  planetminecraft: { name: "Planet Minecraft", is: /^[\w-]{1,40}$/, at: (n) => `https://www.planetminecraft.com/member/${n}/` },
};
export const goodName = (site, name) => typeof name === "string" && Object.hasOwn(SITES, site) && SITES[site].is.test(name);
const hostOf = (address) => new URL(address).hostname.replace(/^(www|m)\./, "");
// pages every one of these sites has where a name could stand
const NOBODY = /^(about|explore|hashtag|home|i|login|p|reel|reels|search|settings|share|shorts|stories|tv|watch)$/i;
/**
 * What the typed text is: null when it is no address, {site, name} for the address of somebody's page on one of those
 * sites, and {} for any other address. Only the page itself counts: a channel by its number, a post or a mod has no name.
 */
export function linkIn(typed) {
  if (!/^(https?:\/\/)?[\w.-]+\.\w+\/./.test(typed.trim())) return null;
  let url;
  try {
    url = new URL(typed.trim().replace(/^(?!https?:)/, "https://"));
  } catch {
    return {};
  }
  const host = hostOf(url.href).replace(/^twitter\.com$/, "x.com"),
    site = Object.keys(SITES).find((k) => SITES[k].at && hostOf(SITES[k].at("a")) === host);
  if (!site) return {};
  // it has to look as the address made here does, with the name where the name stands and nothing in front or in its place
  const ours = new URL(SITES[site].at("NAME")).pathname.split("/").filter(Boolean),
    theirs = url.pathname.split("/").filter(Boolean),
    at = ours.findIndex((s) => s.includes("NAME")),
    name = (theirs[at] ?? "").replace(/^@/, ""),
    // YouTube and TikTok have names with an @ only; the tabs of a page (/videos) may follow it
    whole = ours.every((s, i) => (i === at ? !s.startsWith("@") || theirs[i]?.startsWith("@") : s === theirs[i]));
  return whole && theirs.length <= ours.length + 1 && !NOBODY.test(name) && goodName(site, name) ? { site, name } : {};
}
/** [{site, name, href}] of what a profile links to; href is "" where there is no page to open. */
export const linksOf = (links) =>
  (links ?? [])
    .filter((l) => goodName(l?.site, l?.name))
    .map((l) => ({ site: SITES[l.site].name, name: l.name, href: SITES[l.site].at?.(encodeURIComponent(l.name)) ?? "" }));
/** The launcher's painted places, which can stand behind somebody (src/scenes; launcher/qml/Portal/controls/Scenes.qml). */
export const SCENES = [
  "river-dusk",
  "meadow-noon",
  "amethyst-cave",
  "red-canyon",
  "snow-peaks",
  "autumn-morning",
  "glowing-reef",
  "village-evening",
  "ember-hall",
  "cherry-spring",
  "desert-night",
  "blue-fungus",
  "brass-works",
  "hollow-woods",
];
/** What somebody likes to do, by the ids the service has for it. */
export const LIKES = {
  building: "building",
  redstone: "redstone",
  exploring: "exploring",
  fighting: "fighting",
  farming: "farming",
  speedrunning: "speedrunning",
  modding: "making mods",
  servers: "running servers",
  roleplay: "roleplay",
  collecting: "collecting",
};
