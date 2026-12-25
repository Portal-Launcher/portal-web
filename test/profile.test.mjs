// What a profile page makes of what the service says: links, names on other sites and who sees which part.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../tools/_spoken.mjs";

const { PARTS, SITES, linksOf } = await import("../src/js/_life.js");

test("a link on a profile only ever leads to the site it names", () => {
  const refs = { youtube: "UC" + "a".repeat(22), discord: "80351110224678912", bluesky: "did:plc:ab12", modrinth: "AbC123" };
  const hosts = {
    ...{ youtube: "www.youtube.com", twitch: "www.twitch.tv", tiktok: "www.tiktok.com", instagram: "www.instagram.com", x: "x.com" },
    ...{ bluesky: "bsky.app", discord: "discord.com", github: "github.com", modrinth: "modrinth.com" },
  };
  assert.deepEqual(Object.keys(SITES).sort(), Object.keys(hosts).sort());
  for (const site of Object.keys(SITES)) {
    const [{ site: name, href }] = linksOf([{ site, name: "robin1", ref: refs[site] ?? "77" }]);
    assert.ok(name, site);
    const { protocol, hostname, search, hash } = new URL(href);
    assert.deepEqual([protocol, hostname, search, hash], ["https:", hosts[site], "", ""], site);
  }
});

test("a name or number that is not one leads nowhere", () => {
  const none = (site, name, ref = "?") => assert.equal(linksOf([{ site, name, ref }])[0].href, "", `${site} ${name} ${ref}`);
  none("youtube", "Robin builds");
  none("youtube", "Robin builds", "../../x");
  none("youtube", "Robin builds", "javascript:alert(1)");
  none("discord", "robin", "1/../2");
  none("x", "robin", "7/../8");
  none("bluesky", "robin.example", "did:plc:../x");
  none("twitch", "a?b=c");
  none("github", "a/b");
  // a site this page doesn't know, or no name, is no link at all
  const bad = [
    ["evil", "a"],
    ["constructor", "abc"],
    ["planetminecraft", "robin"],
    ["twitch", ""],
    ["twitch", null],
  ];
  assert.deepEqual(linksOf(bad.map(([site, name]) => ({ site, name, ref: "77" }))), []);
  assert.deepEqual(linksOf([{ site: "x", name: "robin" }]), [], "one that was only typed");
  const titles = [{ name: "Robin builds" }, { name: "@robinbuilds" }].map((one) => ({
    ...one,
    site: "youtube",
    ref: "UC" + "a".repeat(22),
  }));
  assert.deepEqual(
    linksOf(titles).map((l) => l.title),
    [true, false],
  );
  assert.deepEqual(linksOf(null), []);
});

test("the page may reach what it shows", () => {
  const csp = readFileSync(new URL("../vercel.json", import.meta.url), "utf8").match(/"default-src[^"]+/)[0];
  assert.match(csp, /img-src [^;]*https:\/\/textures\.minecraft\.net/);
  assert.match(csp, /connect-src [^;]*https:\/\/api\.modrinth\.com/);
  assert.equal(Object.keys(PARTS).length, 13);
  for (const open of ["names", "skins", "capes"]) assert.ok(!(open in PARTS), `${open} are for everyone, with nothing to choose`);
});
