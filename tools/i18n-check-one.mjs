// Checks one translated page or article against its English: node tools/i18n-check-one.mjs <english> <translation>
// It says what the translation lost or added (template tags, links, HTML tags, headings) and whether its head is right.
import { readFileSync } from "node:fs";
import { WORDS, compare, fingerprint, parts } from "./_i18n.mjs";

const [en, tr] = process.argv.slice(2).map((f) => readFileSync(f, "utf8").replace(/\r/g, ""));
const [enHead, enBody] = parts(en),
  [trHead, trBody] = parts(tr);
const out = compare(enBody, trBody, enHead, trHead).problems;
// The privacy page's translations open with a note that the English version is the one that applies; the build lifts
// it out of the body, so it is not counted here.
const tags = (s) =>
  [...s.replace(/\s*<p class="legal-note">[^]*?<\/p>/, "").matchAll(/<\/?([a-zA-Z][\w-]*)/g)]
    .map((m) => m[0])
    .sort()
    .join(" ");
if (tags(enBody) !== tags(trBody)) out.push("its HTML tags are not the English's (a tag was lost, added or changed)");
if (trHead.source !== fingerprint(en)) out.push(`its source: line should be ${fingerprint(en)}`);
for (const k of Object.keys(enHead))
  if (!WORDS.includes(k) && enHead[k] !== trHead[k]) out.push(`its head line ${k}: should be copied as it is`);
for (const k of WORDS) if (k in enHead && !trHead[k]) out.push(`its head has no ${k}: line`);
if (enHead.go && enHead.go.split("|")[0] !== trHead.go?.split("|")[0])
  out.push("its go: line should keep the English's address before the |");
console.log(out.length ? out.map((o) => "- " + o).join("\n") : "Sound.");
process.exitCode = out.length ? 1 : 0;
