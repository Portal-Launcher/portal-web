// How a life in Minecraft is said: hours, what somebody is known for in sizes a person can picture, first times, badges.
// The launcher says the same things in the same words (launcher/qml/Portal/people/PeopleWords.js): change them there first.
import { dated, plural, region, t } from "./_say.js";
import mined from "../icons/pickaxe.svg";
import placed from "../icons/blocks.svg";
import crafted from "../icons/hammer.svg";
import walked from "../icons/footprints.svg";
import flown from "../icons/feather.svg";
import sailed from "../icons/sailboat.svg";
import ridden from "../icons/train-track.svg";
import swum from "../icons/waves.svg";
import killed from "../icons/swords.svg";
import fished from "../icons/fish.svg";
import bred from "../icons/heart.svg";
import traded from "../icons/gem.svg";
import enchanted from "../icons/sparkles.svg";
import slept from "../icons/bed.svg";
import jumped from "../icons/chevrons-up.svg";
import raids from "../icons/flag.svg";
import advancements from "../icons/trophy.svg";
import deaths from "../icons/skull.svg";

const whole = (n) => Math.round(n || 0).toLocaleString(region());
const tenth = (n, more) => n.toLocaleString(region(), { maximumFractionDigits: 1, ...more });
/** 1234567 -> "1.2 million" */
export const short = (n) => (n >= 1e6 ? tenth(n, { notation: "compact", compactDisplay: "long", minimumFractionDigits: 1 }) : whole(n));
/** 11460000 -> 3183: whole hours, and a tenth while there are few. */
export const hoursIn = (seconds) => {
  const h = (seconds || 0) / 3600;
  return h >= 10 ? Math.floor(h) : Math.floor(h * 10) / 10;
};
export const hoursOf = (seconds) => tenth(hoursIn(seconds));
export function hoursLong(seconds) {
  const h = Math.floor((seconds || 0) / 3600);
  return h < 1 ? t("acc.c.underHour") : plural("acc.c.hours", h);
}
// The service rounds some dates to a day or a month, and rounds them in UTC: those are read in UTC too, or somebody west of
// Greenwich would see the day before.
const zone = (ms) => (ms % 864e5 ? undefined : "UTC");
export const monthOf = (ms) => new Date(ms).toLocaleDateString(region(), { month: "long", year: "numeric", timeZone: zone(ms) });
/** The same in as few letters as the language has for it. */
export const monthShort = (ms, year = true) =>
  new Date(ms).toLocaleDateString(region(), { month: "short", ...(year ? { year: "numeric" } : {}), timeZone: zone(ms) });
export const dayOf = (ms) =>
  dated(new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "short", year: "numeric", timeZone: zone(ms) }));
/** A day, for what is only known by the day. */
export function dayAgo(ms, now = Date.now()) {
  const start = (at) => new Date(at).setHours(0, 0, 0, 0),
    then = new Date(ms),
    day = zone(ms) ? new Date(then.getUTCFullYear(), then.getUTCMonth(), then.getUTCDate()).getTime() : start(ms),
    days = Math.round((start(now) - day) / 864e5);
  return days < 14
    ? new Intl.RelativeTimeFormat(region(), { numeric: "auto" }).format(-Math.max(0, days), "day")
    : t("acc.c.onDay", dayOf(ms));
}

