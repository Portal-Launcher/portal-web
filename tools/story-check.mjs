// Plays the opening story in a real browser and checks what reading the files cannot: that each scene fits, that the
// keyboard can press its buttons, and that it survives being resized, a lost graphics card and a slow start. It counts
// the frames the valley asks for but paints none of them, so it runs the same on a machine without a graphics card.
//   npm run build && npm run test:story [-- dist]          BROWSER=<path> for another Chromium
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { endBrowser } from "./_browser.mjs";
const root = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "../dist"),
  exe =
    process.env.BROWSER ??
    [
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
      "/usr/bin/google-chrome",
      "/usr/bin/microsoft-edge",
    ].find(existsSync),
  TYPES = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".avif": "image/avif",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
  },
  wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let late = 0;
const server = createServer(async (q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const f = join(root, p);
  if (late && p.startsWith("/valley/")) await wait(late);
  if (!existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": TYPES[extname(p)] ?? "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/`,
  port = 9300 + Math.floor(Math.random() * 600),
  dir = mkdtempSync(join(tmpdir(), "story-"));
const browser = spawn(
  exe,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${dir}`,
    "--no-first-run",
    "--disable-extensions",
    "--disable-sync",
    "--enable-unsafe-swiftshader",
    // a build machine has no mouse, and without one the view does not lean: this one has (it points finely, and hovers)
    "--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2",
    // a build machine has no room for the browser's sandbox, and the only page it opens is our own
    ...(process.env.CI ? ["--no-sandbox", "--disable-dev-shm-usage"] : []),
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
// what the browser said last, for when it does not start
let said = "";
browser.stderr.on("data", (d) => (said = (said + d).slice(-3000)));
// it goes when this does, however this ends: done, failed or stopped
let ending;
const end = (code) =>
  (ending ??= endBrowser({ browser, port, dir }).then((gone) => {
    if (!gone) console.error(`the browser may still be running: ${dir}`);
    process.exit(code);
  }));
for (const s of ["uncaughtException", "unhandledRejection"])
  process.on(s, (e) => {
    if (!ending) console.error(e);
    end(1);
  });
for (const s of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) process.on(s, () => end(1));
let page;
for (let i = 0; i < 200 && !page; i++) {
  await wait(300);
  page = await fetch(`http://127.0.0.1:${port}/json`)
    .then((r) => r.json())
    .then((l) => l.find((t) => t.type === "page"))
    .catch(() => null);
}
if (!page) {
  console.error(`${exe} did not start\n${said}`);
  await end(1);
}
const ws = new WebSocket(page.webSocketDebuggerUrl),
  asked = new Map();
await new Promise((ok) => (ws.onopen = ok));
let id = 0;
const errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) asked.get(m.id)?.(m.result ?? {});
  else if (m.method === "Runtime.exceptionThrown")
    errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
};
const send = (method, params = {}) => new Promise((ok) => (asked.set(++id, ok), ws.send(JSON.stringify({ id, method, params })))),
  run = async (code) => {
    const r = await send("Runtime.evaluate", { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result?.value;
  },
  drawn = () => run("return window.drawn"),
  size = (width, height, mobile = false) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }),
  key = async (k, code) => {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key: k,
        code: k,
        windowsVirtualKeyCode: code,
        ...(k === "Enter" && type === "keyDown" ? { text: "\r" } : {}),
      });
  },
  until = async (code, ms = 20000) => {
    for (const end = Date.now() + ms; Date.now() < end; await wait(150)) if (await run(`return !!(${code})`)) return true;
    return false;
  },
  open = async (w, h, mobile) => {
    await size(w, h, mobile);
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url });
    return until(`document.querySelector(".tale.is-live, .tale.is-plain")`, 45000);
  },
  goto = (beat, p) =>
    run(
      `const e = document.querySelector('[data-beat="${beat}"]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY + e.offsetHeight * ${p} - innerHeight / 2, behavior: "instant" });`,
    );
