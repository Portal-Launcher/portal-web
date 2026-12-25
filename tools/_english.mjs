// Finds English that was written into a script or a page instead of its word file (test/i18n.test.mjs). A script's
// texts are read out of its syntax tree, so what is a class, an id or a selector is told from what somebody reads by
// where it stands.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parsers } from "prettier/plugins/babel";
import { root } from "./_i18n.mjs";

// every class there is a style for, so "btn btn--sm" is not taken for two words
const css = join(root, "src/css"),
  CLASSES = new Set(
    readdirSync(css).flatMap((f) => [...readFileSync(join(css, f), "utf8").matchAll(/\.([a-z][\w-]*)/gi)].map((m) => m[1])),
  );
// what is set on an element and shown or read out: any letters in there are words
const SAID = new Set(["aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "title", "placeholder", "alt", "label"]);
const SHOWN = new Set(["textContent", "innerText", "ariaLabel", "title", "placeholder", "alt", "innerHTML"]);
// set on an element or handed over, and never read by anybody
const QUIET =
  /^(class|className|style|type|href|src|srcset|sizes|for|id|role|rel|target|method|credentials|headers|redirect|accept|inputmode|autocomplete|enterkeyhint|pattern|spellcheck|dir|lang|d|fill|viewBox|cssText|data-.*|aria-(?!label|desc|role|valuetext).*)$/;
const CALLS =
  /^(\$|\$\$|querySelector|querySelectorAll|closest|matches|createElement|createElementNS|getElementById|addEventListener|removeEventListener|Event|CustomEvent|add|remove|toggle|contains|getAttribute|removeAttribute|hasAttribute|toggleAttribute|getItem|setItem|removeItem|getContext|matchMedia|at|import|api|fetch|supports|animate|getPropertyValue|setProperty|warn|error|log|postMessage|open|includes|startsWith|endsWith|split|join|replaceAll|replace|DateTimeFormat|NumberFormat|t|plural)$/;
const letters = (s) => /\p{L}{2,}/u.test(s.replace(/%\d/g, ""));
/** Whether a text that stands somewhere nothing is known about looks like something a person reads. */
const reads = (s) => {
  const w = s.trim().split(/\s+/);
  if (!letters(s) || w.every((x) => CLASSES.has(x))) return false;
  if (/^(https?:|\/|#|\.|\[|--|[MmLlHhVvCcZz][\d.\s-])/.test(s.trim())) return false;
  return w.length > 1 ? /[a-z]{2,}[,.]? +[A-Za-z]|[A-Za-z]+[.!?]$/.test(s.trim()) : /^[A-Z][a-z]+[.,:!?]?$/.test(w[0]);
};
/** Texts left in a script: [{line, text}] */
export function inScript(code) {
  const found = [],
    called = (n) =>
      n.callee?.type === "MemberExpression" ? n.callee.property.name : (n.callee?.name ?? (n.callee?.type === "Import" ? "import" : ""));
  const note = (n, text, sure) => {
    if (sure ? letters(text) : reads(text)) found.push({ line: n.loc.start.line, text: text.trim() });
  };
  // sure: it is known to be shown, so a single small word counts too. quiet: it is known not to be
  const walk = (n, how) => {
    if (!n || typeof n.type !== "string") return;
    const all = (list, h) => list.forEach((x) => walk(x, h));
    switch (n.type) {
      case "StringLiteral":
        return how === "quiet" ? undefined : note(n, n.value, how === "sure");
      case "TemplateLiteral":
        if (how !== "quiet") {
          const text = n.quasis.map((q) => q.value.cooked).join("%1");
          // a style, an address or a class with something put in it
          if (how === "sure" ? letters(text) : / [a-z]|[a-z] /i.test(text) && reads(text)) found.push({ line: n.loc.start.line, text });
        }
        return all(n.expressions, how === "quiet" ? "quiet" : undefined);
      case "ImportDeclaration":
      case "ExportAllDeclaration":
      case "RegExpLiteral":
        return;
      case "ConditionalExpression":
        return (walk(n.test), walk(n.consequent, how), walk(n.alternate, how));
      case "LogicalExpression":
        return (walk(n.left, how), walk(n.right, how));
      case "BinaryExpression": {
        const h = /^[=!<>]|^in/.test(n.operator) ? "quiet" : how;
        return (walk(n.left, h), walk(n.right, h));
      }
      case "ObjectProperty": {
        const k = n.key.name ?? n.key.value ?? "";
        if (n.computed) walk(n.key);
        return walk(n.value, SAID.has(k) ? "sure" : QUIET.test(k) ? "quiet" : undefined);
      }
      case "AssignmentExpression": {
        const k = n.left.property?.name ?? "";
        walk(n.left);
        return walk(n.right, n.left.type === "MemberExpression" && SHOWN.has(k) ? "sure" : QUIET.test(k) ? "quiet" : undefined);
      }
      case "MemberExpression":
        return (walk(n.object), n.computed ? walk(n.property, "quiet") : undefined);
      case "SwitchCase":
        return (walk(n.test, "quiet"), all(n.consequent));
      case "NewExpression":
      case "CallExpression": {
        const name = called(n);
        walk(n.callee);
        // h(tag, attributes, ...what is in it)
        if (name === "h") return n.arguments.forEach((x, i) => walk(x, i === 0 ? "quiet" : i > 1 ? "sure" : undefined));
        if (name === "setAttribute") return walk(n.arguments[1], SAID.has(n.arguments[0].value) ? "sure" : "quiet");
        if (/^(append|prepend|replaceChildren|before|after)$/.test(name)) return all(n.arguments, "sure");
        return all(n.arguments, CALLS.test(name) && n.arguments[0]?.type !== "ArrowFunctionExpression" ? "quiet" : undefined);
      }
    }
    for (const [k, v] of Object.entries(n)) {
      if (k === "loc" || k === "comments" || k === "tokens" || /Comments$/.test(k)) continue;
      if (Array.isArray(v)) all(v.filter((x) => x?.type));
      else if (v?.type) walk(v);
    }
  };
  walk(parsers.babel.parse(code, {}).program);
  return found;
}
/** Texts left in a page or a partial, outside its {{t.…}}. */
export function inPage(html) {
  const said = html
      .replace(/\r/g, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\{\{[^}]*\}\}/g, "%1"),
    [head, body] = /^---$/m.test(said) ? said.replace(/^---\n/, "").split(/^---$/m) : ["", said],
    texts = [
      ...[...head.matchAll(/^(?:title|description|seo|lead): (.*)$/gm)].map((m) => m[1]),
      ...[...body.matchAll(/\b(?:aria-label|title|placeholder|alt|content)="([^"]*)"/g)].map((m) => m[1]),
      ...body
        .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, "")
        .replace(/<[^>]*>/g, "\n")
        .split("\n"),
    ];
  return texts.map((s) => s.trim()).filter(letters);
}
