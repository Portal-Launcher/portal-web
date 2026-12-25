// What keeps strangers out of the pages: text that came from somewhere else, the installer's checksum, the sign-in
// with Microsoft, and the status check that must not be made to work for whoever asks.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createVerify, generateKeyPairSync } from "node:crypto";
import "../tools/_spoken.mjs";
import { installerSound } from "../tools/installer.mjs";
import { safe } from "../tools/notes.mjs";

const { api, Problem } = await import("../src/js/_api.js");
const { microsoftSignIn, titleOf } = await import("../src/js/_microsoft.js");

test("release notes cannot put a tag on a page, beside raw HTML or anywhere else", () => {
  const m = safe();
  const notes = [
    "<b>hi</b> <img src=x onerror=alert(1)>",
    "<div>\n\n<script>alert(1)</script>\n\n</div>",
    "text <a href='javascript:alert(1)'>one</a> & <u",
    "[x](javascript:alert(1)) ![<i>](https://x/y) `<s>` **<em>**",
    "<style>a</style> <pre>&lt;b&gt;</pre>",
    "a <kbd>K</kbd> <a>\\<img src=x> [t <q>](https://ok.example)",
  ];
  for (const text of notes) {
    const html = m.read(text);
    const tags = [...html.matchAll(/<\/?([a-zA-Z]+)/g)].map((t) => t[1]);
    assert.deepEqual(
      tags.filter((t) => !["p", "a", "strong", "em", "code"].includes(t)),
      [],
      `${text} became ${html}`,
    );
    assert.ok(!/<a (?!href="https:)/.test(html) && !/<(em|strong|a|p) [^>]*on\w+=/.test(html), html);
  }
  assert.match(m.read("Fish & chips, **bold** and [a link](https://ok.example)"), /Fish &amp; chips, <strong>bold<\/strong>/);
});

test("a build that goes live stops when the installer is another file, or cannot be looked at", async () => {
  const bytes = Buffer.from("the installer");
  const config = { repo: "a/b", installer: { name: "I.exe", sha256: createHash("sha256").update(bytes).digest("hex") } };
  const gives =
    (body, status = 200) =>
    async () =>
      new Response(body, { status });
  const away = async () => {
    throw new Error("no network");
  };
  const warn = console.warn;
  console.warn = () => {};
  try {
    await installerSound(config, true, gives(bytes), 0);
    await assert.rejects(installerSound(config, true, gives("another file"), 0), /not the one/);
    for (const closed of [gives("", 404), gives("", 403), away])
      await assert.rejects(installerSound(config, true, closed, 0), /could not be fetched/);
    let tries = 0;
    await installerSound(config, true, async () => (tries++ ? new Response(bytes) : away()), 0);
    assert.equal(tries, 2, "one stumble is not the end");
    // a build on somebody's own PC goes on, and says so
    await installerSound(config, false, gives("another file"), 0);
    await installerSound(config, false, away, 0);
  } finally {
    console.warn = warn;
  }
});

// A sign-in with stand-ins for Portal and for this site's server; each answer is a value, or a Problem to throw.
function signingIn({ portal = [], site = [] }) {
  const clock = { t: 1_000_000 };
  const sent = [];
  const next = (list, fallback) => {
    const one = list.length ? list.shift() : fallback;
    if (one instanceof Error) throw one;
    return one;
  };
  let n = 0;
  const flow = microsoftSignIn({
    now: () => clock.t,
    api: async (path, { body }) => (sent.push([path, body]), next(portal, path.endsWith("challenge") ? { challenge: `c${++n}` } : {})),
    here: async (path, body) => (
      sent.push([path, body]),
      path.endsWith("start") ? { code: "AB", device: "d", expires: clock.t + 900_000 } : next(site, { waiting: true })
    ),
  });
  return { flow, clock, sent, count: (path) => sent.filter(([p]) => p.endsWith(path)).length };
}

test("no Microsoft code is shown while Portal does not answer", async () => {
  const { flow } = signingIn({ portal: [new Problem(0, "offline", "away")] });
  await assert.rejects(flow.start(), { code: "offline" });
});

test("Portal away while Microsoft waits is told apart, and the code stays good", async () => {
  const { flow, clock, count } = signingIn({
    portal: [{ challenge: "c" }, new Problem(500, "error", "x"), new Problem(0, "offline", "x")],
  });
  await flow.start();
  assert.equal(await flow.step(), "microsoft");
  clock.t += 61_000;
  assert.equal(await flow.step(), "portal");
  assert.equal(await flow.step(), "portal");
  assert.equal(count("finish"), 1, "Microsoft is not asked without a challenge");
  assert.equal(await flow.step(), "microsoft");
  clock.t += 900_000;
  await assert.rejects(flow.step(), { code: "code_gone" });
});

test("a proof Portal could not take at once is kept and sent again, and Microsoft is not asked twice", async () => {
  const proof = { id: "x" };
  const { flow, clock, sent, count } = signingIn({
    portal: [{ challenge: "c" }, new Problem(429, "slow_down", "x"), new Problem(0, "offline", "x"), {}],
    site: [{ proof }],
  });
  await flow.start();
  assert.equal(await flow.step(), "portal");
  clock.t += 50_000;
  assert.equal(await flow.step(), "portal");
  assert.equal(await flow.step(), "done");
  assert.equal(count("finish"), 1);
  assert.deepEqual(
    sent.filter(([p]) => p.endsWith("proof")).map(([, body]) => body),
    [proof, proof, proof],
  );
});

test("a proof is given up in time, with the truth, and a refusal is said at once", async () => {
  const slow = signingIn({
    portal: [{ challenge: "c" }, new Problem(503, "later", "x"), new Problem(503, "later", "x")],
    site: [{ proof: {} }],
  });
  await slow.flow.start();
  assert.equal(await slow.flow.step(), "portal");
  slow.clock.t += 111_000;
  await assert.rejects(slow.flow.step(), { code: "proof_late" });
  const none = signingIn({ portal: [{ challenge: "c" }, new Problem(404, "no_account", "x")], site: [{ proof: {} }] });
  await none.flow.start();
  await assert.rejects(none.flow.step(), { code: "no_account" });
  const gone = signingIn({ site: [{ proof: {} }] });
  await gone.flow.start();
  assert.equal(await gone.flow.step({ current: () => false }), "left");
  assert.equal(gone.count("/auth/web/proof"), 0, "somebody who went on to the launcher's code is not signed in by this one");
});

test("the heading over a refusal says what happened", () => {
  const of = (status, code) => titleOf(new Problem(status, code, ""));
  assert.equal(of(404, "no_account"), "No Portal account yet");
  assert.equal(of(400, "old_page"), "This page is out of date");
  assert.equal(of(502, "xbox"), "Microsoft sign-in didn't finish");
  assert.equal(of(403, "suspended"), "That didn't work");
  for (const status of [0, 500, 503]) assert.equal(of(status, "error"), "Couldn't reach Portal");
});

test("the status check looks once for everybody who asks, however they ask", async () => {
  const before = globalThis.fetch;
  let asked = 0;
  globalThis.fetch = async () => (asked++, new Response(JSON.stringify({ ok: true }), { status: 200 }));
  try {
    const { GET } = await import("../api/status.mjs");
    const all = await Promise.all(
      Array.from({ length: 50 }, (_, i) =>
        GET(new Request(`https://portallauncher.com/api/status?x=${i}`, { headers: { accept: `a/${i}` } })),
      ),
    );
    assert.equal(asked, 6);
    assert.equal((await all[49].json()).parts.length, 5);
  } finally {
    globalThis.fetch = before;
  }
});

test("signing in with Microsoft never speaks to Portal, and signs only Portal's own kind of challenge", async () => {
  const before = globalThis.fetch;
  const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = (key, type) => `-----BEGIN X-----\n${key.export({ type, format: "der" }).toString("base64")}\n-----END X-----\n`;
  const hosts = [];
  const id = "c".repeat(32);
  globalThis.fetch = async (url) => {
    const { host, pathname } = new URL(url);
    hosts.push(host);
    const body = pathname.endsWith("/token")
      ? { access_token: "ms" }
      : pathname.endsWith("/authenticate") || pathname.endsWith("/authorize")
        ? { Token: "x", DisplayClaims: { xui: [{ uhs: "u" }] } }
        : pathname.endsWith("/launcher/login")
          ? { access_token: "mc" }
          : pathname.endsWith("/minecraft/profile")
            ? { id, name: "Player" }
            : {
                keyPair: { privateKey: pem(pair.privateKey, "pkcs8"), publicKey: pem(pair.publicKey, "spki") },
                publicKeySignatureV2: "sig",
                expiresAt: "2030-01-01T00:00:00Z",
              };
    return new Response(JSON.stringify(body));
  };
  try {
    const { POST } = await import("../api/microsoft/finish.mjs");
    const send = (body, origin = "https://portallauncher.com") =>
      POST(
        new Request("https://portallauncher.com/api/microsoft/finish", { method: "POST", headers: { origin }, body: JSON.stringify(body) }),
      );
    const device = "d".repeat(40);
    const challenge = `${Date.now() + 120000}.${"n".repeat(24)}.${"s".repeat(43)}`;
    assert.equal((await send({ device, challenge }, "https://evil.example")).status, 403);
    for (const wrong of [undefined, "", "hello", `${challenge}\nmore`, "1.2.3"])
      assert.equal((await send({ device, challenge: wrong })).status, 400);
    assert.deepEqual(hosts, [], "nothing is asked of Microsoft for a request that cannot end well");
    const done = await send({ device, challenge });
    assert.equal(done.status, 200);
    const { proof, ...rest } = await done.json();
    assert.deepEqual([Object.keys(rest), Object.keys(proof)], [[], ["id", "challenge", "signature", "certificate"]]);
    assert.ok(!hosts.some((host) => host.includes("portallauncher")), hosts.join());
    const said = createVerify("sha256").update(`Portal website sign-in\napi.portallauncher.com\n${challenge}\n${id}`);
    assert.ok(said.verify(pair.publicKey, proof.signature, "base64"));
    assert.ok(!JSON.stringify(proof).includes(pem(pair.privateKey, "pkcs8").slice(20, 80)), "the key stays here");
  } finally {
    globalThis.fetch = before;
  }
});

test("an answer that broke off halfway is no answer, not an empty one", async () => {
  const real = globalThis.fetch;
  const body = new ReadableStream({ start: (c) => (c.enqueue(new TextEncoder().encode('{"profile":{')), c.error(new Error("cut"))) });
  globalThis.fetch = async () => new Response(body, { status: 200 });
  try {
    await assert.rejects(api("/people/me"), (e) => e instanceof Problem && e.code === "offline");
  } finally {
    globalThis.fetch = real;
  }
});