let bad = 0;
const check = (ok, what) => {
  if (!ok) bad++;
  console.log((ok ? "  ok    " : "  FAIL  ") + what);
  // GitHub shows this beside the check, without its log
  if (!ok && process.env.GITHUB_ACTIONS) console.log(`::error title=Story::${what}`);
};
await send("Runtime.enable");
await send("Page.enable");
await send("Network.enable");
await send("Network.setBlockedURLs", { urls: ["*://api.github.com/*", "*://*.portallauncher.com/*"] });
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `window.drawn = 0;
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, o) {
      const c = get.call(this, kind, o && { ...o, failIfMajorPerformanceCaveat: false });
      if (this.hasAttribute("data-valley") && c && !window.card) { window.card = c.getExtension("WEBGL_lose_context"); window.sent = 0; const put = c.texSubImage2D; c.texSubImage2D = function (...a) { window.sent++; return put.apply(this, a); }; c.drawArrays = () => { window.drawn++; };
        // what the valley is told: how close it is, on which spot, and how far down the words reach
        window.told = {}; const find = c.getUniformLocation, one = c.uniform1f, two = c.uniform2f;
        c.getUniformLocation = function (p, n) { const l = find.call(this, p, n); if (l) l.is = n; return l; };
        c.uniform1f = function (l, v) { if (l) told[l.is] = v; return one.call(this, l, v); };
        c.uniform2f = function (l, a, b) { if (l) told[l.is] = [a, b]; return two.call(this, l, a, b); }; }
      // and where the one in the middle stands, who is drawn last: -1 to 1 across the window
      if (this.hasAttribute("data-people") && c) { const put = c.uniformMatrix4fv; c.uniformMatrix4fv = function (l, t, m) { window.stood = m[12] / m[15]; return put.call(this, l, t, m); }; }
      return c;
    };`,
});
for (const [w, h, mobile] of [
  [1440, 810],
  [1366, 650],
  [1280, 600],
  [1024, 700],
  [768, 1024, true],
  [390, 844, true],
  [390, 664, true],
  [360, 640, true],
]) {
  console.log(`${w} x ${h}`);
  await open(w, h, mobile);
  check(await run(`return document.querySelector(".tale").matches(".is-live")`), "the story runs");
  check((await run(`return document.documentElement.scrollWidth - innerWidth`)) <= 0, "nothing sticks out sideways");
  const get = await run(
    `const seen = (s) => [...document.querySelectorAll(s)].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect()); return [seen(".bar [data-download], .bar .btn--primary"), seen(".tale .step__go .btn")].map((l) => l.length > 0 && l.every((r) => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight));`,
  );
  check(get[0] && get[1], "Download is whole, in the bar and under the words");
  const free = await run(
    `const s = document.querySelector(".step__sound"), r = s.getBoundingClientRect(); return !s.offsetWidth || [...document.querySelectorAll(".tale .step__copy > *")].every((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].every((b) => Math.min(b.right, r.right) <= Math.max(b.left, r.left) || Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) < 2); });`,
  );
  check(free, "the sound button stands clear of the words");
  const tall = await run(
    `return [...document.querySelectorAll("[data-beat]")].map((b) => [b.dataset.beat, b.querySelector(".beat__in").offsetHeight - innerHeight]).filter(([, d]) => d > 2)`,
  );
  check(!tall.length, "every scene fits the window" + (tall.length ? ": " + tall.map(([n, d]) => `${n} by ${d}`).join(", ") : ""));
  for (const p of [0.3, 0.5]) {
    await goto("push", p);
    await wait(900);
    const hit = await run(`
      const r = [...document.querySelectorAll(".tag.is-on")].map((e) => [e.textContent, e.getBoundingClientRect()]), out = [];
      const words = [...document.querySelectorAll('[data-beat="push"] :is(h2, .lead)')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return ["the words", g.getBoundingClientRect()]; });
      const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
      r.forEach(([n, a], i) => [...r.slice(i + 1), ...words].forEach(([m, b]) => over(a, b) && out.push(n + " / " + m)));
      return out;`);
    check(!hit.length, `the names keep clear of each other and the words at ${p}` + (hit.length ? ": " + hit.join(", ") : ""));
  }
}
console.log("the keyboard");
await open(1366, 650);
const seen = {};
for (let i = 0; i < 40 && Object.keys(seen).length < 3; i++) {
  await key("Tab", 9);
  await wait(120);
  const k = await run(`return document.activeElement.dataset?.press ?? ""`);
  if (!k || seen[k]) continue;
  await wait(900);
  const before = await run(
    `const b = document.querySelector('[data-press="${k}"]'), r = b.getBoundingClientRect(); return [b.getAttribute("aria-pressed"), r.top > 60 && r.bottom < innerHeight, +getComputedStyle(b.closest(".beat__in")).opacity];`,
  );
  await key("Enter", 13);
  await wait(900);
  const after = await run(
    `let e = document.activeElement, sight = 1; for (let n = e; n; n = n.parentElement) sight *= +getComputedStyle(n).opacity; return [document.activeElement.dataset?.press, document.activeElement.getAttribute("aria-pressed"), document.querySelector("[data-said]").textContent.length > 5, sight]`,
  );
  seen[k] = 1;
  check(before[0] !== "true" && before[1] && before[2] > 0.9, `${k}: in sight and waiting when the keyboard gets to it`);
  check(after[0] === k && after[1] === "true" && after[2], `${k}: Enter presses it, says so, and keeps its place`);
  check(after[3] > 0.9, `${k}: it can still be seen`);
}
check(Object.keys(seen).length === 3, "all three buttons can be reached");
const from = await run(
  `document.activeElement.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); window.dispatchEvent(new Event("blur")); document.querySelector("#tour").scrollIntoView({ behavior: "instant" }); await new Promise((ok) => setTimeout(ok, 400));
  const y = scrollY; document.activeElement.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); window.dispatchEvent(new Event("focus")); await new Promise((ok) => setTimeout(ok, 500)); return Math.abs(scrollY - y);`,
);
check(from < 2, "coming back to the window leaves the page where it was");
console.log("a picture that never jumps");
// where the painting's corners are in the window, in pixels, and how far down it is darker for the words
const picture = () =>
    run(
      `const c = document.querySelector("[data-valley]"), W = c.clientWidth, H = c.clientHeight, a = W / H, A = 16 / 9, w = (W / (a > A ? 1 : a / A)) * told.zoom, h = (H / (a > A ? A / a : 1)) * told.zoom, l = (W - w) * told.focus[0], t = (H - h) * told.focus[1]; return [l, t, l + w, t + h, told.words * H];`,
    ),
  apart = (a, b) => Math.round(Math.max(...a.map((v, i) => Math.abs(v - b[i]))));
