// The roadmap on the admin page: which cards show where, where a dropped one lands, and that nothing of what the team
// plans is in the site's own files.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import "../tools/_spoken.mjs";

globalThis.ResizeObserver ??= class {
  observe() {}
};
const { before, sorted } = await import("../src/js/_admin-roadmap.js");
const { fitted } = await import("../src/js/_admin-shots.js");

const AREAS = { play: "Playing", app: "Portal itself" };
const card = (id, col, more = {}) => ({ id, col, area: "app", title: `Card ${id}`, line: "", fresh: false, owner: false, ...more });
const ALL = { words: [], area: "", fresh: false, owner: false };
const ids = (cards, looking = {}) =>
  Object.fromEntries([...sorted(cards, { ...ALL, ...looking }, AREAS)].map(([col, list]) => [col, list.map((one) => one.id)]));

test("cards stand in their columns in the order they came, and what is out shows once something is", () => {
  const cards = [card(3, "next"), card(1, "next"), card(2, "idea")];
  assert.deepEqual(ids(cards), { built: [], doing: [], next: [3, 1], later: [], idea: [2] });
  assert.deepEqual(ids([...cards, card(4, "out")]).out, [4]);
  // a column from a newer service does not break the page
  assert.deepEqual(ids([card(5, "someday")]).idea, []);
});

test("a card is found by its title, its text and its area, and by all the filters at once", () => {
  const cards = [
    card(1, "next", { title: "Home", area: "play", fresh: true }),
    card(2, "next", { line: "The home of every card", owner: true }),
    card(3, "next", { title: "Library" }),
  ];
  assert.deepEqual(ids(cards, { words: ["home"] }).next, [1, 2]);
  assert.deepEqual(ids(cards, { words: ["home", "playing"] }).next, [1]);
  assert.deepEqual(ids(cards, { area: "app" }).next, [2, 3]);
  assert.deepEqual(ids(cards, { area: "app", owner: true }).next, [2]);
  assert.deepEqual(ids(cards, { fresh: true, owner: true }).next, []);
  // the column of what is out does not come and go with a filter
  assert.deepEqual(ids([card(1, "out")], { fresh: true }).out, []);
});

test("a dropped card goes in front of the first one whose middle is below the pointer", () => {
  const boxes = [
    { id: 7, top: 100, height: 40 },
    { id: 8, top: 150, height: 40 },
  ];
  assert.equal(before(boxes, 90), 7);
  assert.equal(before(boxes, 119), 7);
  assert.equal(before(boxes, 121), 8);
  assert.equal(before(boxes, 400), null);
  assert.equal(before([], 10), null);
});

test("a screenshot keeps its shape, and is never made larger", () => {
  assert.deepEqual(fitted(3840, 2160), [1600, 900]);
  assert.deepEqual(fitted(800, 600), [800, 600]);
  assert.deepEqual(fitted(1080, 9600), [360, 3200]);
});

test("the boards and their areas are named by the service alone", () => {
  // anybody can read these files, so a name in them would announce what is only planned
  const js = new URL("../src/js/", import.meta.url);
  for (const file of readdirSync(js).filter((name) => /^_admin-(roadmap|shots)\.js$/.test(name)))
    assert.doesNotMatch(readFileSync(new URL(file, js), "utf8"), /areas:\s*{|name:\s*"/, file);
  const words = Object.keys(JSON.parse(readFileSync(new URL("../i18n/en_US/admin.json", import.meta.url), "utf8")));
  assert.deepEqual(
    words.filter((key) => /^adm\.road\.(board|area\.(?!all$))/.test(key)),
    [],
  );
});
