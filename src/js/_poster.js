// A collection the way the launcher draws it (StoreCollection.qml, StorePlace.qml): a picture with its name, what it is
// about and the first of what is in it. What the launcher finds out by itself, a missing cover and the names of projects
// that came without one, is asked of Modrinth here.
import { facts, h, letterOf } from "./_dom.js";
import { packs, pic } from "./_packs.js";
import { mixed, plural, t } from "./_say.js";

export const KINDS = {
  modpack: t("acc.c.kinds.modpack"),
  mod: t("acc.c.kinds.mod"),
  resourcepack: t("acc.c.kinds.resourcepack"),
  shader: t("acc.c.kinds.shader"),
  datapack: t("acc.c.kinds.datapack"),
};
export const KIND = {
  modpack: t("acc.c.kind.modpack"),
  mod: t("acc.c.kind.mod"),
  resourcepack: t("acc.c.kind.resourcepack"),
  shader: t("acc.c.kind.shader"),
  datapack: t("acc.c.kind.datapack"),
};
const AMOUNT = {
  modpack: (n) => plural("acc.c.n.modpack", n),
  mod: (n) => plural("acc.c.n.mod", n),
  resourcepack: (n) => plural("acc.c.n.resourcepack", n),
  shader: (n) => plural("acc.c.n.shader", n),
  datapack: (n) => plural("acc.c.n.datapack", n),
  "": (n) => plural("acc.c.n.project", n),
};
export const keyOf = (one) => `${one.site ?? "modrinth"}:${one.id}`;
const amount = (n, kind) => (Object.hasOwn(AMOUNT, kind ?? "") ? AMOUNT[kind ?? ""] : AMOUNT[""])(n);
/** "7 modpacks", "4 mods, 1 shader", or "7 projects" where there are more kinds or not all are known. As the launcher says it. */
export const countIn = (items) => {
  const of = {};
  for (const one of items) of[one.kind] = (of[one.kind] ?? 0) + 1;
  const kinds = Object.keys(of).sort((a, b) => of[b] - of[a]);
  return kinds.length && kinds.length < 3 ? facts(kinds.map((kind) => amount(of[kind], kind))) : amount(items.length);
};
/** The same for one of a list, which comes with the first of what is in it. */
export const countOf = (one) =>
  one.first.length === one.count ? countIn(one.first) : amount(one.count, one.mixed ? "" : (one.first[0]?.kind ?? one.kind));

// what is known of projects, by "site:id"
const told = new Map();
export const learn = (list) => {
  for (const one of list) told.set(keyOf(one), { ...told.get(keyOf(one)), ...one });
};
export const of = (one) => ({ ...one, ...told.get(keyOf(one)) });
export const nameOf = (one) => of(one).title || (one.site === "curseforge" ? t("acc.c.curseforge", one.id) : one.id);
/** Asks Modrinth for names, icons and a picture of these, whatever is missing. */
export async function known(items) {
  const ask = [...new Set(items.filter((one) => (one.site ?? "modrinth") === "modrinth" && !told.get(keyOf(one))?.asked).map(keyOf))];
  for (let i = 0; i < ask.length; i += 100)
    for (const [key, one] of await packs(ask.slice(i, i + 100)))
      if (one.title)
        told.set(key, { title: one.title, icon: one.icon, picture: one.picture, small: one.small, ...told.get(key), asked: true });
}
/** Where a cover is: one that was put up is the service's own, any other is on Modrinth or CurseForge. */
export const coverAt = (cover) => (cover?.startsWith("/covers/") ? API + cover : (cover ?? ""));

