// The opening story: its page, its engine and its pictures have to agree with each other.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"),
  page = read("src/pages/index.html"),
  engine = read("src/js/_night.js"),
  words = JSON.parse(read("i18n/en_US/site.json")),
  beats = [...page.matchAll(/data-beat="(\w+)"/g)].map((m) => m[1]);

test("every part of the story has a view and a shade", () => {
  assert.ok(beats.length >= 7);
  for (const table of ["WIDE", "TALL"]) {
    const body = engine.slice(engine.indexOf(`${table} = {`), engine.indexOf("}", engine.indexOf(`${table} = {`)));
    for (const b of beats) assert.match(body, new RegExp(`\\b${b}: \\[`), `${table} ${b}`);
  }
  for (const b of beats) assert.match(engine.match(/SHADE = \{[^}]+\}/)[0], new RegExp(`\\b${b}: `), b);
});

test("every button in the story says what it does, before and after", () => {
  const said = engine.slice(engine.indexOf("SAID = {"), engine.indexOf("};", engine.indexOf("SAID = {")));
  const presses = [...page.matchAll(/data-press="(\w+)"><span class="sr">([^<]+)/g)];
  assert.equal(presses.length, 3);
  for (const [, k, name] of presses) {
    assert.ok(name.length > 5, k);
    // what is said is the page's own words (i18n), so it is there to be said
    const key = said.match(new RegExp(`\\b${k}: t\\("([\\w.]+)"\\)`))?.[1];
    assert.ok(words[key]?.length > 5, k);
  }
  assert.match(page, /role="status" data-said/);
});

test("the story can be skipped, and its paintings stay light", () => {
  assert.match(page, /class="skip" href="#tour"/);
  assert.match(page, /id="tour"/);
  const size = (f) => statSync(new URL(`../src/valley/${f}`, import.meta.url)).size,
    set = (end) => ["sunset", "dusk", "night", "dawn", "lamps"].reduce((a, n) => a + size(n + end), size("map.webp") + size("who.webp"));
  assert.ok(set(".avif") < 1.6e6, `${set(".avif")} on a computer`);
  assert.ok(set("-tall.avif") < 8e5, `${set("-tall.avif")} on a phone`);
});

test("what the launcher shows after a press is there too", () => {
  for (const n of ["n-play", "n-playing", "n-push", "n-pushed", "n-crash", "n-running"]) {
    assert.match(page, new RegExp(`\\{\\{img ${n} `), n);
    assert.ok(existsSync(new URL(`../src/img/${n}.webp`, import.meta.url)), n);
  }
});