for (const [w, h, mobile] of [
  [1440, 810],
  [390, 664, true],
]) {
  await open(w, h, mobile);
  await wait(1500);
  // one part goes over into the next: eight pixels of scrolling move it by about as much
  const far = [];
  for (const b of ["home", "play", "join", "whole", "push", "crash", "dawn"]) {
    await goto(b, 0);
    await run(`scrollBy({ top: -4, behavior: "instant" })`);
    await wait(900);
    const a = await picture();
    await run(`scrollBy({ top: 8, behavior: "instant" })`);
    await wait(900);
    const d = apart(a, await picture());
    if (!(d <= 30)) far.push(`${b} ${d}`);
  }
  check(!far.length, `${w} x ${h}: each part starts where the one before it ends` + (far.length ? ": " + far.join(", ") : ""));
}
// a phone's address bar slides away: the window says it is higher, and the page stays as it is. This is a phone whose
// window goes from a wide shape to a narrow one by that (see cams in _night.js)
await open(412, 784, true);
await wait(1500);
const slid = [];
for (const b of ["home", "play", "join", "push", "crash", "dawn"])
  for (const p of [0.12, 0.5]) {
    await goto(b, p);
    await wait(900);
    const a = await picture();
    await run(
      `const h = innerHeight; window.plain = h; Object.defineProperty(window, "innerHeight", { configurable: true, get: () => h + 56 }); dispatchEvent(new Event("resize"));`,
    );
    await wait(600);
    const d = apart(a, await picture());
    if (!(d <= 2)) slid.push(`${b} ${p} ${d}`);
    await run(
      `Object.defineProperty(window, "innerHeight", { configurable: true, get: () => plain }); dispatchEvent(new Event("resize"));`,
    );
    await wait(100);
  }
check(!slid.length, "a phone's address bar comes and goes: the picture stays where it is" + (slid.length ? ": " + slid.join(", ") : ""));
// the view leans after the mouse, and the people go with the grass they stand on (0.92 near, see valley.glsl)
await open(1440, 810);
await goto("dawn", 0.55);
check(await until("window.stood !== undefined"), "the people turn up in the morning");
await wait(1200);
const side = [];
for (const x of [60, 1380]) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y: 400 });
  await wait(2200);
  side.push(await run(`return [(stood + 1) * innerWidth / 2, told.lean[0] * (0.92 - 0.3) * innerWidth * told.zoom]`));
}
const [went, ground] = [side[1][0] - side[0][0], side[1][1] - side[0][1]].map(Math.round);
check(ground > 8 && Math.abs(went - ground) <= 2, `the people move with the ground when the mouse does (${went} and ${ground} pixels)`);
console.log("a window that changes");
await open(390, 844, true);
await goto("push", 0.45);
await wait(500);
const at = () =>
  run(
    `const b = [...document.querySelectorAll("[data-beat]")].map((e) => [e.dataset.beat, (innerHeight / 2 - e.getBoundingClientRect().top) / e.offsetHeight]).find(([, p]) => p >= 0 && p < 1); return [b[0], Math.round(b[1] * 100) / 100];`,
  );