export const iconOf = (one, cls = "") => {
  const it = of(one),
    box = h("span", { class: `picon ${cls}`.trim() }, h("b", { "aria-hidden": "true" }, letterOf(nameOf(one))));
  if (it.icon) box.append(pic(it.icon, "", { eager: true }));
  return box;
};
// Portal's own paintings, for a collection with no picture in it. Which one stays the same for the same collection.
const SCENES = ["meadow-noon", "river-dusk", "snow-peaks", "cherry-spring", "village-evening", "hollow-woods", "brass-works", "red-canyon"];
export const painted = (one) => {
  const file = `${SCENES[[...String(one.id || "new")].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % SCENES.length]}-s.avif`;
  return `/scenes/${file}?v=${FILES.scenes?.[file] ?? ""}`;
};
/** The picture that stands for it: the cover somebody chose, else the first picture of something in it. */
export const pictureOf = (one, items = one.items ?? one.first ?? []) => {
  if (one.cover) return coverAt(one.cover);
  for (const it of items) {
    const has = of(it);
    const src = has.pictures?.[0]?.full || has.picture;
    if (src) return src;
  }
  return painted(one);
};
function shade(one, eager = true) {
  const box = h("span", { class: "poster__pic" }),
    src = pictureOf(one);
  if (src) box.append(pic(src, "", { eager }));
  return box;
}
/** The same for a small place: Modrinth's small one of it, where it is known. */
export const smallOf = (one) => {
  const src = pictureOf(one);
  for (const it of one.items ?? one.first ?? []) {
    const has = of(it);
    if (has.picture === src && has.small) return has.small;
    const same = has.pictures?.find((p) => p.full === src);
    if (same) return same.small;
  }
  return src;
};
/** As it stands on Discover. `tag`, `props`: what the poster is, a link or nothing to press. */
export function poster(one, { tag = "div", props = {}, large = false, by = true, note = null } = {}) {
  const first = (one.items ?? one.first ?? []).slice(0, large ? 6 : 4);
  const count = one.items ? countIn(one.items) : countOf(one);
  return h(
    tag,
    { ...props, class: `poster${large ? " poster--large" : ""}` },
    // in a long list they are fetched when they come near
    shade(one, large),
    note,
    h(
      "span",
      { class: "poster__say" },
      h("strong", { dir: "auto" }, one.title || t("acc.col.noName")),
      one.text ? h("span", { class: "poster__text", dir: "auto" }, one.text) : null,
      by && one.by?.name
        ? h("span", { class: "poster__by" }, ...mixed(t("acc.col.pickedBy"), h("b", { class: "as-written" }, one.by.name)))
        : null,
      h("span", { class: "poster__in" }, ...first.map((it) => iconOf(it)), h("span", {}, count)),
    ),
  );
}
/** Opened: its picture across the top, and everything in it with its line. */
export function opened(one, { link = null } = {}) {
  const items = one.items ?? [];
  return h(
    "div",
    { class: "opened" },
    h(
      "div",
      { class: "opened__top" },
      shade(one),
      h(
        "div",
        { class: "opened__say" },
        h("strong", { dir: "auto" }, one.title || t("acc.col.noName")),
        one.text ? h("p", { dir: "auto" }, one.text) : null,
        one.by?.name
          ? h(
              "p",
              { class: "poster__by" },
              ...mixed(t("acc.col.pickedBy"), link ? link(one.by) : h("b", { class: "as-written" }, one.by.name)),
            )
          : null,
      ),
    ),
    items.length
      ? h(
          "ul",
          { class: "opened__all" },
          ...items.map((it) => {
            const has = of(it),
              src = has.pictures?.[0]?.small || has.small || has.picture,
              href =
                it.site === "curseforge"
                  ? `https://www.curseforge.com/projects/${encodeURIComponent(it.id)}`
                  : `https://modrinth.com/project/${encodeURIComponent(it.id)}`;
            return h(
              "li",
              {},
              h("span", { class: `opened__pic${src ? "" : " is-ours"}` }, pic(src || painted(it))),
              h(
                "span",
                { class: "opened__one" },
                iconOf(it),
                h(
                  "span",
                  {},
                  link ? h("a", { href, target: "_blank", rel: "noopener noreferrer" }, nameOf(it)) : h("strong", {}, nameOf(it)),
                  h("small", {}, it.kind === one.kind ? null : KIND[it.kind]),
                ),
              ),
              it.line ? h("p", { dir: "auto" }, it.line) : null,
            );
          }),
        )
      : h("p", { class: "empty" }, t("acc.col.emptyYet")),
  );
}
