// The search box: what people type has to find the page they mean.
import test from "node:test";
import assert from "node:assert/strict";
import { norm, prep, score } from "../src/js/_find.js";

const pages = [
  {
    t: "Fix a crash",
    d: "What Portal does when the game crashes",
    k: "crashing, wont start, exit code",
    h: [["Find the mod that breaks it", "find"]],
    x: "The log says which mod failed.",
  },
  {
    t: "Appearance and language",
    d: "Themes, accent color and language",
    k: "theme, dark mode, colour",
    h: [["Accent color", "accent"]],
    x: "",
  },
  { t: "The wardrobe", d: "Skins and capes", k: "skin, cape", h: [["Wear a skin", "wear"]], x: "" },
  { t: "Questions and answers", d: "Short answers", k: "faq, refund, realms", h: [], x: "Is Portal free? Yes." },
  { t: "Trouble signing in", d: "When Portal cannot sign in", k: "login, log in, sign in", h: [], x: "" },
  { t: "Privacy", d: "What is stored, and where", k: "", h: [], x: "A crash report is never sent." },
].map(prep);
const find = (typed) => {
  const whole = norm(typed.trim()),
    words = whole.split(/\s+/).filter(Boolean);
  return pages
    .map((p) => [score(p, words, whole), p.t])
    .filter((x) => x[0])
    .sort((a, b) => b[0] - a[0])
    .map((x) => x[1]);
};

test("a word in a title wins over the same word in running text", () => assert.deepEqual(find("crash"), ["Fix a crash", "Privacy"]));
test("endings do not matter", () => {
  assert.equal(find("crashing")[0], "Fix a crash");
  assert.equal(find("skins")[0], "The wardrobe");
  assert.equal(find("crashes")[0], "Fix a crash");
});
test("British spellings find American pages", () => assert.equal(find("colour")[0], "Appearance and language"));
test("apostrophes do not matter", () => assert.equal(find("won't start")[0], "Fix a crash"));
test("a keyword that is the whole of what was typed goes to the top", () => {
  assert.equal(find("faq")[0], "Questions and answers");
  assert.equal(find("refund")[0], "Questions and answers");
});
test("login means sign in", () => assert.equal(find("login")[0], "Trouble signing in"));
test("every word has to be found", () => assert.deepEqual(find("crash wardrobe"), []));
test("nothing typed scores nothing", () => assert.equal(score(pages[0], [], ""), 0));