for (const [w, h] of [
  [844, 640],
  [390, 844],
]) {
  await size(w, h, true);
  await wait(900);
  const [n, p] = await at();
  check(n === "push" && Math.abs(p - 0.45) < 0.06, `turned to ${w} x ${h}: still in the same moment` + (n === "push" ? "" : `: ${n} ${p}`));
}
await open(800, 1000);
await size(1600, 900);
check(
  await until(`performance.getEntriesByType("resource").some((r) => /valley\\/lamps\\.avif/.test(r.name))`),
  "widening fetches the whole paintings",
);
await size(1000, 360);
check(await until(`document.querySelector(".tale.is-plain")`), "too small for it: a plain page");
await size(1600, 900);
check(await until(`document.querySelector(".tale.is-live")`), "big enough again: the story is back");
await goto("join", 0.6);
check(await until(`document.querySelectorAll(".tag.is-on").length === 4`), "and it still knows who is in");
// what is in the middle of the window, and how far through it: the parts of the story, then the sections after it.
// Asked once the page has drawn a few pictures: it hears of a scroll or a new size with the next one, and without a
// graphics card that one can take seconds
const middle = () =>
  run(
    `await new Promise((ok) => setTimeout(ok, 300)); for (let n = 0; n < 6; n++) await new Promise(requestAnimationFrame); await new Promise((ok) => setTimeout(ok, 400)); for (let n = 0; n < 3; n++) await new Promise(requestAnimationFrame); const all = [...document.querySelectorAll("[data-beat]"), ...document.querySelectorAll("[data-tale] ~ *, main ~ *")]; for (const [i, e] of all.entries()) { const r = e.getBoundingClientRect(), p = (innerHeight / 2 - r.top) / r.height; if (p >= 0 && p < 1) return [i, p]; } return [-1, 0];`,
  );
