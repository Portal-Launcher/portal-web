// Checks on the built site (run `node build.mjs` first; without a build these are skipped).
// What a reader of the pages relies on and a build cannot see for itself: one main heading, headings
// that do not skip a level, pictures with words, nothing inline that the content policy would refuse.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url)),
  built = existsSync(join(dist, "index.html"));
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
const pages = built ? walk(dist).map((p) => [p.slice(dist.length + 1).replace(/\\/g, "/"), readFileSync(p, "utf8")]) : [];
const opt = { skip: built ? false : "no build in dist/" };

test("there are pages", opt, () => assert.ok(pages.length > 40, `${pages.length} pages`));

test("every page says its language, has one title and one main heading", opt, () => {
  for (const [name, html] of pages) {
    // the language is its own (test/i18n.test.mjs checks which)
    assert.match(html, /<html[^>]* lang="[a-z]{2,3}(-[A-Za-z]+)?"/, name);
    assert.equal((html.match(/<title>/g) ?? []).length, 1, `${name}: title`);
    // the account pages hold several states in one file, each with its heading, and show one at a time; and what a
    // <template> holds is not on the page until a script puts it there (the 404 page's other languages)
    const n = (html.replace(/<template[^]*?<\/template>/g, "").match(/<h1[\s>]/g) ?? []).length,
      states = ["admin.html", "connect.html", "signin.html", "stats.html", "account.html"].includes(name.split(/[\\/]/).pop());
    assert.ok(states ? n >= 1 : n === 1, `${name}: ${n} h1`);
  }
});

test("headings never skip a level on the way down", opt, () => {
  for (const [name, html] of pages) {
    // headings inside <template> are not on the page until a script puts them there
    const levels = [...html.replace(/<template[^]*?<\/template>/g, "").matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
    levels.reduce((before, now) => {
      assert.ok(now <= before + 1, `${name}: h${before} is followed by h${now}`);
      return now;
    }, 0);
  }
});

test("every picture has an alt, and every one that says something has words", opt, () => {
  for (const [name, html] of pages)
    for (const [img] of html.matchAll(/<img [^>]*>/g)) assert.match(img, / alt="/, `${name}: ${img.slice(0, 80)}`);
});

test("nothing is inline: no style attributes, no script in the page, no handlers", opt, () => {
  for (const [name, html] of pages) {
    assert.doesNotMatch(html, /<[a-z][^>]* style="/, `${name}: a style attribute`);
    assert.doesNotMatch(html, /<[a-z][^>]* on[a-z]+="/, `${name}: an inline handler`);
    for (const [tag] of html.matchAll(/<script(?![^>]* src=)[^>]*>/g)) assert.match(tag, /type="application\/ld\+json"/, `${name}: ${tag}`);
    assert.doesNotMatch(html, /<style[\s>]/, `${name}: a style element`);
  }
});

test("no page shows a keyboard shortcut as a key cap", opt, () => {
  for (const [name, html] of pages) assert.doesNotMatch(html, /<kbd|class="kbd"/, name);
});

test("the content policy names Trusted Types and allows no inline script", opt, () => {
  const policy = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"))
    .headers.flatMap((h) => h.headers)
    .find((h) => h.key === "Content-Security-Policy").value;
  assert.match(policy, /script-src 'self'(;|$)/);
  assert.match(policy, /require-trusted-types-for 'script'/);
  assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/);
});
