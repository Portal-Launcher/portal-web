// Messages between friends as the account page knows them (src/js/_talks.js): what is sent, sent again and never twice,
// what counts as new, and what is asked of your own PC. The line is made up here; the real one is tested in portal-api.
import test from "node:test";
import assert from "node:assert/strict";
import { ASKING, DELIVERED, FAILED, HERE, KEPT_BACK, NO_PC, SENDING, SENT, SILENT } from "../src/js/_talks.js";
import { looksSecret, messageId, onlyEmoji, pieces, talks } from "../src/js/_talks.js";

const [ANN, BO] = ["a", "b"].map((c) => c.repeat(32));
const settle = () => new Promise((ok) => setImmediate(ok));
/** The page's side with a line that writes down what it is told and answers as `answer` says. */
function line(answer = () => ({})) {
  const said = [],
    clocks = [];
  let at = 1000;
  const all = talks({
    ask: async (m) => (said.push(m), answer(m)),
    changed: () => {},
    wait: (run, ms) => clocks.push({ run, ms }),
    now: () => (at += 10_000),
  });
  const kinds = (t) => said.filter((m) => m.t === t);
  const tick = async (ms) => {
    for (const one of clocks.splice(0)) one.ms <= ms ? one.run() : clocks.push(one);
    await settle();
  };
  return { all, said, kinds, tick };
}
const stamped = (m) => (m.t === "chat.say" ? { at: 5000 + Number(m.text.replace(/\D/g, "") || 0), seal: "s" } : {});
const hello = (more = {}) => ({ keep: 30, longest: 500, me: "friends", quiet: [], pcs: 0, pages: 0, waiting: [], ...more });
const states = (all, id) => all.talk(id).list.map((m) => m.state);

test("messages go out one after another, in the order they were written", async () => {
  const { all, kinds } = line(stamped);
  all.begin(hello());
  for (const n of [1, 2, 3]) all.send(ANN, `m${n}`);
  assert.deepEqual(states(all, ANN), [SENDING, SENDING, SENDING]);
  assert.ok(all.unsent());
  await settle();
  assert.deepEqual(
    kinds("chat.say").map((m) => m.text),
    ["m1", "m2", "m3"],
  );
  assert.deepEqual(states(all, ANN), [SENT, SENT, SENT]);
  all.heard({ t: "chat.got", by: ANN, ids: kinds("chat.say").map((m) => m.id) });
  assert.deepEqual(states(all, ANN), [DELIVERED, DELIVERED, DELIVERED]);
  assert.ok(!all.unsent());
});

test("what the line lost is sent once it is back, under the same name", async () => {
  let down = false;
  const { all, kinds } = line((m) => {
    if (down) throw Object.assign(new Error("gone"), { code: "offline" });
    return stamped(m);
  });
  all.begin(hello());
  down = true;
  all.send(ANN, "m1");
  await settle();
  all.lost();
  assert.deepEqual(states(all, ANN), [SENDING]);
  down = false;
  all.begin(hello());
  await settle();
  const [first, second] = kinds("chat.say");
  assert.equal(first.id, second.id);
  assert.deepEqual(states(all, ANN), [SENT]);
  // it came round again as one of those that wait for the own PC: still one message
  all.begin(hello({ waiting: [{ with: ANN, id: first.id, at: 5001, mine: true, text: "m1", seal: "s" }] }));
  assert.equal(all.talk(ANN).list.length, 1);
});

test("a refusal is said under the message and can be tried again, and a short wait is waited out", async () => {
  let refuse = { code: "they_off", message: "They don't take messages." };
  const { all, kinds, tick } = line((m) => {
    if (m.t === "chat.say" && refuse) throw Object.assign(new Error(refuse.message), refuse);
    return stamped(m);
  });
  all.begin(hello());
  all.send(ANN, "m1");
  await settle();
  const [one] = all.talk(ANN).list;
  assert.deepEqual([one.state, one.why], [FAILED, "They don't take messages."]);
  refuse = { code: "slow_down", message: "Wait.", after: 4 };
  all.again(ANN, one.id);
  await settle();
  assert.equal(one.state, SENDING);
  refuse = null;
  await tick(5000);
  assert.equal(one.state, SENT);
  assert.equal(new Set(kinds("chat.say").map((m) => m.id)).size, 1);
  refuse = { code: "slow_down", message: "Tomorrow.", after: 9000 };
  all.send(ANN, "m2");
  await settle();
  assert.equal(all.talk(ANN).list[1].state, FAILED);
  all.drop(ANN, all.talk(ANN).list[1].id);
  assert.equal(all.talk(ANN).list.length, 1);
});

test("new messages are counted until they were looked at, here or on another PC", async () => {
  const { all, kinds } = line(stamped);
  all.begin(
    hello({
      quiet: [BO],
      waiting: [
        { with: ANN, id: "waited-0001", at: 100, text: "one", seal: "s" },
        { with: ANN, id: "waited-0002", at: 200, text: "seen", seal: "s", seen: true },
      ],
    }),
  );
  all.heard({ t: "chat", id: "live-000001", from: ANN, at: 300, text: "two", seal: "s" });
  all.heard({ t: "chat", id: "live-000001", from: ANN, at: 300, text: "two", seal: "s" });
  all.heard({ t: "chat", id: "live-000002", from: BO, at: 301, text: "quiet", seal: "s" });
  assert.deepEqual([all.talk(ANN).unread, all.talk(BO).unread, all.unread()], [2, 1, 2]);
  all.look(ANN);
  await settle();
  assert.equal(all.unread(), 0);
  assert.deepEqual(kinds("chat.seen"), [{ t: "chat.seen", with: ANN, at: 300 }]);
  all.look(ANN);
  assert.equal(kinds("chat.seen").length, 1);
  all.heard({ t: "chat.seen", with: BO, at: 301 });
  assert.equal(all.talk(BO).unread, 0);
});

