// What the admin page may say about crashes: only what the numbers carry, and "not known" where they don't.
import test from "node:test";
import assert from "node:assert/strict";
import "../tools/_spoken.mjs";

// the charts it also draws with watch their size, which only a browser knows
globalThis.ResizeObserver ??= class {
  observe() {}
};
const { losing, newcomers, release, standing } = await import("../src/js/_admin-hardware.js");
const { aside, crowdIs, movedShare, share } = await import("../src/js/_admin-kit.js");
const { figures } = await import("../src/js/_admin-figures.js");
const { helping } = await import("../src/js/_admin-person.js");
const { badges } = await import("../src/js/_admin-badges.js");

const row = (key, people, starts, rate, seconds = 20) => ({
  key,
  people,
  starts,
  rate,
  seconds,
  hit: Math.min(people, Math.round((starts * (rate ?? 0)) / 100)),
});
const by = (kind, ...rows) => ({ hardware: { [kind]: { rows, few: 0 } } });
const way = (now, was) => release(by("launcher", row("2.3.0", ...now), row("2.2.0", ...was)), "2.3.0").way;

test("a question nobody answered is not a yes, whatever they said to the statistics", () => {
  assert.equal(helping({ help: null, stats: true }), "open");
  assert.equal(helping({ help: true, stats: false }), "yes");
  assert.equal(helping({ help: false, stats: true }), "no");
  // a service from before there was a question
  assert.equal(helping({ stats: true }), "yes");
  assert.equal(helping({ stats: false }), "no");
});

test("fifty games of three people are no percentage", () => {
  crowdIs(3);
  assert.equal(share(30, 60), "30\u00a0of\u00a060");
  crowdIs(25);
  assert.equal(share(30, 60), "50%");
  assert.equal(share(3, 16), "3\u00a0of\u00a016");
  // a service that does not say how many people there are is taken at its word
  crowdIs(undefined);
  assert.equal(share(30, 60), "50%");
});
test("failures, install sources and searches without results are kept out of the features", () => {
  assert.deepEqual(["fail.install.network", "from.search", "search.none.discover", "search.discover", "friends.join"].filter(aside), [
    "fail.install.network",
    "from.search",
    "search.none.discover",
  ]);
});
test("a release is worse or better only when chance would not make it so", () => {
  assert.equal(way([600, 8000, 6], [900, 12000, 3]), 1);
  assert.equal(way([600, 8000, 3], [900, 12000, 6]), -1);
  assert.equal(way([600, 8000, 3.1], [900, 12000, 3]), 0);
});

test("a release with few starts is never called the same as before", () => {
  assert.equal(way([6, 60, 10], [60, 900, 4.2]), "?");
  assert.equal(way([8, 80, 12], [60, 900, 4.2]), "?");
  assert.equal(way([6, 60, 4.2], [60, 900, 4.2]), "?");
  assert.equal(way([28, 392, 3.1], [53, 742, 4.2]), "?");
});

test("nothing counted twice over is not the same as nothing wrong", () => {
  assert.equal(way([5, 50, 0], [5, 50, 0]), "?");
  assert.equal(movedShare(0, 50, 0, 50), "?");
  assert.equal(movedShare(1, 55, 1, 58), "?");
  assert.equal(movedShare(2, 63, 2, 61), "?");
  assert.equal(movedShare(300, 9000, 305, 9100), 0);
  assert.equal(movedShare(536, 14114, 300, 14000), 1);
});

test("one person's broken pack does not make a release worse", () => {
  const s = by("launcher", { ...row("2.3.0", 5, 60, 20), hit: 1 }, row("2.2.0", 60, 900, 4.2));
  assert.equal(release(s, "2.3.0").way, "?");
  // three were hit, and one of them in everything
  const t = by("launcher", { ...row("2.3.0", 10, 140, 12), hit: 3 }, row("2.2.0", 60, 900, 4.2));
  assert.equal(release(t, "2.3.0").way, "?");
  // one person pressed Play twenty times, and each of them failed
  const u = by("launcher", { ...row("2.3.0", 10, 60, 33.3), hit: 1 }, row("2.2.0", 200, 2800, 2.5));
  assert.equal(release(u, "2.3.0").way, "?");
});

