// What search engines and answer engines read: robots.txt, the IndexNow key and what is sent with it.
// Nothing here goes over the network.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { days, fresh, key, payload } from "../tools/indexnow.mjs";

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

test("after a deploy, IndexNow is told only about pages whose day of last change is new to it", () => {
  const xml = `<urlset>
  <url><loc>https://portallauncher.com/</loc><lastmod>2026-12-28</lastmod></url>
  <url><loc>https://portallauncher.com/faq</loc><lastmod>2026-12-20</lastmod></url>
  <url><loc>https://portallauncher.com/install-rlcraft</loc><lastmod>2026-12-28</lastmod></url>
  <url><loc>https://portallauncher.com/help</loc></url>
</urlset>`;
  // nothing kept from before: only what changed today, never older changes
  assert.deepEqual(fresh(xml, null, "2026-12-28"), ["https://portallauncher.com/", "https://portallauncher.com/install-rlcraft"]);
  // what was sent is kept, so the same page on the same day is not sent twice
  const sent = days(xml);
  assert.deepEqual(sent["https://portallauncher.com/faq"], "2026-12-20");
  assert.deepEqual(fresh(xml, sent, "2026-12-28"), []);
  // a page that changed again, or a new one, is sent; the rest are not
  const later = xml
    .replace("faq</loc><lastmod>2026-12-20", "faq</loc><lastmod>2026-12-29")
    .replace("</urlset>", "<url><loc>https://portallauncher.com/install-dawncraft</loc><lastmod>2026-12-29</lastmod></url></urlset>");
  assert.deepEqual(fresh(later, sent, "2026-12-29"), ["https://portallauncher.com/faq", "https://portallauncher.com/install-dawncraft"]);
  // and only those go in what is sent
  const body = payload(later, { origin: "https://portallauncher.com", key: "k", only: fresh(later, sent, "2026-12-29") });
  assert.deepEqual(body.urlList, ["https://portallauncher.com/faq", "https://portallauncher.com/install-dawncraft"]);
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

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
const pages = built
  ? walk(fileURLToPath(dist)).map((p) => [p.slice(fileURLToPath(dist).length).replace(/\\/g, "/"), readFileSync(p, "utf8")])
  : [];
const graph = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].flatMap((m) => {
    const o = JSON.parse(m[1]);
    assert.equal(o["@context"], "https://schema.org");
    return o["@graph"] ?? [o];
  });
const page = (name) => pages.find(([n]) => n === name)?.[1] ?? assert.fail(`no ${name} in the build`);
const filled = (v, what) => assert.ok(typeof v === "string" ? v.trim() : v, `${what} is empty`);

// How wide a line reads in a search result: a Chinese, Japanese or Korean character takes the room of two letters
const width = (t) =>
  [...t].reduce((n, c) => n + (/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff00-\uff60]/.test(c) ? 2 : 1), 0);
const unesc = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
test("every indexed page has its own title that says Portal Launcher, its own description, and its own canonical", opt, () => {
  const titles = new Map(),
    descriptions = new Map();
  for (const [name, html] of pages) {
    if (/<meta name="robots" content="noindex">/.test(html)) continue;
    const title = unesc(html.match(/<title>([^<]*)<\/title>/)[1]),
      description = unesc(html.match(/<meta name="description" content="([^"]*)">/)?.[1] ?? ""),
      lang = html.match(/<html lang="([^"]+)"/)[1];
    // a translation says the same in more letters, as German does, so it has a little more room before it is cut
    const [t, d] = lang === "en" ? [70, 170] : [80, 230];
    assert.match(title, /Portal Launcher/, `${name}: ${title}`);
    assert.ok(width(title) <= t, `${name}: a title ${width(title)} wide is cut short in results`);
    assert.ok(width(description) >= 50 && width(description) <= d, `${name}: a description ${width(description)} wide`);
    // two pages in one language never share a title; across languages they may, as a name is a name
    assert.ok(!titles.has(lang + title), `${name} and ${titles.get(lang + title)} have the same title`);
    assert.ok(!descriptions.has(description), `${name} and ${descriptions.get(description)} have the same description`);
    titles.set(lang + title, name);
    descriptions.set(description, name);
    const path = "/" + name.replace(/\.html$/, "").replace(/(^|\/)index$/, "");
    assert.ok(html.includes(`<link rel="canonical" href="https://portallauncher.com${path}">`), `${name}: canonical`);
    assert.match(html, /<meta property="og:image" content="https:\/\/portallauncher\.com\/[^"]+">/, `${name}: og:image`);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/, `${name}: twitter card`);
  }
});