// Roads people know, in kilometres. A distance is said with the longest one it covers that is not on the page yet.
// [km, once, so many times, farther than it, there and back]: only a road that leads somewhere has the last two
const roads = [
  [42.195, t("acc.c.road.marathon"), (n, s) => plural("acc.c.road.marathons", n, s)],
  [344, t("acc.c.road.paris"), (n, s) => plural("acc.c.road.parisTimes", n, s), t("acc.c.road.parisFarther"), t("acc.c.road.parisBack")],
  [
    878,
    t("acc.c.road.berlin"),
    (n, s) => plural("acc.c.road.berlinTimes", n, s),
    t("acc.c.road.berlinFarther"),
    t("acc.c.road.berlinBack"),
  ],
  [1184, t("acc.c.road.rome"), (n, s) => plural("acc.c.road.romeTimes", n, s), t("acc.c.road.romeFarther"), t("acc.c.road.romeBack")],
  [3940, t("acc.c.road.la"), (n, s) => plural("acc.c.road.laTimes", n, s), t("acc.c.road.laFarther"), t("acc.c.road.laBack")],
  [9560, t("acc.c.road.tokyo"), (n, s) => plural("acc.c.road.tokyoTimes", n, s), t("acc.c.road.tokyoFarther"), t("acc.c.road.tokyoBack")],
  [40075, t("acc.c.road.earth"), (n, s) => plural("acc.c.road.earthTimes", n, s)],
  [384400, t("acc.c.road.moon"), (n, s) => plural("acc.c.road.moonTimes", n, s), t("acc.c.road.moonFarther"), t("acc.c.road.moonBack")],
];
/** `used`: the roads the page has already named, so two distances never say the same one. */
export function road(km, used = {}) {
  for (let i = roads.length - 1; i >= 0; i--) {
    const [far, once, times, farther, back] = roads[i],
      n = km / far;
    if (n < 0.97 || used[i]) continue;
    used[i] = true;
    if (n < 1.15) return once;
    if (farther && n < 1.9) return farther;
    if (back && n < 2.2) return back;
    const said = n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
    return times(said, tenth(said));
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

const chests = (n) => (n >= 3456 ? plural("acc.c.like.chests", Math.round(n / 3456)) : "");
// what was counted -> its words, and what that much is like. Distances come in centimetres, as the game keeps them.
const traits = {
  mined: [t("acc.c.did.mined"), (n) => (n >= 1e5 ? t("acc.c.like.tunnel", whole(n / 2000)) : chests(n))],
  placed: [
    t("acc.c.did.placed"),
    (n) => (n >= 26e5 ? t("acc.c.like.pyramid") : n >= 3e4 ? t("acc.c.like.wall", whole(n / 3000)) : chests(n)),
  ],
  crafted: [t("acc.c.did.crafted")],
  walked: [t("acc.c.did.walked"), "cm"],
  flown: [t("acc.c.did.flown"), "cm"],
  sailed: [t("acc.c.did.sailed"), "cm"],
  ridden: [t("acc.c.did.ridden"), "cm"],
  swum: [t("acc.c.did.swum"), "cm"],
  killed: [t("acc.c.did.killed")],
  fished: [t("acc.c.did.fished"), (n) => (n >= 3456 ? plural("acc.c.like.fish", Math.round(n / 345.6) / 10) : "")],
  bred: [t("acc.c.did.bred")],
  traded: [t("acc.c.did.traded")],
  enchanted: [t("acc.c.did.enchanted")],
  slept: [t("acc.c.did.slept")],
  jumped: [t("acc.c.did.jumped"), (n) => (n * 1.25 >= 8849 ? plural("acc.c.like.everest", Math.round((n * 1.25) / 8849)) : "")],
  raids: [t("acc.c.did.raids")],
  advancements: [t("acc.c.did.advancements")],
  deaths: [t("acc.c.did.deaths")],
};
/** {number, label, like} of one thing, or null for one this page does not know. A distance has its unit in the number. */
export function trait(key, n, used) {
  const known = Object.hasOwn(traits, key) && traits[key];
  if (!known || !(n > 0)) return null;
  const [label, like] = known;
  if (like !== "cm") return { number: short(n), label, like: like?.(n) ?? "" };
  const km = n / 1e5,
    digits = km >= 10 ? 0 : 1;
  return {
    number: km.toLocaleString(region(), {
      style: "unit",
      unit: "kilometer",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }),
    label,
    like: km >= 42 ? road(km, used) : "",
  };
}
const ICONS = {
  mined,
  placed,
  crafted,
  walked,
  flown,
  sailed,
  ridden,
  swum,
  killed,
  fished,
  bred,
  traded,
  enchanted,
  slept,
  jumped,
  raids,
  advancements,
  deaths,
};
// the counts by what they are about, as in the launcher (Compare.js)
const GROUPS = [
  [t("acc.pro.travel"), ["flown", "walked", "sailed", "ridden", "swum", "jumped"]],
  [t("acc.pro.building"), ["mined", "placed", "crafted", "enchanted"]],
  [t("acc.pro.adventure"), ["killed", "raids", "fished", "bred", "traded", "slept", "advancements", "deaths"]],
];
/** One player's counts as a profile writes them: [{name, counts: [{icon, number, label, like}]}]. */
export function countsOf(stats) {
  const used = {};
  return GROUPS.map(([name, keys]) => ({
    name,
    counts: keys
      .map((key) => ({ icon: ICONS[key], one: trait(key, stats[key] ?? 0, used) }))
      .filter(({ one }) => one)
      .map(({ icon, one }) => ({ icon, ...one })),
  })).filter((group) => group.counts.length);
}

export const FIRSTS = {
  world: t("acc.c.first.world"),
  diamonds: t("acc.c.first.diamonds"),
  nether: t("acc.c.first.nether"),
  end: t("acc.c.first.end"),
  dragon: t("acc.c.first.dragon"),
  elytra: t("acc.c.first.elytra"),
  wither: t("acc.c.first.wither"),
  beacon: t("acc.c.first.beacon"),
  netherite: t("acc.c.first.netherite"),
};
// Badges by the name the service gives them, in its order. Years is not given at the moment, and waits here with its model. One this page does not know yet still shows, by a plain mark.
// The launcher says the same (launcher/qml/Portal/people/PeopleWords.js), and /help/badges has what each is for.
const since = (when) => t("acc.c.since", when),
  here = (when) => t("acc.c.badge.here", when);
export const BADGES = {
  staff: {
    name: t("acc.c.badge.staff"),
    says: t("acc.c.badge.staffSays"),
    since: (when) => t("acc.c.badge.staffSince", when),
  },
  early: { name: t("acc.c.badge.early"), says: t("acc.c.badge.earlySays"), since: here },
  years: {
    name: t("acc.c.badge.years"),
    says: t("acc.c.badge.yearsSays"),
    since: (when) => t("acc.c.badge.yearsSince", when),
  },
  creator: {
    name: t("acc.c.badge.creator"),
    says: t("acc.c.badge.creatorSays"),
    since: (when) => t("acc.c.badge.creatorSince", when),
  },
  christmas: { name: t("acc.c.badge.christmas"), says: t("acc.c.badge.christmasSays"), since },
  maker: { name: t("acc.c.badge.maker"), says: t("acc.c.badge.makerSays"), since },
  guide: { name: t("acc.c.badge.guide"), says: t("acc.c.badge.guideSays"), since },
  bugs: { name: t("acc.c.badge.bugs"), says: t("acc.c.badge.bugsSays"), since },
  words: { name: t("acc.c.badge.words"), says: t("acc.c.badge.wordsSays"), since },
  tester: { name: t("acc.c.badge.tester"), says: t("acc.c.badge.testerSays"), since },
  lock: {
    name: t("acc.c.badge.lock"),
    says: t("acc.c.badge.lockSays"),
    since,
  },
};
/** `n`: of the badge for years, how many. */
export const badgeOf = (id, n) => {
  if (!Object.hasOwn(BADGES, id))
    return {
      known: false,
      name: t("acc.c.badge.new"),
      says: t("acc.c.badge.newSays"),
      since,
    };
  const years = id === "years" &&
    n > 0 && {
      name: plural("acc.c.badge.yearsN", n),
      says: t("acc.c.badge.yearsNSays"),
    };
  return { known: true, art: id, ...BADGES[id], ...years };
};
/** The parts of a profile, each with a choice of its own of who sees it. Names, skins and capes have none: everybody sees them. */
export const PARTS = {
  name: t("acc.c.part.name"),
  words: t("acc.c.part.words"),
  place: t("acc.c.part.place"),
  links: t("acc.c.part.links"),
  hours: t("acc.c.part.hours"),
  stats: t("acc.c.part.stats"),
  packs: t("acc.c.part.packs"),
  friends: t("acc.c.part.friends"),
  followers: t("acc.c.part.followers"),
  following: t("acc.c.part.following"),
  guests: t("acc.c.part.guests"),
  badges: t("acc.c.part.badges"),
  joined: t("acc.c.part.joined"),
};

// Where else somebody is: accounts they signed in to there, so each is theirs. The service never sends an address. It is
// made here, from the account's number where the site has a page for it, since a name given up can be somebody else's
// tomorrow, and from the name where it has none. A site this page does not know is left out, and so is a name without a
// number: that one was typed, and nobody signed in there.
const named = (is, at) => (l) => (is.test(l.name) ? at(encodeURIComponent(l.name)) : "");
const numbered = (is, at) => (l) => (is.test(l.ref ?? "") ? at(l.ref) : "");
export const SITES = {
  youtube: { name: "YouTube", at: numbered(/^UC[\w-]{22}$/, (n) => `https://www.youtube.com/channel/${n}`) },
  twitch: { name: "Twitch", at: named(/^\w{3,25}$/, (n) => `https://www.twitch.tv/${n}`) },
  tiktok: { name: "TikTok", at: named(/^[\w.]{2,24}$/, (n) => `https://www.tiktok.com/@${n}`) },
  instagram: { name: "Instagram", at: named(/^[\w.]{1,30}$/, (n) => `https://www.instagram.com/${n}/`) },
  x: { name: "X", at: numbered(/^\d{1,25}$/, (n) => `https://x.com/i/user/${n}`) },
  bluesky: { name: "Bluesky", at: numbered(/^did:(plc|web):[\w.-]{1,100}$/, (n) => `https://bsky.app/profile/${n}`) },
  discord: { name: "Discord", at: numbered(/^\d{15,21}$/, (n) => `https://discord.com/users/${n}`) },
  github: { name: "GitHub", at: named(/^[a-zA-Z0-9-]{1,39}$/, (n) => `https://github.com/${n}`) },
  modrinth: { name: "Modrinth", at: numbered(/^\w{1,16}$/, (n) => `https://modrinth.com/user/${n}`) },
};
export const siteName = (site) => (Object.hasOwn(SITES, site) ? SITES[site].name : site);
/**
 * [{id, site, name, href, title, verified}] of what a profile links to; href is "" where there is no page to open, `title`
 * says that a YouTube channel is known by its title alone, which others can use too, and `verified` that the site itself
 * says who this is.
 */
export const linksOf = (links) =>
  (links ?? [])
    .filter((l) => typeof l?.name === "string" && l.name && l.ref && Object.hasOwn(SITES, l.site))
    .map((l) => ({
      ...{ id: l.site, site: SITES[l.site].name, name: l.name, href: SITES[l.site].at(l) },
      title: l.site === "youtube" && !l.name.startsWith("@"),
      verified: l.verified === true,
    }));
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