test("a Java that only stands out by one version of Minecraft is not listed twice", () => {
  const games = [row("1.21.1 fabric", 400, 5600, 2.5), row("1.20.1 fabric", 300, 4200, 2.8), row("1.12.2 forge", 61, 854, 9)];
  const s = (pair) => ({
    hardware: {
      game: { rows: games },
      java: { rows: [row("21", 700, 9800, 2.6), row("8", 84, 1176, 7.5)] },
      javaGame: { rows: pair },
    },
  });
  const one = standing(s([row("8 1.12.2 forge", 61, 854, 9)]));
  assert.deepEqual(
    one.map((f) => f.name),
    ["1.12.2 Forge"],
  );
  assert.match(one[0].notes[0], /^Java 8 stands out for the same reason/);
  assert.equal(standing(s([row("8 1.12.2 forge", 20, 200, 9)])).length, 2);
  assert.equal(standing(s([])).length, 2);
  // a Java that is as bad with another version is the cause itself
  const all = s([row("8 1.12.2 forge", 61, 800, 9)]);
  all.hardware.java.rows[1] = row("8", 100, 1300, 9.3);
  assert.deepEqual(
    standing(all)
      .map((f) => f.name)
      .sort(),
    ["1.12.2 Forge", "Java 8"],
  );
  // the same people on two versions, whose starts stop counting at twenty each
  const both = s([row("8 1.12.2 forge", 60, 1200, 9), row("8 1.7.10 forge", 60, 1200, 8.8)]);
  both.hardware.java.rows[1] = row("8", 60, 1200, 9);
  assert.ok(standing(both).some((f) => f.name === "Java 8"));
});

test("a release is compared with the one before it, and with nothing when there is none", () => {
  const s = by("launcher", row("2.2.0", 50, 700, 3), row("2.10.0", 50, 700, 3), row("2.9.1", 50, 700, 3));
  assert.equal(release(s, "2.10.0").was.key, "2.9.1");
  assert.equal(release(by("launcher", row("2.3.0", 5, 60, 3)), "2.3.0").was, undefined);
  assert.equal(release(by("launcher", row("2.3.0", 5, 40, null)), "2.3.0"), null);
  assert.equal(release({}, "2.3.0"), null);
});

test("a card stands out by many people's crashes, not by a few people's", () => {
  const usual = [row("A", 140, 2000, 2.8, 14), row("B", 120, 1700, 2.5, 12)];
  assert.deepEqual(
    standing(by("gpu", ...usual, row("C", 58, 800, 9.6, 14))).map((f) => f.row.key),
    ["C"],
  );
  assert.deepEqual(standing(by("gpu", ...usual, row("C", 5, 60, 10, 14))), []);
  assert.deepEqual(standing(by("gpu", ...usual, row("C", 30, 420, 3.2, 14))), []);
  assert.deepEqual(standing({}), []);
});

test("how far new people get is not told while launchers don't say it", () => {
  assert.equal(newcomers({}), null);
  assert.equal(newcomers({ start: { signedIn: 0, instance: 0, play: 0, up: 0, stopped: {} } }), null);
});

test("a version that loses its numbers is named while it is still on", () => {
  const s = by("server", row("1.21.1 fabric", 200, 1800, 98.7), row("1.12.2 forge", 24, 216, 61.4), row("1.7.10 forge", 6, 20, null));
  assert.deepEqual(
    losing(s).map((r) => r.key),
    ["1.12.2 forge"],
  );
  assert.deepEqual(losing(s, ["forge 1.12.2"]), []);
  assert.deepEqual(losing(by("server", row("1.20.1 forge", 5, 52, 88.5))), []);
  assert.deepEqual(losing(by("server", row("1.20.1 forge", 5, 60, 66.7))), []);
  assert.deepEqual(losing(by("server", row("1.20.1 forge", 10, 60, 66.7))), []);
});

test("the team is counted only where somebody asks for it, whatever Statistics was last set to", async () => {
  const asked = [],
    f = figures((path) => {
      asked.push(path);
      return Promise.resolve({ days: [], now: {}, top: {}, sum: {} });
    });
  f.everyone(true);
  await f.span(7);
  await f.daily(62);
  assert.ok(asked.length && !asked.some((path) => path.includes("team")));
  asked.length = 0;
  await f.span(7, f.everyone());
  assert.ok(asked.length && asked.every((path) => path.includes("team=1")));
});

test("beside a name stand the badges somebody chose, not all they have", () => {
  const { shown, standing } = badges({ call: async () => null, changed() {}, known: new Map() }),
    ids = (list) => list.map((b) => b.id),
    book = {
      badges: [
        { id: "early", how: "rule" },
        { id: "christmas", how: "day" },
        { id: "bugs", how: "hand" },
      ],
      given: ["christmas", "bugs"].map((badge) => ({ id: "a", badge, at: 5, taken: 0 })),
      rules: [{ badge: "early", before: 10 }],
    },
    u = { id: "a", created: 1 };
  // in the order they chose
  assert.deepEqual(ids(shown(book, { ...u, badges: [{ id: "bugs" }, { id: "early" }] })), ["bugs", "early"]);
  // somebody who took every one off shows none, and still has them
  assert.deepEqual(shown(book, { ...u, badges: [] }), []);
  assert.ok(book.badges.every((b) => standing(book, b.id, u).has));
  // the lists don't wait for who has which
  assert.deepEqual(ids(shown(null, { ...u, badges: [{ id: "early" }] })), ["early"]);
  // a service that doesn't say what they chose
  assert.deepEqual(ids(shown(book, u)), ["early", "christmas", "bugs"]);
  assert.deepEqual(shown(null, u), []);
});
