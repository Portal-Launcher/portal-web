// Lets a test load the scripts of the pages as the English site has them, with the words in: the build does this with
// the words of each language (tools/_i18n.mjs, speak). Import this first, and the scripts after it with await import().
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { ENGLISH, catalog, speak } from "./_i18n.mjs";

const said = catalog().english.strings;
registerHooks({
  load(url, context, next) {
    // the build puts an icon in as its text; here it is only not in the way
    if (url.endsWith(".svg")) return { format: "module", source: 'export default "<svg></svg>"', shortCircuit: true };
    if (!/\/src\/js\/[^/]+\.js$/.test(url) || url.endsWith("/_say.js")) return next(url, context);
    const file = fileURLToPath(url);
    return { format: "module", source: speak(readFileSync(file, "utf8"), said, ENGLISH, file.split(/[\\/]/).pop()), shortCircuit: true };
  },
});
globalThis.LANG = ENGLISH.bcp47;
globalThis.AT = {};
