// What a profile page makes of what the service says: links, names on other sites and who sees which part.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIKES, PARTS, SITES, goodName, linkIn, linksOf } from "../src/js/_life.js";

test("a link on a profile only ever leads to the site it names", () => {
  for (const [site, { name, at }] of Object.entries(SITES)) {
    assert.ok(name, site);
    if (!at) continue;
    const { protocol, hostname, search, hash } = new URL(linksOf([{ site, name: "some-one1" }])[0]?.href || at("someone"));
    assert.deepEqual([protocol, search, hash], ["https:", "", ""], site);
    assert.equal(hostname, new URL(at("a")).hostname);
  }
  const bad = [
    ["evil", "a"],
    ["constructor", "abc"],
    ["youtube", "../../x"],
    ["youtube", "javascript:alert(1)"],
    ["x", "a?b=c"],
    ["github", "a/b"],
    ["twitch", ""],
    ["twitch", null],
  ];
  assert.deepEqual(linksOf(bad.map(([site, name]) => ({ site, name }))), []);
  assert.deepEqual(linksOf(null), []);
  assert.equal(linksOf([{ site: "discord", name: "some.one" }])[0].href, "", "Discord has no page for a name");
});

test("the address of a page becomes the site and the name in it", () => {
  const is = (typed, site, name) => assert.deepEqual(linkIn(typed), site ? { site, name } : null, typed);
  is("https://www.youtube.com/@robinbuilds", "youtube", "robinbuilds");
  is("youtube.com/@robinbuilds/videos", "youtube", "robinbuilds");
  is("https://twitter.com/robin?s=20", "x", "robin");
  is("https://m.twitch.tv/robin_live", "twitch", "robin_live");
  is("https://bsky.app/profile/robin.bsky.social", "bluesky", "robin.bsky.social");
  is("https://modrinth.com/user/robin", "modrinth", "robin");
  is("https://www.planetminecraft.com/member/robin/", "planetminecraft", "robin");
  for (const typed of ["robin", "@robin", "robin.bsky.social", "https://", "a/b"]) is(typed, null);
  // an address, but not of somebody's page: none of its words is taken for a name
  for (const typed of [
    "https://evil.example/@robin",
    "https://youtube.com.evil.example/@robin",
    "https://www.youtube.com/channel/UCabcdefghijklmnop",
    "https://www.youtube.com/watch?v=abcdefghijk",
    "https://www.instagram.com/p/Cabcdef/",
    "https://modrinth.com/mod/sodium",
    "https://x.com/i/status/1234",
    "https://www.curseforge.com/minecraft/mc-mods/jei",
  ])
    assert.deepEqual(linkIn(typed), {}, typed);
  for (const site of Object.keys(SITES)) if (SITES[site].at) assert.equal(linkIn(SITES[site].at("robin1"))?.site, site, site);
});

test("a name is held to what its site allows", () => {
  assert.ok(goodName("x", "robin_1"));
  assert.ok(!goodName("x", "a-name-too-long-for-x"));
  assert.ok(!goodName("toString", "robin"));
});

test("the page may reach what it shows", () => {
  const csp = readFileSync(new URL("../vercel.json", import.meta.url), "utf8").match(/"default-src[^"]+/)[0];
  assert.match(csp, /img-src [^;]*https:\/\/textures\.minecraft\.net/);
  assert.match(csp, /connect-src [^;]*https:\/\/api\.modrinth\.com/);
  assert.equal(Object.keys(PARTS).length, 12);
  assert.equal(Object.keys(LIKES).length, 10);
});
