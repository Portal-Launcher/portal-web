// Whose skin is asked of the service, how, and what a page is told when there is none.
import test from "node:test";
import assert from "node:assert/strict";
import "../tools/_spoken.mjs";

const id = (n) => n.toString(16).padStart(32, "0");
const HASH = "ab".repeat(32);
const asked = [];
let signedIn = "1",
  answer = () => ({});
globalThis.API = "/api";
globalThis.localStorage = { getItem: () => signedIn, setItem() {}, removeItem() {} };
globalThis.fetch = async (url) => {
  const ids = new URL(url, "https://portallauncher.com").searchParams.get("ids").split(",");
  asked.push(ids);
  const body = answer(ids);
  return new Response(JSON.stringify(body.error ? body : { skins: body }), {
    status: body.error ? 404 : 200,
    headers: { "content-type": "application/json" },
  });
};
const { idOf, wornBy } = await import("../src/js/_skins.js");

test("everybody on a page is asked about in one question, once, a hundred at most", async () => {
  answer = (ids) => Object.fromEntries(ids.map((one) => [one, { hash: HASH, slim: one === id(2) }]));
  const people = Array.from({ length: 130 }, (_, i) => ({ id: id(i + 1) }));
  const skins = await Promise.all([...people, people[0]].map(wornBy));
  assert.deepEqual(
    asked.map((ids) => ids.length),
    [100, 30],
  );
  assert.deepEqual([skins[0], skins[1], skins.at(-1)], [{ hash: HASH, slim: false }, { hash: HASH, slim: true }, skins[0]]);
  await wornBy({ id: `${id(1).slice(0, 8)}-${id(1).slice(8)}` });
  assert.equal(asked.length, 2, "the same player is not asked about again, however their ID is written");
});

test("a skin that came with the person, a page nobody is signed in on and what is no player ask nothing", async () => {
  asked.length = 0;
  assert.deepEqual(await wornBy({ id: id(900), skin: HASH, slim: true }), { hash: HASH, slim: true });
  assert.equal(await wornBy({ id: "nobody" }), null);
  assert.equal(await wornBy(null), null);
  signedIn = null;
  assert.equal(await wornBy({ id: id(901) }), null);
  signedIn = "1";
  assert.equal(idOf("../../x"), "");
  assert.equal(asked.length, 0);
});

test("no skin, one that is no picture's name and a service that does not know the question all say none", async () => {
  answer = (ids) => ({ [ids[0]]: { hash: "../x" } });
  assert.deepEqual(await Promise.all([wornBy({ id: id(910) }), wornBy({ id: id(911) })]), [null, null]);
  answer = () => ({ error: "not_found", message: "There is nothing here." });
  assert.equal(await wornBy({ id: id(912) }), null);
  answer = (ids) => ({ [ids[0]]: { hash: HASH, slim: false } });
  assert.deepEqual(await wornBy({ id: id(912) }), { hash: HASH, slim: false }, "what failed is asked again");
});

test("a picture that never comes counts as one that cannot be had, so nobody stays an empty square", async () => {
  const { pictureAt } = await import("../src/js/_skins.js");
  let how;
  globalThis.Image = class {
    set src(at) {
      if (at) setTimeout(() => (how === "comes" ? this.onload?.() : how === "gone" ? this.onerror?.() : null), 1);
    }
  };
  how = "comes";
  assert.ok(await pictureAt("https://textures.minecraft.net/texture/x", 40));
  how = "gone";
  await assert.rejects(pictureAt("https://textures.minecraft.net/texture/x", 40), /none/);
  how = "hangs";
  await assert.rejects(pictureAt("https://textures.minecraft.net/texture/x", 40), /late/);
  delete globalThis.Image;
});