for (const [what, [w, h], [w2, h2], go] of [
  [
    "maximised in the tour",
    [1366, 700],
    [1600, 900],
    `document.querySelector("#tour").scrollIntoView({ behavior: "instant" }); scrollBy({ top: 300, behavior: "instant" });`,
  ],
  [
    "maximised at the footer",
    [1366, 700],
    [1600, 900],
    `scrollTo({ top: document.documentElement.scrollHeight - innerHeight * 0.95, behavior: "instant" });`,
  ],
  ["made taller in the story", [1366, 700], [1366, 950], ""],
  [
    "small and plain, then large, at the foot of the page",
    [1000, 360],
    [1600, 900],
    `scrollTo({ top: document.documentElement.scrollHeight * 0.8, behavior: "instant" });`,
  ],
]) {
  await size(w, h);
  await wait(600);
  if (go) await run(go);
  else await goto("join", 0.5);
  const a = await middle();
  await size(w2, h2);
  const b = await middle();
  // at the foot of the page there may be no more of it to scroll to
  const end = await run(`return document.documentElement.scrollHeight - innerHeight - scrollY < 2`);
  check(
    a[0] === b[0] && (Math.abs(a[1] - b[1]) < 0.06 || end),
    `${what}: still the same place` + (a[0] === b[0] ? "" : `: part ${a[0]} became ${b[0]}`) + ` (${a[1].toFixed(2)}, ${b[1].toFixed(2)})`,
  );
}
await run(`document.querySelector("#tour").scrollIntoView({ behavior: "instant" })`);
await size(1000, 360);
await until(`document.querySelector(".tale.is-plain")`);
await wait(500);
await run(`document.querySelector("footer").scrollIntoView({ behavior: "instant" })`);
await wait(500);
await size(1600, 900);
await until(`document.querySelector(".tale.is-live")`);
await wait(1200);
const idle = await drawn();
await wait(1500);
check((await drawn()) === idle, "nothing is drawn for a reader who is further down");
console.log("a graphics card that lets go");
await goto("play", 0.5);
await wait(600);
await run("card.loseContext()");
check(await until(`document.querySelector(".tale.is-lost") && document.querySelector(".tale__still").offsetWidth`), "the still stands in");
await goto("join", 0.5);
await wait(400);
check(!(await run(`return !!document.querySelector(".is-clear")`)), "and the bar stays solid over it");
await run("card.restoreContext()");
check(await until(`!document.querySelector(".tale.is-lost")`), "the scene comes back");
const again = await drawn();
await wait(600);
check((await drawn()) > again, "and moves");
await run("card.loseContext()");
await wait(300);
await run("card.restoreContext()");
await wait(60);
await run("card.loseContext()");
await wait(300);
const had = await run("return window.sent");
await run("card.restoreContext()");
check(
  (await until(`!document.querySelector(".tale.is-lost")`)) && (await run("return window.sent")) - had > 20,
  "let go twice in a row: the paintings are sent again",
);
console.log("a slow start");
late = 3000;
await size(1440, 810);
await send("Page.navigate", { url: "about:blank" });
await send("Page.navigate", { url: url + "?slow" });
await until(`document.querySelector('[data-beat="home"]')?.offsetHeight`);
await send("Network.setCacheDisabled", { cacheDisabled: true });
await goto("home", 0.5);
check(
  await until(`document.querySelector(".tale.is-early") && document.querySelector(".tale__first").offsetWidth`, 6000),
  "the first evening, small, until the paintings are here",
);
check(await until(`document.querySelector(".tale.is-live")`, 45000), "then the story");
// somebody who keeps scrolling while it arrives
await send("Page.navigate", { url: "about:blank" });
await send("Page.navigate", { url: url + "?scrolling" });
await until(`document.querySelector('[data-beat="home"]')?.offsetHeight && document.readyState === "complete"`);
const back = await run(`
  let worst = 0, last = scrollY, at = 0, arrived = 0;
  const live = () => document.querySelector(".tale.is-live");
  if (live()) return "it had already arrived";
  while (performance.now() < 60000 && (!arrived || performance.now() - arrived < 1500)) {
    await new Promise(requestAnimationFrame);
    if (scrollY < last - 1) worst = Math.max(worst, last - scrollY);
    if (live()) arrived ||= performance.now();
    scrollBy({ top: 5, behavior: "instant" });
    last = scrollY;
  }
  return arrived ? Math.round(worst) : "it never arrived";`);
check(back === 0, "the page never moves back under a reader who keeps scrolling" + (back ? `: ${back}` : ""));
// the window changes while it arrives: a phone's bar slides away, a phone is turned, a window is dragged
for (const [what, from, to] of [
  ["a phone's bar slides away", [390, 720, true], [390, 780, true]],
  ["a phone is turned", [844, 640, true], [390, 844, true]],
  ["a window is enlarged", [1366, 768], [1440, 810]],
  ["a window is made taller", [1366, 700], [1366, 800]],
]) {
  await size(...from);
  await send("Page.navigate", { url: "about:blank" });
  await send("Page.navigate", { url: url + "?arriving" });
  await until(`document.querySelector('[data-beat="home"]')?.offsetHeight && document.readyState === "complete"`);
  const early = !(await run(`return !!document.querySelector(".tale.is-live")`));
  await run(`scrollBy({ top: 120, behavior: "instant" })`);
  await wait(300);
  await size(...to);
  await until(`document.querySelector(".tale.is-live")`, 45000);
  await goto("home", 0.5);
  await wait(700);
  const one = await drawn();
  await wait(700);
  const words = await run(`return +getComputedStyle(document.querySelector('[data-beat="home"] .beat__in')).opacity`);
  check(early && (await drawn()) > one && words > 0.9, `${what} while it arrives: the valley and its words are there`);
}
late = 0;
console.log("reduced motion");
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await open(1440, 810);
await goto("play", 0.3);
// each painting that arrives is drawn once
let rest = -1;
for (let n = 0; n < 12 && rest !== (await drawn()); n++) {
  rest = await drawn();
  await wait(1500);
}
check((await drawn()) === rest, "nothing moves by itself");
await run(`document.querySelector('[data-press="play"]').click()`);
await wait(500);
check((await drawn()) > rest && (await run(`return !!document.querySelector(".tale.is-playing")`)), "a press is answered at once");
check(!errors.length, "no errors" + (errors.length ? ": " + errors.join(" | ") : ""));
server.close();
console.log(bad ? `${bad} failed` : "all good");
await end(bad ? 1 : 0);
