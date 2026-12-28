// The pictures of the launcher: every language has its own, at the sizes src/images.json says, and a page shows the
// ones in its language. `npm run pictures` takes them all again.
// A new language shows the English ones until its own are taken: it waits in WAITING, and comes out of it once it has them.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { NAMES } from "../tools/images.mjs";

const root = fileURLToPath(new URL("..", import.meta.url)),
  img = join(root, "src/img"),
  dist = join(root, "dist"),
  sizes = JSON.parse(readFileSync(join(root, "src/images.json"), "utf8")),
  langs = JSON.parse(readFileSync(join(root, "i18n/languages.json"), "utf8")).languages.filter((l) => l.web),
  at = (l) => (l.path ? l.code + "/" : ""),
  built = existsSync(join(dist, "index.html"));

const WAITING = ["ms", "fil"],
  shows = (l) => (WAITING.includes(l.code) ? "" : at(l));

test("every language has every picture of the launcher (npm run pictures -- <code> takes them)", () => {
  for (const l of langs) {
    const missing = NAMES.filter((n) => !sizes[at(l) + n]);
    if (WAITING.includes(l.code)) {
      // all of them or none: a page never mixes two languages, and a language that has its own is not left waiting
      assert.equal(missing.length, NAMES.length, `${l.code} has pictures now: take it out of WAITING in this test`);
      continue;
    }
    assert.deepEqual(missing, [], `${l.code} has no ${missing.slice(0, 5).join(", ")}`);
  }
});

test("every size in images.json is a file, as wide as it says, and no file is left over", async () => {
  const files = new Set();
  for (const [name, im] of Object.entries(sizes)) {
    assert.ok(im.widths.length, name);
    for (const w of im.widths) {
      const f = `${name}-${w}.avif`;
      assert.ok(existsSync(join(img, f)), `${f} is missing`);
      files.add(f);
      const m = await sharp(join(img, f)).metadata();
      assert.equal(m.width, w, f);
      assert.ok(Math.abs(m.height - (im.h * w) / im.w) <= 1, `${f} has another shape than images.json says`);
    }
    files.add(name + ".webp");
  }
  for (const folder of ["", ...langs.filter((l) => l.path && existsSync(join(img, l.code))).map(at)])
    for (const f of readdirSync(join(img, folder)))
      if (!statSync(join(img, folder, f)).isDirectory() && !f.startsWith("valley-first"))
        assert.ok(files.has(folder + f), `${folder + f} is in no list`);
});

test("a page shows the pictures in its own language", { skip: built ? false : "no build in dist/" }, () => {
  const names = new Set(NAMES);
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
      f.isDirectory() ? walk(join(dir, f.name)) : f.name.endsWith(".html") ? [join(dir, f.name)] : [],
    );
  let seen = 0;
  for (const p of walk(dist)) {
    // a <template> holds another language's words (the 404 page)
    const html = readFileSync(p, "utf8").replace(/<template[^]*?<\/template>/g, ""),
      lang = html.match(/<html[^>]* lang="([^"]+)"/)?.[1],
      l = langs.find((l) => l.bcp47 === lang),
      name = p.slice(dist.length + 1);
    assert.ok(l, `${name}: ${lang}`);
    for (const [, file] of html.matchAll(/\/img\/([\w/-]+)\.(?:avif|webp)/g)) {
      const [, folder, its] = file.match(/^(\w+\/)?(.+?)(?:-\d+)?$/);
      if (!names.has(its)) continue;
      assert.equal(folder ?? "", shows(l), `${name} shows ${file}`);
      assert.ok(
        ["avif", "webp"].some((e) => existsSync(join(dist, "img", `${file}.${e}`))),
        `${name}: ${file} was not copied`,
      );
      seen++;
    }
  }
  assert.ok(seen > 500, `${seen} pictures`);
});
