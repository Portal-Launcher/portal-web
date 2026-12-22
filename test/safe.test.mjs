// What keeps strangers out of the pages: text that came from somewhere else, the installer's checksum, the sign-in
// with Microsoft, and the status check that must not be made to work for whoever asks.
import test from "node:test";
import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { installerSound } from "../tools/installer.mjs";
import { safe } from "../tools/notes.mjs";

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

test("a build that goes live stops when the installer is another file", async () => {
  const config = { repo: "a/b", installer: { name: "I.exe", sha256: "1".repeat(64) } };
  const says = (digest) => async () => new Response(JSON.stringify({ assets: digest ? [{ name: "I.exe", digest }] : [] }));
  const warn = console.warn;
  console.warn = () => {};
  try {
    await installerSound(config, true, says("sha256:" + "1".repeat(64)));
    await assert.rejects(installerSound(config, true, says("sha256:" + "2".repeat(64))), /not the one/);
    await assert.rejects(installerSound(config, true, says("")), /not the one/);
    await installerSound(config, false, says("sha256:" + "2".repeat(64)));
    // GitHub away: nothing is known to be wrong, and the site can still be built
    await installerSound(config, true, async () => new Response("", { status: 403 }));
  } finally {
    console.warn = warn;
  }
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
