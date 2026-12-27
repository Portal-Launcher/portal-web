// Small helpers for the pages that are built in the browser. Text from other people is always
// set as text (textContent), never as HTML.
import { at, dated, mixed, plural, region, t } from "./_say.js";
export const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "style") e.style.cssText = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat().filter((x) => x != null && x !== false));
  return e;
}
// Markup is only ever this site's own (its icons, the search box), never text from somebody else, and it
// goes in through this one named policy. The site's Content-Security-Policy refuses any other way in.
const policy = globalThis.trustedTypes?.createPolicy("portal", { createHTML: (s) => s });
export const own = (s) => (policy ? policy.createHTML(s) : s);
// An icon from src/icons, which the build puts into the script as text.
export function icon(svg, cls = "") {
  const made = document.createElement("template");
  made.innerHTML = own(svg.replace("<svg", `<svg class="icon ${cls}" aria-hidden="true"`));
  return made.content.firstChild;
}
export function ago(ms, now = Date.now()) {
  const s = Math.max(0, (now - ms) / 1000),
    say = (n, unit) => new Intl.RelativeTimeFormat(region()).format(-Math.round(n), unit);
  if (s < 90) return t("acc.c.justNow");
  if (s < 3600) return say(s / 60, "minute");
  if (s < 86400 * 1.5) return say(s / 3600, "hour");
  if (s < 86400 * 30) return say(s / 86400, "day");
  return day(ms);
}
export const day = (ms) => dated(new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "long", year: "numeric" }));
export const clock = (ms) => new Date(ms).toLocaleString(region(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const count = (n) => Math.round(n).toLocaleString(region());
/** The letter that stands for a name where there is no picture of it: its first, past any sign or emoji before it. */
export const letterOf = (name) => name.match(/[\p{L}\p{N}]/u)?.[0] ?? [...name][0] ?? "?";
/** Short facts beside each other, "Fabric, 12 hours, changed today", without the ones that are not there. */
export const facts = (...list) =>
  list
    .flat()
    .filter(Boolean)
    .reduce((a, b) => (a ? t("acc.c.facts", a, b) : b), "");
// 5400 -> "1 h 30 min"
export function span(seconds) {
  const m = Math.round(seconds / 60);
  if (m < 60) return t("acc.c.min", m);
  const hrs = Math.floor(m / 60),
    rest = m % 60;
  return rest && hrs < 10 ? t("acc.c.hourMin", hrs, rest) : t("acc.c.hour", count(hrs));
}
export const LOADERS = { fabric: "Fabric", forge: "Forge", neoforge: "NeoForge", quilt: "Quilt", "": "Vanilla", vanilla: "Vanilla" };
export const loader = (l) => (Object.hasOwn(LOADERS, l ?? "") ? LOADERS[l] : l);

// While `run` is at work for a press on `el`, further presses do nothing: no request goes out twice.
export const hold =
  (el, run) =>
  async (...a) => {
    if (el.dataset.busy) return;
    el.dataset.busy = "1";
    el.setAttribute("aria-disabled", "true");
    try {
      return await run(...a);
    } finally {
      delete el.dataset.busy;
      el.removeAttribute("aria-disabled");
    }
  };
// Arrow keys, Home and End along a row of tabs. With `pick`, moving also selects; without it, a tab
// is only selected by its own press (Enter or Space), which matters where looking is written down.
export function tabKeys(tabs, pick) {
  tabs.forEach((tab, i) =>
    tab.addEventListener("keydown", (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      next.focus();
      pick?.(next);
    }),
  );
}

// A question in a dialog. Answers true or false. Escape, Cancel or a press outside it answer false.
// With `type`, the button only works once that text is typed (any case), under a label that says what to type.
// With `act`, saying yes runs it while the dialog stays open: the button says `busy`, and a failure is shown in
// the dialog, so it can be tried again or cancelled. The answer is true only once `act` has gone through.
// When it closes, the keyboard goes back to `back`, or to whatever had it, if that can still be seen.
// `aside` is a button of its own at the other end, such as Remove, and `cls` a class for the dialog.
let asked = 0;
export function ask({
  title,
  body,
  yes,
  no = t("acc.c.cancel"),
  danger = false,
  type = "",
  back = null,
  act = null,
  busy = "",
  cls = "",
  aside = null,
}) {
  return new Promise((done) => {
    const from = document.activeElement,
      n = ++asked;
    const field = type
      ? h("input", { type: "text", class: "field", id: `ask-type-${n}`, autocomplete: "off", spellcheck: "false", autocapitalize: "off" })
      : null;
    const go = h("button", { class: `btn ${danger ? "btn--danger" : "btn--primary"}`, value: "yes", disabled: !!type }, yes);
    const stop = h("button", { class: "btn", type: "button", onclick: () => box.close("no") }, no);
    const said = h("p", { class: "note-line is-bad ask__note", role: "alert" });
    const box = h(
      "dialog",
      { class: `ask ${cls}`, "aria-labelledby": `ask-title-${n}`, "aria-describedby": `ask-body-${n}` },
      h(
        "form",
        { method: "dialog" },
        h("h2", { id: `ask-title-${n}` }, title),
        h("div", { class: "ask__body", id: `ask-body-${n}` }, ...[body].flat().map((b) => (typeof b === "string" ? h("p", {}, b) : b))),
        field &&
          h("label", { class: "ask__label", for: field.id }, ...mixed(t("acc.c.typeIt"), h("strong", { class: "as-written" }, type))),
        field,
        act && said,
        h("div", { class: "ask__go" }, aside, stop, go),
      ),
    );
    field?.addEventListener("input", () => {
      go.disabled = field.value.trim().toLowerCase() !== type.toLowerCase();
      said.textContent = "";
    });
    let working = false;
    if (act)
      box.querySelector("form").addEventListener("submit", async (e) => {
        e.preventDefault();
        if (working || go.disabled) return;
        working = true;
        go.setAttribute("aria-disabled", "true");
        stop.disabled = true;
        if (busy) go.textContent = busy;
        said.textContent = "";
        try {
          await act();
          box.close("yes");
        } catch (err) {
          said.textContent = err?.message || t("acc.c.notWorked");
          go.textContent = yes;
          go.removeAttribute("aria-disabled");
          stop.disabled = false;
          working = false;
        }
      });
    // the keyboard stays inside: past the last control it comes round to the first, and back
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && working) e.preventDefault();
      if (e.key !== "Tab") return;
      const all = $$("input, button, a[href]", box).filter((x) => !x.disabled && x.getClientRects().length);
      const first = all[0],
        last = all.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    box.addEventListener("cancel", (e) => working && e.preventDefault());
    box.addEventListener("close", () => {
      box.remove();
      const to = [back, from].find((e) => e?.isConnected && e.getClientRects().length);
      to?.focus({ preventScroll: true });
      done(box.returnValue === "yes");
    });
    box.addEventListener("click", (e) => e.target === box && !working && box.close("no"));
    document.body.append(box);
    box.showModal();
  });
}

// A page that cannot load at all says so and offers to try again. The promise never settles, so the page's script stops there.
export function stuck(e) {
  const title = h("h1", { class: "display display--m", tabindex: "-1" }, t("acc.c.away"));
  queueMicrotask(() => title.focus({ preventScroll: true }));
  $("main").replaceChildren(
    h(
      "div",
      { class: "wrap stuck", role: "alert" },
      title,
      h("p", { class: "lead" }, e?.message || t("acc.c.wrong")),
      h("p", {}, h("button", { class: "btn btn--primary btn--lg", type: "button", onclick: () => location.reload() }, t("acc.c.again"))),
      h("p", {}, h("a", { class: "link", href: "/status", hreflang: "en" }, t("acc.c.seeStatus"))),
    ),
  );
  return new Promise(() => {});
}
// A box whose contents could not be fetched: the reason, and a button that fetches again.
export const failed = (e, again) =>
  h(
    "p",
    { class: "empty", role: "alert" },
    e.message,
    " ",
    ...mixed(
      t("acc.c.againOr"),
      h("button", { class: "link", type: "button", onclick: again }, t("acc.c.again")),
      h("a", { class: "link", href: "/status", hreflang: "en" }, t("acc.c.checkStatus")),
    ),
  );

// The Sign out button. Leaves only when the service confirms; otherwise says so, and offers to try again.
// `to` is where it goes after: the home page, or the sign-in page to sign straight back in.
export async function leave(signOut, to = "/") {
  while (!(await signOut()))
    if (
      !(await ask({
        title: t("acc.out.still"),
        body: t("acc.out.stillBody"),
        yes: t("acc.c.again"),
        no: t("acc.out.stay"),
      }))
    )
      return;
  location.href = at(to);
}
