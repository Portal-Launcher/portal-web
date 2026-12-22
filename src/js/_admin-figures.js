// The figures behind Today and Statistics. The service adds games, hours and crashes up once a night (04:17 UTC), so
// a span here ends on the last day that is counted, and is compared with the same number of full days before it.
import { shaped } from "./_api.js";
import { DAY, iso } from "./_admin-kit.js";

const FRESH = 10 * 60_000,
  FULL = 50;
// the last day whose games are in: until a while after the nightly run, yesterday's are not
export const counted = (now = Date.now()) => iso(now - 4.5 * 36e5 - DAY);
const back = (day, n) => iso(Date.parse(day) - n * DAY);
const between = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

// how many full days of this year are counted; the service adds up seven days at least, so fewer are no year yet
export const yearDays = () => {
  const to = counted();
  return to.slice(0, 4) === iso(Date.now()).slice(0, 4) ? between(`${to.slice(0, 4)}-01-01`, to) + 1 : 0;
};

export function figures(call) {
  const kept = new Map();
  const once = (path, ...shape) => {
    const had = kept.get(path);
    if (had && Date.now() - had.at < FRESH) return had.said;
    const said = call(path).then((r) => shaped(r, ...shape));
    kept.set(path, { at: Date.now(), said });
    said.catch(() => kept.delete(path));
    return said;
  };
  const stats = (days) => once(`/admin/stats?days=${Math.min(366, Math.max(7, days))}`, "days:list");

  /* `span` is 7, 30, 90 or "year". Gives {from, to, n, days, open, before, now, top, was, s}: `days` are full days,
     `open` the ones still being counted, `before` the full days before them or null. */
  async function span(span) {
    const today = iso(Date.now()),
      to = counted(),
      n = span === "year" ? Math.max(1, between(`${to.slice(0, 4)}-01-01`, to) + 1) : span,
      from = back(to, n - 1),
      gap = between(to, today),
      wide = n * 2 + gap;
    const [s, w] = await Promise.all([stats(n + gap), wide <= 366 ? stats(wide).catch(() => null) : null]);
    const days = s.days.filter((d) => d.day >= from && d.day <= to),
      before = w?.days.filter((d) => d.day < from && d.day >= back(from, n)) ?? null;
    return {
      ...{ from, to, n, days, s, now: s.now, top: s.top, open: s.days.filter((d) => d.day > to) },
      before: before?.length ? before : null,
      // what the same thing was counted at in the days before; null when nobody can say
      wasAll: (list) => Math.max(0, all(w, list) - all(s, list)),
      was(list, key, field = "n") {
        const both = w?.top[list]?.find((r) => r.key === key),
          now = s.top[list]?.find((r) => r.key === key);
        // the service names the first 50 of a list, so what is missing from a full one is not known to be nothing
        if (!both || !before?.length || (!now && s.top[list]?.length >= FULL)) return null;
        return Math.max(0, (both[field] ?? 0) - (now?.[field] ?? 0));
      },
    };
  }
  const all = (a, list) => (a?.top[list] ?? []).reduce((t, r) => t + r.n, 0);
  let out;
  return {
    span,
    stats,
    retention: () => once("/admin/stats/retention", "cohorts:list"),
    clicks: (days) => once(`/admin/clicks?days=${days}`, "clicks:list"),
    daily: (days) => once(`/admin/days?days=${days}`, "days:list"),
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
    .map((r) => ({ at: days.findIndex((d) => d.day === r.day), label: r.version }))
    // several on one day are the newest of them
    .filter((m, i, all) => m.at >= 0 && all.findIndex((o) => o.at === m.at) === i)
    .sort((a, b) => a.at - b.at);