test("older messages come from the own PC, a page at a time, and count as read", async () => {
  const { all, kinds, tick } = line();
  all.begin(hello());
  all.look(ANN);
  assert.equal(all.talk(ANN).older, NO_PC);
  // a PC comes on, and it is asked
  all.heard({ t: "chat.lines", pcs: 1, pages: 0 });
  all.look(ANN);
  assert.equal(all.talk(ANN).older, ASKING);
  const old = (n) => ({ id: `older-${String(n).padStart(5, "0")}`, at: n, text: `t${n}`, seal: "s" });
  all.heard({ t: "chat.give", key: kinds("chat.ask")[0].key, messages: [old(50), { ...old(60), mine: true }], more: true });
  assert.deepEqual([all.talk(ANN).older, all.talk(ANN).more, all.talk(ANN).unread], [HERE, true, 0]);
  assert.deepEqual(states(all, ANN), [undefined, DELIVERED]);
  all.older(ANN);
  assert.equal(kinds("chat.ask")[1].before, 50);
  all.heard({ t: "chat.give", key: "somebody else's", messages: [old(1)] });
  all.heard({ t: "chat.give", key: kinds("chat.ask")[1].key, messages: [old(40)] });
  assert.deepEqual(
    all.talk(ANN).list.map((m) => m.at),
    [40, 50, 60],
  );
  assert.equal(all.talk(ANN).more, false);
  // a PC that keeps them to itself, and one that sleeps
  all.look(BO);
  all.heard({ t: "chat.give", key: kinds("chat.ask")[2].key, off: true, messages: [] });
  assert.equal(all.talk(BO).older, KEPT_BACK);
  all.older(BO);
  await tick(10_000);
  assert.equal(all.talk(BO).older, SILENT);
});

test("after the line was down no gap is left between what was read before and what came meanwhile", () => {
  const { all, kinds } = line();
  const give = (n, more) =>
    all.heard({
      t: "chat.give",
      key: kinds("chat.ask").at(-1).key,
      more,
      messages: [{ id: `older-${10000 + n}`, at: n, text: "x", seal: "s" }],
    });
  all.begin(hello({ pcs: 1 }));
  all.look(ANN);
  give(100, true);
  all.lost();
  all.begin(hello({ pcs: 1 }));
  all.look(ANN);
  give(900, true);
  assert.deepEqual(
    all.talk(ANN).list.map((m) => m.at),
    [900],
  );
  all.older(ANN);
  assert.equal(kinds("chat.ask").at(-1).before, 900);
});

test("switched off, nothing of it is left on the page", () => {
  const { all } = line();
  assert.equal(all.heard({ t: "presence" }), false);
  assert.equal(all.heard({ t: "chat", id: "live-000001", from: ANN, at: 1, text: "x" }), true);
  assert.equal(all.all().length, 0);
  all.heard({ t: "chat.on", chat: hello({ waiting: [{ with: ANN, id: "waited-0001", at: 1, text: "x", seal: "s" }] }) });
  assert.equal(all.all().length, 1);
  all.heard({ t: "chat.off" });
  assert.deepEqual([all.state.on, all.all().length, all.unread()], [false, 0, 0]);
});

test("only Portal's own pages are plain links, and what only looks like one is not", () => {
  const links = (text) => pieces(text).filter((one) => one.href);
  assert.deepEqual(
    links("portallauncher.com/join/abc. https://portallauncher.com/18/Robin").map((l) => [l.text, l.own]),
    [
      ["portallauncher.com/join/abc", true],
      ["https://portallauncher.com/18/Robin", true],
    ],
  );
  for (const trick of [
    "https://portallauncher.com@evil.example/x",
    "https://portallauncher.com.evil.example/",
    "http://portallauncher.com/join/abc",
    "https://portallauncher.com:8443/",
    "https://рortallauncher.com/",
  ])
    assert.equal(links(trick)[0].own, false, trick);
  assert.match(links("https://рortallauncher.com/")[0].host, /^xn--/);
  assert.deepEqual(links("javascript:alert(1) mailto:a@b.c file:///etc x.example"), []);
  assert.deepEqual(
    pieces("(see https://a.example/b_(c)), ok").map((one) => one.text),
    ["(see ", "https://a.example/b_(c)", "), ok"],
  );
  const whole = "a https://x.example/ b\nportallauncher.com/x";
  assert.equal(
    pieces(whole)
      .map((one) => one.text)
      .join(""),
    whole,
  );
});

test("a sign-in token is noticed before it is sent, and ordinary words are not", () => {
  for (const one of [
    "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTYifQ.sig",
    `ptl_${"a1".repeat(12)}`,
    "https://discord.com/api/webhooks/123/abc",
  ])
    assert.ok(looksSecret(`here: ${one}`), one);
  for (const one of [
    "see you at 8",
    "portallauncher.com/join/AbCdEf123456",
    "-123 64 8842",
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  ])
    assert.ok(!looksSecret(one), one);
});

test("a few emoji alone are shown large", () => {
  for (const one of ["😀", "👨‍👩‍👧 👍🏽", "🇩🇪", "❤️"]) assert.ok(onlyEmoji(one), one);
  for (const one of ["ok 😀", "12", "😀😀😀😀😀😀😀", ""]) assert.ok(!onlyEmoji(one), one);
  assert.match(messageId(), /^[\w-]{10,24}$/);
});
