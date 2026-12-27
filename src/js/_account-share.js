// A profile to give to somebody: its address, or a picture of it. The picture has what everybody may see and nothing else,
// and is drawn here, on this PC.
import { act } from "./_account-kit.js";
import { facts, h, hold, icon } from "./_dom.js";
import { t } from "./_say.js";
import x from "../icons/x.svg";
import copy from "../icons/copy.svg";
import link from "../icons/link.svg";
import download from "../icons/download.svg";
import { still } from "./_figure.js";
import { packs as lookUp } from "./_packs.js";
import { SCENES, hoursLong } from "./_life.js";
import { VALLEY, keyOf, sceneAt } from "./_scenes.js";
import { profileAt } from "./_number.js";

const W = 1200,
  H = 630;
const load = (src, from) =>
  new Promise((ok, no) => {
    const i = new Image();
    if (from) ((i.crossOrigin = "anonymous"), (i.referrerPolicy = "no-referrer"));
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
/** Fills the picture with `img`, as much of it as fits, from its middle. */
function cover(g, img) {
  const k = Math.max(W / img.width, H / img.height);
  g.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
}
/** Lines of at most `wide`, the last of `most` cut short. */
function lines(g, text, wide, most) {
  const out = [];
  for (const row of text.split("\n")) {
    let now = "";
    for (const word of row.split(" ")) {
      const next = now ? `${now} ${word}` : word;
      if (now && g.measureText(next).width > wide) (out.push(now), (now = word));
      else now = next;
    }
    out.push(now);
  }
  if (out.length > most) out[most - 1] = `${out[most - 1].replace(/[\s.,;:!?]+$/, "")}…`;
  return out.slice(0, most);
}
/** `p`: the profile as everybody sees it. */
async function draw(p, person) {
  const style = getComputedStyle(document.documentElement),
    display = style.getPropertyValue("--display"),
    sans = style.getPropertyValue("--sans");
  const canvas = h("canvas", { class: "card__me", width: W, height: H, role: "img", "aria-label": t("acc.share.alt", person.name) }),
    g = canvas.getContext("2d"),
    key = keyOf(p),
    shown = (p.packs ?? []).slice(0, 1),
    asked = [...new Set([key, ...shown.map((k) => k.key)])].filter((k) => k && !SCENES.includes(k)),
    [found, figure, logo] = await Promise.all([
      asked.length ? lookUp(asked) : new Map(),
      still(person.id, 620, 640),
      load("/static/logo-72.webp").catch(() => null),
      document.fonts.load(`400 120px ${display}`),
      document.fonts.load(`600 30px ${sans}`),
    ]);
  const pack = found.get(key),
    // a picture its site does not let pages draw with is left out, and Portal's own valley stands there
    back = SCENES.includes(key)
      ? await load(sceneAt(key))
      : await (pack?.picture ? load(pack.picture, true).catch(() => load(VALLEY())) : load(VALLEY()));
  cover(g, back);
  const dark = g.createLinearGradient(0, 0, W, 0);
  for (const [at, a] of [
    [0, 0.92],
    [0.42, 0.7],
    [0.72, 0.14],
    [1, 0],
  ])
    dark.addColorStop(at, `rgb(8 6 14 / ${a})`);
  g.fillStyle = dark;
  g.fillRect(0, 0, W, H);
  if (figure) g.drawImage(figure, W - 610, 10);
  const write = (text, font, y, color, left = 64) => {
    g.font = font;
    g.fillStyle = color;
    g.fillText(text, left, y);
  };
  g.textBaseline = "alphabetic";
  if (logo) g.drawImage(logo, 62, 50, 40, 40);
  write("portallauncher.com", `600 24px ${sans}`, 79, "#e2daf0", 116);
  // from the foot up, so what is missing leaves no hole
  let y = H - 64;
  const favourite = shown[0] && found.get(shown[0].key)?.title,
    below = facts(p.hours ? hoursLong(p.hours.total) : "", favourite);
  if (below) (write(below, `600 28px ${sans}`, y, "#f4f0fb"), (y -= 58));
  if (p.words) {
    g.font = `400 26px ${sans}`;
    const all = lines(g, p.words, 560, 2);
    for (const one of all.toReversed()) (write(one, g.font, y, "#e2daf0"), (y -= 38));
    y -= 14;
  }
  const as = facts(p.as, p.pronouns);
  if (as) (write(as, `600 32px ${sans}`, y, "#f4f0fb"), (y -= 52));
  let size = 132;
  g.font = `400 ${size}px ${display}`;
  size = Math.min(size, (size * 640) / g.measureText(person.name).width);
  write(person.name, `400 ${size}px ${display}`, y - 6, "#ffffff", 60);
  return canvas;
}
/** `person`: {id, name, number}. */
export const copyLink = async (person, note) => {
  await navigator.clipboard.writeText(location.origin + profileAt(person));
  note(t("acc.pro.copied"));
};
/** Their Portal ID on its own. It stands on nobody's page, only in the address, as on Steam. */
export const copyId = async (person, note) => {
  await navigator.clipboard.writeText(String(person.number));
  note(t("acc.pro.idCopied"));
};
/** The picture in a dialog, to save or copy. `open()`: the profile as everybody sees it. */
export async function picture({ person, open, note, back }) {
  const p = await open(),
    canvas = await draw(p.shown === false ? {} : p, person),
    blob = () => new Promise((ok) => canvas.toBlob(ok, "image/png"));
  const box = h(
    "dialog",
    { class: "ask card-box", "aria-labelledby": "card-h" },
    h(
      "button",
      { class: "btn btn--ghost btn--icon closer__x", type: "button", "aria-label": t("acc.c.close"), onclick: () => box.close() },
      icon(x),
    ),
    h("h2", { id: "card-h" }, t("acc.share.picture")),
    h("p", {}, t("acc.share.body")),
    canvas,
    h(
      "div",
      { class: "ask__go" },
      act(t("acc.share.link"), link, () => copyLink(person, note), "btn"),
      globalThis.ClipboardItem
        ? act(
            t("acc.share.copy"),
            copy,
            async () => {
              await navigator.clipboard.write([new ClipboardItem({ "image/png": blob() })]);
              note(t("acc.share.copied"));
            },
            "btn",
          )
        : null,
      act(
        t("acc.share.save"),
        download,
        async () => {
          const a = h("a", { href: URL.createObjectURL(await blob()), download: `${person.name}-portal.png` });
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
        },
        "btn btn--primary",
      ),
    ),
  );
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.addEventListener("close", () => {
    box.remove();
    back?.focus({ preventScroll: true });
  });
  document.body.append(box);
  box.showModal();
}
/** The Share button of your own page. */
export function share({ person, open, note, svg }) {
  const top = h("summary", { class: "btn" }, icon(svg), h("span", {}, t("acc.share.title"))),
    box = h(
      "details",
      { class: "more" },
      top,
      h(
        "div",
        { class: "more__menu" },
        item(t("acc.share.link"), link, async () => {
          box.open = false;
          await copyLink(person, note);
        }),
        item(t("acc.share.make"), download, async () => {
          box.open = false;
          try {
            await picture({ person, open, note, back: top });
          } catch (e) {
            note(e.message || t("acc.c.wrong"));
          }
        }),
      ),
    );
  return box;
}
const item = (label, svg, run) => {
  const b = h("button", { type: "button" }, icon(svg), label);
  b.addEventListener("click", hold(b, run));
  return b;
};