test("every piece of structured data parses and has what its type needs", opt, () => {
  const rel = JSON.parse(source("release.json"));
  const need = {
    SoftwareApplication: (o) => {
      for (const k of ["name", "applicationCategory", "operatingSystem", "softwareVersion", "url"]) filled(o[k], k);
      assert.equal(o.name, "Portal Launcher");
      assert.equal(o.applicationCategory, "GameApplication");
      assert.equal(o.softwareVersion, rel.version);
      assert.match(o.operatingSystem, /^Windows(, |$)/);
      assert.equal(o.offers?.price, "0");
      assert.ok(o.sameAs.includes("https://github.com/Portal-Launcher/PortalLauncher"));
    },
    Person: (o) => {
      assert.equal(o.name, "Tinsley Devers");
      assert.equal(o.alternateName, "ZambieD");
      for (const u of [
        "https://github.com/TinsleyDevers",
        "https://modrinth.com/user/ZambieD",
        "https://www.curseforge.com/members/zambied/projects",
      ])
        assert.ok(o.sameAs.includes(u), u);
    },
    WebSite: (o) => (filled(o.name, "name"), filled(o.url, "url")),
    Organization: (o) => {
      assert.equal(o.name, "Portal Launcher");
      assert.match(o.logo?.url ?? "", /^https:\/\/portallauncher\.com\/static\/brand\/portal-launcher-logo-1024\.png$/);
      assert.equal(o.logo.width, 1024);
      assert.equal(o.logo.height, 1024);
      assert.ok(existsSync(new URL("../src" + new URL(o.logo.url).pathname, import.meta.url)), "the logo file is there");
      assert.ok(o.sameAs.includes("https://github.com/Portal-Launcher/PortalLauncher"));
    },
    FAQPage: (o) => {
      assert.ok(o.mainEntity.length >= 3, "questions");
      for (const q of o.mainEntity) {
        assert.equal(q["@type"], "Question");
        filled(q.name, "a question");
        assert.equal(q.acceptedAnswer["@type"], "Answer");
        filled(q.acceptedAnswer.text, `the answer to ${q.name}`);
      }
    },
    HowTo: (o) => {
      filled(o.name, "name");
      assert.ok(o.step.length >= 2, `${o.name}: steps`);
      o.step.forEach((s, i) => {
        assert.equal(s["@type"], "HowToStep");
        assert.equal(s.position, i + 1);
        filled(s.text, `${o.name}: step ${i + 1}`);
      });
    },
    Article: (o) => {
      for (const k of ["headline", "url", "datePublished", "dateModified"]) filled(o[k], k);
      assert.match(o.dateModified, /^\d{4}-\d\d-\d\d$/);
      assert.equal(o.author?.name, "Tinsley Devers");
    },
    BreadcrumbList: (o) =>
      o.itemListElement.forEach((x, i) => {
        assert.equal(x.position, i + 1);
        assert.match(x.item, /^https:\/\/portallauncher\.com\//);
      }),
  };
  const seen = new Set();
  for (const [name, html] of pages)
    for (const o of graph(html)) {
      assert.ok(need[o["@type"]], `${name}: no check for ${o["@type"]}`);
      need[o["@type"]](o);
      seen.add(`${name} ${o["@type"]}`);
    }
  // the questions page asks plenty; a guide asks at least a few
  assert.ok(graph(page("faq.html")).find((o) => o["@type"] === "FAQPage").mainEntity.length >= 10, "faq.html: questions");
  for (const want of [
    "index.html Organization",
    "press.html Organization",
    "best-minecraft-launcher.html FAQPage",
    "best-minecraft-launcher.html BreadcrumbList",
    "best-minecraft-launcher.html Article",
    "best-minecraft-launcher-for-friends.html FAQPage",
    "portal-vs-modrinth-app.html FAQPage",
    "portal-vs-prism-launcher.html FAQPage",
    "portal-vs-gdlauncher.html FAQPage",
    "modrinth-shared-instances.html FAQPage",
    "minecraft-launcher-without-ads.html FAQPage",
    "index.html SoftwareApplication",
    "download.html SoftwareApplication",
    "index.html Person",
    "about.html Person",
    "faq.html FAQPage",
    "help/install.html HowTo",
    "help/share-a-pack.html HowTo",
    "help/fix-a-crash.html HowTo",
  ])
    assert.ok(seen.has(want), want);
});

test("the sitemap lists every indexed page, each with the day it last changed", opt, () => {
  const map = readFileSync(new URL("sitemap.xml", dist), "utf8"),
    urls = [...map.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?(?:<xhtml:link [^>]*\/>)*<\/url>/g)];
  assert.equal(urls.length, (map.match(/<url>/g) ?? []).length, "every entry reads as one");
  assert.ok(urls.length > 30);
  for (const [, loc, day] of urls) assert.match(day ?? "", /^\d{4}-\d\d-\d\d$/, `${loc} has no lastmod`);
});

