// The address of a profile, /<number>/<name>: the number says who it is, and nothing else in it can lead anywhere else.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { LANGS, extraHeaders, pattern, route, rules } from "../tools/_i18n.mjs";
import "../tools/_spoken.mjs";
import { kept, numberIn, profileAt } from "../src/js/_number.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const config = JSON.parse(readFileSync(here("../vercel.json"), "utf8"));
const ID = "0123456789abcdef0123456789abcdef";
const go = (path, query = "") => route(config, { path, headers: {}, query: new URLSearchParams(query) });
/** what vercel.json sends an address to that is no file */
const sent = (path) => {
  for (const r of config.rewrites) {
    const { re, names } = pattern(r.source),
      m = path.match(re);
    if (m) return r.destination.replace(/:(\w+)/g, (_, n) => m[names.indexOf(n) + 1]);
  }
  return null;
};

test("a number leads to its profile, with any name behind it, and the older addresses go on to it", () => {
  for (const [path, number] of [
    ["/0", 0],
    ["/0/ZambieD", 0],
    ["/0/wrong", 0],
    ["/18", 18],
    ["/18/-", 18],
    ["/18/%F0%9F%90%88", 18],
    ["/123456789/Robin_2", 123456789],
  ]) {
    assert.equal(go(path), null, `${path} stays as it is`);
    assert.equal(sent(path), `/api/person?number=${number}`, path);
    assert.equal(numberIn(path), String(number), path);
  }
  assert.deepEqual(go("/user/0"), { to: "/0", status: 308 });
  assert.deepEqual(go("/user/18/Robin"), { to: "/18/Robin", status: 308 });
  assert.deepEqual(go(`/player/${ID}`), { to: `/account#person/${ID}`, status: 307 });
  // the "not found" page is a file, and a file goes first
  assert.deepEqual(go("/404"), { to: "/404/-", status: 307 });
  assert.equal(sent("/404/-"), "/api/person?number=404");
});

test("what is no number, and what is more than one, is not a profile", () => {
  for (const path of [
    "/",
    "/007",
    "/00",
    "/-1",
    "/1.5",
    "/1e3",
    "/1234567890",
    "/18x",
    "/x18",
    "/18/a/b",
    "/user",
    "/user/Robin",
    "/de/18",
    "/١٨",
    "//18",
  ]) {
    assert.ok(!sent(path)?.startsWith("/api/person"), path);
    assert.equal(go(path)?.to.match(/^\/\d/) ?? null, null, path);
    assert.equal(numberIn(path), "", path);
  }
});

test("no page, language, file or short link has an address that is a number, or begins with user", () => {
  const names = [
    ...readdirSync(here("../src/pages")).map((f) => f.replace(/\.html$/, "")),
    ...readdirSync(here("../src/root")),
    ...readdirSync(here("../api")),
    ...LANGS.map((L) => L.path),
    ...[...config.redirects, ...config.rewrites].map((r) => r.source.split("/")[1]).filter((n) => n && !n.startsWith(":")),
  ];
  assert.ok(names.length > 50);
  const taken = names.filter((n) => /^\d+$/.test(n) || /^user/i.test(n));
  // 404 has a redirect of its own, above
  assert.deepEqual([...new Set(taken)].sort(), ["404", "user"]);
});

test("a link that is given away has the number and the name, or the Minecraft ID where there is no number", () => {
  assert.equal(profileAt({ id: ID, name: "ZambieD", number: 0 }), "/0/ZambieD");
  assert.equal(profileAt({ id: ID, name: "Robin_2", number: 18 }), "/18/Robin_2");
  assert.equal(profileAt({ id: ID, number: 18 }), "/18");
  // a name can be anything a launcher or an older service said: it never becomes another address
  assert.equal(profileAt({ id: ID, name: "../../admin?x#y", number: 18 }), "/18/..%2F..%2Fadmin%3Fx%23y");
  for (const number of [undefined, null, "18", NaN, 1.5]) assert.equal(profileAt({ id: ID, name: "Robin", number }), `/player/${ID}`);
});

test("whoever signs in first comes back to the profile they were sent, and to nothing that is not one", () => {
  assert.equal(kept("/18/Robin", "#wardrobe"), "/18/Robin#wardrobe");
  assert.equal(kept("/0", ""), "/0");
  assert.equal(kept("/18", "#//evil.example"), "/18");
  for (const path of ["//evil.example", "/18//evil.example", "/admin", "https://evil.example/18", "/player/x", "", "/\\evil.example"])
    assert.equal(kept(path, "#a"), "", path);
});

test("a profile's address is as private as the account page: not indexed, not kept, and told to nobody it links to", () => {
  const of = (path) =>
    Object.fromEntries(extraHeaders(config, { path, headers: {}, query: new URLSearchParams() }).map((h) => [h.key, h.value]));
  for (const path of ["/18", "/18/Robin", "/0/ZambieD", "/account", "/de/account"]) {
    const h = of(path);
    assert.deepEqual([h["Cache-Control"], h["X-Robots-Tag"], h["Referrer-Policy"]], ["no-store", "noindex", "no-referrer"], path);
    assert.ok(h["Content-Security-Policy"], path);
  }
  for (const path of ["/", "/download", "/180x"]) assert.equal(of(path)["Referrer-Policy"], "strict-origin-when-cross-origin", path);
  // the script that counts visits sends the address, and is left off pages that say index: no (build.mjs)
  for (const page of ["account", "404"]) assert.match(readFileSync(here(`../src/pages/${page}.html`), "utf8"), /^index: no$/m, page);
});

