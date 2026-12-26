// The figures behind Today and Statistics. Two kinds of day meet here. Who opened Portal, who is new, countries and PCs
// go by UTC, as they happen. Games, hours, crashes and feature use go by each player's own day: launchers send them
// six hours after the last time or when Portal is next opened, and the service adds up once a night (04:17 UTC) what came
// in before midnight UTC. An evening in America is therefore in a night later, so a span ends two days back, and is
// compared with the same number of days before it. Even those days still grow, by the games of people who have not opened
// Portal since: LATE in _admin-kit.js says so wherever it matters.
import { shaped } from "./_api.js";
import { DAY, commas, iso } from "./_admin-kit.js";

const FRESH = 10 * 60_000,
  FULL = 50;
// the last day whose games are in, wherever they were played, from everybody whose launcher has sent since
export const settled = (now = Date.now()) => iso(now - 4.5 * 36e5 - 2 * DAY);
const back = (day, n) => iso(Date.parse(day) - n * DAY);
const between = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

// how many full days of this year are counted; the service adds up seven days at least, so fewer are no year yet
export const yearDays = () => {
  const to = settled();
  return to.slice(0, 4) === iso(Date.now()).slice(0, 4) ? between(`${to.slice(0, 4)}-01-01`, to) + 1 : 0;
};

export function figures(call) {
  const kept = new Map();
  const once = (path, ...shape) => {
    const had = kept.get(path);
    // a new day has a count of its own: what was read before midnight UTC knows nothing of it
    if (had && Date.now() - had.at < FRESH && iso(had.at) === iso(Date.now())) return had.said;
    const said = call(path).then((r) => shaped(r, ...shape));
    kept.set(path, { at: Date.now(), said });
    said.catch(() => kept.delete(path));
    return said;
  };
  // The people who make Portal, and its testers, are left out of the numbers. Only Statistics can have them, when this is
  // on, and asks for them itself. A service from before that counts everybody and says nothing of a team.
  let everyone = false;
  const stats = (days, all = false) => once(`/admin/stats?days=${Math.min(366, Math.max(7, days))}${all ? "&team=1" : ""}`, "days:list");

  /* `span` is 7, 30, 90 or "year". Gives {from, to, n, days, open, before, now, top, was, s}: `days` are full days,
     `open` the ones after them, whose games are still coming in, `before` the full days before them or null. The lists
     in `top` reach from the first of `days` until now, so they hold a little more than a span: `slack` is how much a
     count of theirs has to move beyond the usual for it to mean something. */
  async function span(span, team = false) {
    const today = iso(Date.now()),
      to = settled(),
      n = span === "year" ? Math.max(1, between(`${to.slice(0, 4)}-01-01`, to) + 1) : span,
      from = back(to, n - 1),
      gap = between(to, today),
      wide = n * 2 + gap;
    const [s, w] = await Promise.all([stats(n + gap, team), wide <= 366 ? stats(wide, team).catch(() => null) : null]);
    const days = s.days.filter((d) => d.day >= from && d.day <= to),
      before = w?.days.filter((d) => d.day < from && d.day >= back(from, n)) ?? null;
    return {
      ...{ from, to, n, days, s, now: s.now, top: s.top, open: s.days.filter((d) => d.day > to) },
      before: before?.length ? before : null,
      slack: 1 / n,
      // on how many days one person was here, about: in a list that counts a person once a day, so many are one
      visits: Math.max(1, sum(days, "active") / Math.max(1, (n <= 7 ? s.now.activeWeek : s.now.activeMonth) || 1)),
      // what the same thing was counted at in the days before; null when nobody can say
      wasAll: (list) => Math.max(0, all(w, list) - all(s, list)),
      was(list, key, field = "n") {
        const both = w?.top[list]?.find((r) => r.key === key),
          now = s.top[list]?.find((r) => r.key === key);
        // the service names every feature, and the first 50 of any other list, so what is missing from a full one is not known to be nothing
        if (!both || !before?.length || (!now && list !== "use" && s.top[list]?.length >= FULL)) return null;
        return Math.max(0, (both[field] ?? 0) - (now?.[field] ?? 0));
      },
    };
  }
  const all = (a, list) => (a?.top[list] ?? []).reduce((t, r) => t + r.n, 0);
  let out;
  return {
    span,
    stats,
    everyone: (on) => (on == null ? everyone : (everyone = on)),
    retention: () => once("/admin/stats/retention", "cohorts:list"),
    clicks: (days) => once(`/admin/clicks?days=${days}`, "clicks:list"),
    daily: (days, all = false) => once(`/admin/days?days=${days}${all ? "&team=1" : ""}`, "days:list"),
    forget: () => kept.clear(),
    // Portal's releases and the day each came out, newest first: this site's own list
    releases: () =>
      (out ??= fetch("/releases.json")
        .then((r) => (r.ok ? r.json() : []))
        .then((all) =>
          all
            .filter((r) => !r.draft && !r.prerelease && /^\d+\.\d+/.test(r.tag_name))
            .map((r) => ({ version: r.tag_name, at: Date.parse(r.published_at), day: r.published_at.slice(0, 10) })),
        )
        .catch(() => ((out = null), []))),
  };
}
// The games crashes are a share of: those of people who help make Portal better. The others do not say if a game
// crashed. A service from before that choice counts every game.
export const told = (r, all) => r.told ?? all ?? 0;
export const sum = (days, field) => days.reduce((t, d) => t + (d[field] ?? 0), 0);
export const crashes = (days) => ({ n: sum(days, "crashes"), of: days.reduce((t, d) => t + told(d, d.plays), 0) });
export const marks = (releases, days) =>
  releases
    .map((r) => ({
      ...{ at: days.findIndex((d) => d.day === r.day), label: r.version },
      all: commas(releases.filter((o) => o.day === r.day).map((o) => o.version)),
    }))
    // several on one day are the newest of them
    .filter((m, i, all) => m.at >= 0 && all.findIndex((o) => o.at === m.at) === i)
    .sort((a, b) => a.at - b.at);
