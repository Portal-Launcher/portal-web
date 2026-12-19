// What search engines and answer engines read: robots.txt, the IndexNow key and what is sent with it.
// Nothing here goes over the network.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { key, payload } from "../tools/indexnow.mjs";

const source = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8").replace(/\r/g, "");

test("robots.txt lets everyone in, names the AI crawlers, and points at the sitemap", () => {
  const robots = source("root/robots.txt");
  assert.doesNotMatch(robots, /Disallow:\s*\S/);
  const groups = robots.split(/\n\s*\n/).filter((g) => /User-agent:/.test(g));
  for (const bot of [
    "*",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "ClaudeBot",
    "Google-Extended",
    "Bingbot",
    "Applebot-Extended",
  ]) {
    const g = groups.find((x) => x.includes(`User-agent: ${bot}\n`));
    assert.ok(g, `no group for ${bot}`);
    assert.match(g, /^Allow: \/$/m, bot);
  }
  assert.match(robots, /^Sitemap: https:\/\/portallauncher\.com\/sitemap\.xml$/m);
});

test("the IndexNow key file holds its own name and nothing else", () => {
  const k = key();
  assert.match(k, /^[0-9a-f]{32}$/);
  assert.equal(source(`root/${k}.txt`), k);
});

test("IndexNow is sent the host, the key, where the key is, and the pages", () => {
  const xml = `<urlset>
  <url><loc>https://portallauncher.com/</loc><lastmod>2026-12-19</lastmod></url>
  <url><loc>https://portallauncher.com/faq</loc><lastmod>2026-11-02</lastmod></url>
  <url><loc>https://portallauncher.com/help</loc></url>
  <url><loc>https://example.com/elsewhere</loc><lastmod>2026-12-19</lastmod></url>
</urlset>`;
  const all = payload(xml, { origin: "https://portallauncher.com", key: "0123456789abcdef0123456789abcdef" });
  assert.deepEqual(all, {
    host: "portallauncher.com",
    key: "0123456789abcdef0123456789abcdef",
    keyLocation: "https://portallauncher.com/0123456789abcdef0123456789abcdef.txt",
    urlList: ["https://portallauncher.com/", "https://portallauncher.com/faq", "https://portallauncher.com/help"],
  });
  const recent = payload(xml, { origin: "https://portallauncher.com", key: "k", since: "2026-12-01" });
  assert.deepEqual(recent.urlList, ["https://portallauncher.com/"]);
});

const dist = new URL("../dist/", import.meta.url),
  built = existsSync(new URL("index.html", dist));
const opt = { skip: built ? false : "no build in dist/" };

test("the build serves llms.txt, filled in, with the current version", opt, () => {
  const llms = readFileSync(new URL("llms.txt", dist), "utf8"),
    rel = JSON.parse(source("release.json"));
  assert.doesNotMatch(llms, /\{\{|\}\}/);
  assert.match(llms, /^# Portal Launcher\n\n> Portal Launcher is a free, open-source launcher for Minecraft: Java Edition/);
  assert.ok(llms.includes(`Current version: ${rel.version},`), "the version");
  assert.doesNotMatch(llms, /—|!/, "no em dashes or exclamation marks");
  for (const [, url] of llms.matchAll(/\]\((https:\/\/portallauncher\.com[^)]*)\)/g)) {
    const path = new URL(url).pathname;
    assert.ok(path === "/" || existsSync(new URL(path.slice(1) + ".html", dist)), `llms.txt links to ${path}, which was not built`);
  }
});
