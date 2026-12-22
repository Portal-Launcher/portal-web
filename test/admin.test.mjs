// What the admin page may say about crashes: only what the numbers carry, and "not known" where they don't.
import test from "node:test";
import assert from "node:assert/strict";

// the charts it also draws with watch their size, which only a browser knows
globalThis.ResizeObserver ??= class {
  observe() {}
};
const { losing, newcomers, release, standing } = await import("../src/js/_admin-hardware.js");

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
  assert.equal(newcomers({ start: { signedIn: 19, instance: 0, play: 0, up: 0, stopped: {} } }), null);
});

test("a version that loses its numbers is named while it is still on", () => {
  const s = by("server", row("1.21.1 fabric", 200, 1800, 98.7), row("1.12.2 forge", 24, 216, 61.4), row("1.7.10 forge", 6, 20, null));
  assert.deepEqual(
    losing(s).map((r) => r.key),
    ["1.12.2 forge"],
  );
  assert.deepEqual(losing(s, ["forge 1.12.2"]), []);
});