// ---- the function, with a stand-in for the service ----
const dist = here("../dist"),
  opt = { skip: existsSync(`${dist}/404.html`) ? false : "no build in dist/" },
  accounts = existsSync(`${dist}/account.html`);
let answer = 200;
const asked = [];
const service = createServer((q, s) => {
  asked.push([q.url, q.headers.cookie, q.headers.authorization]);
  if (answer) s.writeHead(answer, { "content-type": "application/json" }).end(answer === 200 ? '{"ok":true}' : '{"error":"x"}');
  else q.socket.destroy();
});
await new Promise((ok) => service.listen(0, "127.0.0.1", ok));
process.env.PORTAL_API = `http://127.0.0.1:${service.address().port}/v1`;
const { GET } = await import("../api/person.mjs");
test.after(() => service.close());
const visit = async (number, headers = {}, more = "") => {
  const r = await GET(new Request(`https://portallauncher.com/api/person?number=${number}${more}`, { headers }));
  return { status: r.status, headers: r.headers, html: await r.text() };
};
const lang = (html) => html.match(/<html lang="([^"]+)"/)?.[1];

test("a number nobody has is the ordinary page for that, with its status", opt, async () => {
  const lost = readFileSync(`${dist}/404.html`, "utf8");
  answer = 404;
  // a service from before numbers answers the same
  assert.deepEqual([(await visit(999)).status, (await visit(999)).html], [404, lost]);
  const before = asked.length;
  answer = 200;
  for (const odd of ["", "007", "-1", "x", "1234567890", "1%2F..%2Fme"]) assert.equal((await visit(odd)).html, lost, odd);
  assert.equal(asked.length, before, "what is no number is not asked about");
});

test(
  "a number somebody has is the account page, which says nothing about whose it is",
  { skip: opt.skip || (!accounts && "accounts are off") },
  async () => {
    const page = readFileSync(`${dist}/account.html`, "utf8");
    answer = 200;
    asked.length = 0;
    const got = await visit(18, { cookie: "secret=1" });
    assert.equal(got.status, 200);
    assert.match(got.html, /<link rel="canonical" href="https:\/\/portallauncher\.com\/18">/);
    assert.match(got.html, /<meta property="og:url" content="https:\/\/portallauncher\.com\/18">/);
    assert.equal(
      got.html.replaceAll("https://portallauncher.com/18", "https://portallauncher.com/account"),
      page,
      "and nothing else is changed",
    );
    assert.deepEqual(asked, [["/v1/numbers/18", undefined, undefined]], "the visitor's cookies stay here");
    assert.equal(got.headers.get("cache-control"), "no-store");
    // the service is slow to answer, says no, or is away: the page asks for itself
    for (answer of [429, 500, 503, 0]) assert.equal((await visit(18)).status, 200, String(answer));
    answer = 200;
  },
);

test(
  "a profile opens in the visitor's language, by the same choice as every other page",
  { skip: opt.skip || (!accounts && "accounts are off") },
  async () => {
    const every = { ...Object.fromEntries(LANGS.map((L) => [L.code, ["/account"]])) },
      pages = rules(every, ["/account"]);
    const wants = [
      "",
      "*",
      "en-US,en;q=0.9",
      "de",
      "de-AT,de;q=0.9,en;q=0.8",
      "pt-PT,pt;q=0.9",
      "pt-BR",
      "es-419,es",
      "fr-CA",
      "ja",
      "ko-KR",
      "ru-RU,ru;q=0.9",
      "zh-CN,zh;q=0.9",
      "zh-TW,zh;q=0.9",
      "zh-HK",
      "zh-Hant-TW",
      "zh-Hans-SG",
      "zh",
      "nl,de;q=0.9",
      "not a language",
    ];
    const cookies = ["", "lang=de", "x=1; lang=pt_BR", "lang=en_US", "lang=xx"];
    for (const want of wants)
      for (const cookie of cookies) {
        const headers = { ...(want ? { "accept-language": want } : {}), ...(cookie ? { cookie } : {}) };
        if (cookie === "lang=xx") continue; // a choice nobody can make
        const to = route(pages, { path: "/account", headers, query: new URLSearchParams() })?.to ?? "/account",
          L = LANGS.find((l) => to === `${l.prefix ?? ""}/account`);
        assert.equal(lang((await visit(18, headers)).html), L.bcp47, `${want} ${cookie}`);
      }
    for (const L of LANGS)
      assert.equal(lang((await visit(18, { cookie: "lang=de" }, `&lang=${L.code}`)).html), L.bcp47, `chosen: ${L.code}`);
  },
);