test("no link inside the site is broken, down to the heading it points at", opt, () => {
  const root = fileURLToPath(dist),
    // every page links to the same few hundred places: each is looked up once
    found = new Map(),
    file = (path) => {
      if (!found.has(path))
        found.set(
          path,
          [path === "/" ? "index.html" : path.slice(1), path.slice(1) + ".html", path.slice(1) + "/index.html"].find(
            (p) => p && existsSync(join(root, p)) && statSync(join(root, p)).isFile(),
          ),
        );
      return found.get(path);
    };
  const ids = new Map();
  const has = (page, id) => {
    // the parts of the account page are shown by its script, each at an address of its own
    if (page.endsWith("account.html") && ["profile", "edit", "friends", "reviews", "collections", "settings"].includes(id)) return true;
    if (!ids.has(page)) ids.set(page, new Set([...readFileSync(join(root, page), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
    return ids.get(page).has(id);
  };
  const broken = [];
  for (const [name, html] of pages)
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (/^(?:[a-z]+:|\/\/)/i.test(url) || url === "") continue;
      const [rest, id] = url.split("#"),
        path = rest.split("?")[0];
      const target = path ? file(path) : name;
      if (!target) broken.push(`${name} -> ${url}`);
      else if (id && target.endsWith(".html") && !has(target, decodeURIComponent(id))) broken.push(`${name} -> ${url} (no #${id})`);
    }
  assert.deepEqual([...new Set(broken)], []);
});

test("the build serves releases.json for the installer: GitHub's release list cut down, in GitHub's order, no drafts", opt, () => {
  const list = JSON.parse(readFileSync(new URL("releases.json", dist), "utf8"));
  assert.ok(list.length > 0);
  assert.ok(list.some((r) => r.tag_name === JSON.parse(source("release.json")).tag));
  for (const r of list) {
    assert.deepEqual(Object.keys(r), ["tag_name", "draft", "prerelease", "published_at", "html_url", "body", "assets"]);
    assert.equal(r.draft, false);
    assert.equal(typeof r.prerelease, "boolean");
    assert.ok(!Number.isNaN(Date.parse(r.published_at)), r.tag_name);
    assert.match(r.html_url, /^https:\/\/github\.com\//);
    for (const a of r.assets) {
      assert.deepEqual(Object.keys(a), ["name", "size", "browser_download_url", "digest"]);
      assert.match(a.browser_download_url, /^https:\/\/github\.com\//);
    }
  }
});

test("llms-full.txt has llms.txt and then the text of every guide and help article", opt, () => {
  const all = readFileSync(new URL("llms-full.txt", dist), "utf8");
  assert.ok(all.startsWith(readFileSync(new URL("llms.txt", dist), "utf8").trim()));
  for (const u of ["/best-minecraft-launcher", "/portal-vs-modrinth-app", "/help/share-a-pack"])
    assert.ok(all.includes(`\nhttps://portallauncher.com${u}\n`), u);
  assert.doesNotMatch(all, /<[a-z][^>]*>|\{\{/, "no markup left in it");
});

test("the logo files reviewers and other sites take are there, square and large", opt, () => {
  for (const f of ["favicon.ico", "static/logo-48.png", "static/logo-96.png", "static/brand/portal-launcher-brand.zip"])
    assert.ok(existsSync(new URL(f, dist)), f);
  for (const [f, size] of [
    ["static/brand/portal-launcher-logo-1024.png", 1024],
    ["static/brand/portal-launcher-logo-on-dark-1024.png", 1024],
    ["static/brand/portal-launcher-logo-512.png", 512],
  ]) {
    const png = readFileSync(new URL(f, dist));
    assert.equal(png.readUInt32BE(16), size, `${f}: width`);
    assert.equal(png.readUInt32BE(20), size, `${f}: height`);
  }
  const ico = readFileSync(new URL("favicon.ico", dist));
  assert.equal(ico.readUInt16LE(2), 1, "favicon.ico is an icon");
  assert.deepEqual(
    [0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i)),
    [16, 32, 48],
  );
  const head = page("index.html");
  assert.match(head, /<link rel="icon" href="\/favicon\.ico"/);
  assert.match(head, /<link rel="apple-touch-icon" href="\/static\/logo-180\.png">/);
});

test("every picture on every page says what it shows", opt, () => {
  for (const [name, html] of pages)
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) assert.match(img, /\salt="[^"]+"/, `${name}: ${img.slice(0, 120)}`);
});

test("every quote in testimonials.json says who said it and links to where", () => {
  const list = JSON.parse(source("testimonials.json"));
  assert.ok(Array.isArray(list));
  for (const t of list) {
    filled(t.quote, "a quote");
    filled(t.name, "who said it");
    assert.match(t.source ?? "", /^https:\/\//, `${t.name}: a link to where it was said`);
  }
});

test("the GitHub numbers kept for when GitHub cannot be reached are whole numbers", () => {
  const gh = JSON.parse(source("github.json"));
  for (const k of ["stars", "downloads"]) assert.ok(Number.isInteger(gh[k]) && gh[k] >= 0, k);
  assert.match(gh.date, /^\d{4}-\d\d-\d\d$/);
});
