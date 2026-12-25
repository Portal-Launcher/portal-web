// Making a collection: its name and text, what is in it, its cover and who may change it, with the launcher's own look of
// it beside them. The curators' area on the account page and the admin page use this same editor.
import { ago, ask, h, hold, icon } from "./_dom.js";
import { mixed, plural, t } from "./_say.js";
import { act, note as noteOn } from "./_account-kit.js";
import { pic } from "./_packs.js";
import { KIND, KINDS, coverAt, iconOf, keyOf, known, learn, nameOf, of, opened, painted, poster } from "./_poster.js";
import { sorting } from "./_sort.js";
import upload from "../icons/image.svg";
import plus from "../icons/plus.svg";
import gone from "../icons/trash-2.svg";
import x from "../icons/x.svg";

const COVER = { width: 1280, least: 640, most: 190 * 1024 };
/** What there is to say about where a collection stands: [words, whether that is good or bad news]. */
export const stands = (one) =>
  one.off
    ? [t("acc.col.off"), "tag--bad"]
    : one.hidden
      ? [t("acc.col.hidden"), "tag--bad"]
      : !one.out
        ? [t("acc.col.draft"), ""]
        : one.week
          ? [t("acc.col.thisWeek"), "tag--live"]
          : [t("acc.col.published"), "tag--live"];
export const standing = (one) => h("span", { class: `tag ${stands(one)[1]}`.trim() }, stands(one)[0]);

// Changes that were not saved, kept while another part of the page is open. Leaving the page altogether asks first.
// One for each collection, so that starting another loses nothing.
const unsaved = new Map();
const keptAs = (base, id) => `${base}:${id || "new"}`;
/** What is typed for this one and not saved yet, or null. "" is a new one. */
export const notSaved = (base, id) => unsaved.get(keptAs(base, id))?.now ?? null;
addEventListener("beforeunload", (e) => unsaved.size && e.preventDefault());

const labelled = (label, input, more) => h("label", { class: "cur__field" }, h("span", {}, label, more), input);
const textField = (tag, value, props) => {
  const e = h(tag, { class: tag === "textarea" ? "field cur__text" : "field", autocomplete: "off", ...props });
  e.value = value ?? "";
  return e;
};
/** How many letters are left, once few are. */
const counting = (field, most) => {
  const left = h("small", { class: "cur__left" }),
    show = () => (left.textContent = most - field.value.length <= 30 ? t("acc.col.left", most - field.value.length) : "");
  field.addEventListener("input", show);
  show();
  return left;
};
const select = (label, options, value) => {
  const e = h("select", { class: "field", "aria-label": label }, ...options.map(([k, name]) => h("option", { value: k }, name)));
  e.value = value;
  return e;
};

const NONE = {
  "": (q, site) => t("acc.col.none", q, site),
  modpack: (q, site) => t("acc.col.noneModpack", q, site),
  mod: (q, site) => t("acc.col.noneMod", q, site),
  resourcepack: (q, site) => t("acc.col.noneResourcepack", q, site),
  shader: (q, site) => t("acc.col.noneShader", q, site),
  datapack: (q, site) => t("acc.col.noneDatapack", q, site),
};
/** Searching Modrinth and CurseForge, all kinds or one. `there(one)`: whether it is in already; `add(one)` puts it in. */
export function finder({ call, base, kind, there, add }) {
  const site = select(
      t("acc.col.site"),
      [
        ["modrinth", "Modrinth"],
        ["curseforge", "CurseForge"],
      ],
      "modrinth",
    ),
    only = select(t("acc.col.kind"), [["", t("acc.col.allKinds")], ...Object.entries(KINDS)], kind),
    box = textField("input", "", {
      type: "search",
      maxlength: 200,
      spellcheck: "false",
      placeholder: t("acc.col.find"),
      "aria-label": t("acc.col.findSay"),
    }),
    out = h("div", { class: "cur__hits", role: "status" });
  let turn = 0,
    wait = 0;
  const line = (one) => {
    const b = h("button", { class: "btn btn--sm", type: "button" });
    const show = () => {
      const has = there(one);
      b.replaceChildren(...(has ? [t("acc.col.added")] : [icon(plus), t("acc.col.add")]));
      b.disabled = has;
      b.setAttribute("aria-label", has ? t("acc.col.addedIt", one.title) : t("acc.col.addIt", one.title));
    };
    b.addEventListener("click", () => {
      add(one);
      show();
      box.focus();
    });
    show();
    return h(
      "div",
      { class: "cur__hit" },
      iconOf(one),
      h(
        "div",
        {},
        h("strong", {}, one.title),
        h(
          "small",
          {},
          KIND[one.kind]
            ? one.maker
              ? t("acc.col.kindBy", KIND[one.kind], one.maker)
              : KIND[one.kind]
            : one.maker && t("acc.col.byMaker", one.maker),
        ),
        one.line ? h("p", {}, one.line) : null,
      ),
      b,
    );
  };
  const look = async (from = 0) => {
    const my = ++turn,
      q = box.value.trim();
    if (!q) return out.replaceChildren();
    if (!from) out.replaceChildren(h("p", { class: "empty" }, t("acc.col.searching")));
    try {
      const got = await call(
        `${base}/projects/find?q=${encodeURIComponent(q)}&site=${site.value}${only.value ? `&kind=${only.value}` : ""}${from ? `&from=${from}` : ""}`,
      );
      if (my !== turn) return;
      learn(got.projects);
      const more = got.next ? act(t("acc.c.showMore"), null, () => (more.remove(), look(got.next))) : "";
      if (from) return out.append(...got.projects.map(line), more);
      out.replaceChildren(
        ...(got.projects.length
          ? got.projects.map(line)
          : [h("p", { class: "empty" }, NONE[only.value](q, site.value === "modrinth" ? "Modrinth" : "CurseForge"))]),
        more,
      );
    } catch (e) {
      if (my === turn)
        out.replaceChildren(
          h(
            "p",
            { class: "note-line is-bad" },
            e.message,
            " ",
            act(t("acc.c.again"), null, () => look(from), "link"),
          ),
        );
    }
  };
  const soon = () => {
    clearTimeout(wait);
    wait = setTimeout(look, 300);
  };
  box.addEventListener("input", soon);
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    clearTimeout(wait);
    look();
  });
  site.addEventListener("change", () => look());
  only.addEventListener("change", () => look());
  return { el: h("div", { class: "cur__find" }, h("div", { class: "cur__ask" }, box, site, only), out), again: () => look() };
}

/** Lets somebody choose which part of their picture is the cover, and answers it as a JPEG the service takes. */
async function cropped(file) {
  let picture;
  try {
    picture = await createImageBitmap(file);
  } catch {
    throw new Error(t("acc.cover.notOne"));
  }
  const wide = picture.width / picture.height > 16 / 9,
    [w, h_] = wide ? [(picture.height * 16) / 9, picture.height] : [picture.width, (picture.width * 9) / 16];
  if (w < COVER.least) throw new Error(t("acc.cover.small", COVER.least, 360));
  const canvas = h("canvas", { class: "cur__crop", role: "img", "aria-label": t("acc.cover.asCover") });
  canvas.width = Math.round(Math.min(COVER.width, w));
  canvas.height = Math.round((canvas.width * 9) / 16);
  const spare = wide ? picture.width - w : picture.height - h_,
    slide = h("input", { type: "range", min: 0, max: 1000, value: 500, "aria-label": t("acc.cover.part") }),
    brush = canvas.getContext("2d");
  const draw = () => {
    const at = (spare * slide.value) / 1000;
    brush.drawImage(picture, wide ? at : 0, wide ? 0 : at, w, h_, 0, 0, canvas.width, canvas.height);
  };
  draw();
  slide.addEventListener("input", draw);
  // or by dragging the picture itself
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    let was = wide ? e.clientX : e.clientY;
    const to = (e) => {
      const now = wide ? e.clientX : e.clientY,
        size = wide ? canvas.clientWidth / w : canvas.clientHeight / h_;
      if (spare > 0) slide.value = Number(slide.value) - ((now - was) / size / spare) * 1000;
      was = now;
      draw();
    };
    canvas.addEventListener("pointermove", to);
    for (const end of ["pointerup", "pointercancel"])
      canvas.addEventListener(end, () => canvas.removeEventListener("pointermove", to), { once: true });
  });
  let made = null;
  const yes = await ask({
    title: t("acc.cover.yours"),
    body: [canvas, spare > 8 ? h("label", { class: "cur__slide" }, h("span", {}, t("acc.cover.drag")), slide) : null].filter(Boolean),
    yes: t("acc.cover.use"),
    act: async () => {
      for (let q = 0.9; q > 0.3; q -= 0.1) {
        made = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", q));
        if (made && made.size <= COVER.most) return;
      }
      throw new Error(t("acc.cover.big"));
    },
  });
  picture.close();
  return yes ? made : null;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const draftOf = (one) => ({
  kind: one.kind,
  title: one.title,
  text: one.text,
  cover: one.cover.split("?")[0],
  items: one.items.map(({ site, id, kind, line }) => ({ site, id, kind, line })),
});

/**
 * One collection, open for changes. `one`: what the service says of it, or null for a new one. `base`: "" for a curator,
 * "/admin" for an admin. `me`: whoever is here. `curators()`: everybody with the badge. `at(id)`: it has an address of
 * its own now. `named(title)`: it is called so now. `done(words)`: it is gone. `reload()`: reads it again.
 */
export function editor({ call, base, one, me, curators, at, named = () => {}, done, reload }) {
  const admin = base !== "";
  const blank = () => ({
    id: "",
    kind: "modpack",
    title: "",
    text: "",
    cover: "",
    items: [],
    out: false,
    own: true,
    edit: true,
    editors: [],
    by: admin ? null : { id: me.id, name: me.name },
  });
  one ??= blank();
  learn(one.items.filter((it) => it.title).map(({ line, kind, ...it }) => it));
  let before = draftOf(one);
  const kept = notSaved(base, one.id);
  const now = structuredClone(kept ?? before);
  // the version these changes were made to: somebody else may have saved another since
  let version = kept ? unsaved.get(keptAs(base, one.id)).version : one.changed;
  const box = h("div", { class: "cur" }),
    said = h("p", { class: "note-line", role: "status" });
  const say = (text, kind = "") => noteOn(said, text, kind);

  // ---- how it looks in the launcher ----
  let view = "poster";
  const look = h("div", { class: "cur__shown" });
  const views = h("div", { class: "yeartabs", role: "group", "aria-label": t("acc.col.preview") });
  for (const [key, name] of [
    ["poster", t("acc.col.onDiscover")],
    ["opened", t("acc.col.opened")],
  ]) {
    const b = h("button", { type: "button", "aria-pressed": String(key === view) }, name);
    b.addEventListener("click", () => {
      view = key;
      for (const o of views.children) o.setAttribute("aria-pressed", String(o === b));
      show();
    });
    views.append(b);
  }
  let frame = 0;
  const show = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const shown = { ...now, id: one.id, cover: signed(now.cover), by: one.by };
      // until a cover is chosen it does not look as if one were; a published one without shows what launchers show
      if (!now.cover && !one.out) shown.cover = painted(one);
      const fresh = view === "poster" ? poster(shown, { large: true }) : opened(shown);
      // a picture that is there already stays, and does not fade in again with every letter
      const there = [...look.querySelectorAll("img")];
      for (const img of fresh.querySelectorAll("img")) {
        const i = there.findIndex((old) => old.src === img.src);
        if (i >= 0) img.replaceWith(there.splice(i, 1)[0]);
      }
      look.replaceChildren(fresh);
    });
  };
  // a cover that is not out yet is only shown with the address the service gave for it
  const seen = new Map();
  const signed = (cover) => seen.get(cover) ?? cover;
  if (one.cover) seen.set(one.cover.split("?")[0], one.cover);

  async function discard() {
    const sure = await ask({
      title: t("acc.col.discard"),
      body: t("acc.col.discardBody"),
      yes: t("acc.col.discardYes"),
      danger: true,
    });
    if (!sure) return;
    forget();
    if (one.id) reload();
    else done("");
  }
  // refused, because somebody else saved it: theirs may still be the one to give up
  async function mineInstead() {
    const sure = await ask({
      title: t("acc.col.replace"),
      body: t("acc.col.replaceBody"),
      yes: t("acc.col.replaceYes"),
      danger: true,
      act: async () => (version = (await call(`${base}/collections/${one.id}`)).collection.changed),
    });
    if (sure) save.click();
  }
  // back at something that was left without saving
  let left = !!kept;
  const remind = () => {
    if (said.querySelector(".link")) return;
    say(version === one.changed ? t("acc.col.unsaved") : t("acc.col.meanwhile"));
    said.append(" ", act(version === one.changed ? t("acc.col.discardThem") : t("acc.col.newest"), null, discard, "link"));
  };
  const forget = () => unsaved.delete(keptAs(base, one.id));
  const changed = () => {
    const is = !same(now, before);
    if (is) unsaved.set(keptAs(base, one.id), { now: structuredClone(now), version });
    else forget();
    save.disabled = !is;
    if (is) left ? remind() : say("");
    show();
  };

  // ---- the words ----
  const title = textField("input", now.title, { maxlength: 80, placeholder: t("acc.col.titleEg") }),
    text = textField("textarea", now.text, { maxlength: 400, rows: 3, placeholder: t("acc.col.textEg") }),
    kind = select(t("acc.col.page"), Object.entries(KINDS), now.kind);
  title.addEventListener("input", () => ((now.title = title.value), changed()));
  text.addEventListener("input", () => ((now.text = text.value), changed()));
  kind.addEventListener("change", () => ((now.kind = kind.value), changed()));

  // ---- what is in it ----
  const rows = h("ol", { class: "cur__items" }),
    few = h("p", { class: "cur__few" });
  const wrap = h("div", {}, rows);
  const grip = sorting({ list: rows, all: now.items, name: nameOf, done: () => changed() });
  const row = (it) => {
    // as long as a note may be, it is seen whole
    const line = textField("textarea", it.line, {
      class: "field cur__note",
      rows: 1,
      maxlength: 140,
      placeholder: t("acc.col.noteEg"),
      "aria-label": t("acc.col.note", nameOf(it)),
    });
    line.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
    line.addEventListener("input", () => ((it.line = line.value), changed()));
    const li = h("li", { class: "cur__item", "data-key": keyOf(it) });
    const off = h(
      "button",
      {
        class: "btn btn--icon btn--sm btn--ghost",
        type: "button",
        title: t("acc.c.remove"),
        "aria-label": t("acc.c.removeIt", nameOf(it)),
      },
      icon(x),
    );
    off.addEventListener("click", () => {
      const i = now.items.indexOf(it);
      now.items.splice(i, 1);
      li.remove();
      (rows.children[i] ?? rows.lastElementChild)?.querySelector(".grip")?.focus();
      listed();
    });
    li.append(
      grip(it, li),
      iconOf(it),
      h("div", { class: "cur__one" }, h("strong", {}, nameOf(it)), h("small", {}, KIND[it.kind]), line),
      off,
    );
    return li;
  };
  const count = () => (
    (many.textContent = now.items.length ? plural("acc.col.nAdded", now.items.length) : ""),
    (few.textContent = !now.items.length
      ? t("acc.col.addThree")
      : now.items.length < 3
        ? plural("acc.col.addMore", 3 - now.items.length)
        : t("acc.col.upTo", now.items.length, 40))
  );
  const many = h("small", { class: "cur__many", role: "status" });
  const listed = () => {
    count();
    drawCovers();
    find.again();
    changed();
  };
  const find = finder({
    call,
    base,
    kind: "",
    there: (it) => now.items.some((has) => keyOf(has) === keyOf(it)),
    add(it) {
      if (now.items.length >= 40) return void say(plural("acc.err.items", 40), "bad");
      // the first thing in it says what it is a collection of, until somebody says otherwise
      if (!now.items.length && !one.id && !kind.dataset.set) kind.value = now.kind = it.kind;
      const has = { site: it.site, id: it.id, kind: it.kind, line: "" };
      now.items.push(has);
      rows.append(row(has));
      count();
      drawCovers();
      changed();
      // a search does not say what pictures there are
      pictures().then(() => (drawCovers(), show()));
    },
  });
  kind.addEventListener("change", () => (kind.dataset.set = "1"));

  // ---- its cover ----
  const covers = h("div", { class: "cur__covers", role: "group", "aria-label": t("acc.cover.title") });
  let all = false;
  const put = h("input", { type: "file", accept: "image/*", hidden: true });
  const choose = (cover) => {
    now.cover = cover;
    drawCovers();
    changed();
  };
  const picturesOf = (it) => {
    const { pictures, picture, small } = of(it);
    return pictures?.length ? pictures : picture ? [{ full: picture, small: small || picture }] : [];
  };
  const drawCovers = () => {
    const found = now.items.flatMap((it) => picturesOf(it).map((p) => ({ ...p, name: nameOf(it) }))),
      list = found.filter((p, i) => found.findIndex((o) => o.full === p.full) === i),
      own = now.cover && !list.some((p) => p.full === now.cover);
    const shown = all ? list : list.slice(0, 12);
    if (!all && !own && now.cover && !shown.some((p) => p.full === now.cover))
      shown[shown.length - 1] = list.find((p) => p.full === now.cover);
    const tile = (src, on, label, run) => {
      const b = h(
        "button",
        { type: "button", class: "cur__cover", "aria-pressed": String(on), "aria-label": label, title: label },
        pic(src),
      );
      b.addEventListener("click", run);
      return b;
    };
    const had = covers.contains(document.activeElement);
    covers.replaceChildren(
      ...(own ? [tile(coverAt(signed(now.cover)), true, t("acc.cover.has"), () => {})] : []),
      ...shown.map((p) => tile(p.small, p.full === now.cover, t("acc.cover.of", p.name), () => choose(p.full))),
      ...(list.length > shown.length ? [act(t("acc.cover.all", list.length), null, () => ((all = true), drawCovers()), "link")] : []),
    );
    if (!covers.childElementCount && now.items.length && now.items.every((it) => of(it).pictures))
      covers.append(h("p", {}, t("acc.cover.none")));
    if (had) covers.querySelector('[aria-pressed="true"]')?.focus();
  };
  const up = act(t("acc.cover.upload"), upload, () => put.click());
  put.addEventListener("change", async () => {
    const file = put.files[0];
    put.value = "";
    if (!file) return;
    say("");
    try {
      const made = await cropped(file);
      if (!made) return;
      // it belongs to a collection, so there has to be one
      if (!one.id) await store();
      say(t("acc.cover.uploading"));
      const { cover } = await call(`${base}/collections/${one.id}/cover`, { method: "POST", body: made });
      say("");
      choose(cover);
    } catch (e) {
      say(e.message, "bad");
    }
  });

  // ---- who may change it ----
  const editors = h("div", { class: "cur__who" });
  const drawEditors = async () => {
    if (!one.own) return;
    if (!one.id) return editors.replaceChildren(h("p", { class: "muted" }, t("acc.col.saveFirst")));
    const has = one.editors ?? [];
    const everybody = (await curators().catch(() => [])).filter(
      (p) => p.id !== one.by?.id && !has.some((e) => e.id === p.id) && (admin || p.id !== me.id),
    );
    const change = async (method, id) => {
      try {
        const got = await call(`${base}/collections/${one.id}/editors/${id}`, { method });
        one.editors = got.collection.editors;
        await drawEditors();
      } catch (e) {
        say(e.message, "bad");
      }
    };
    const pick = select(
      t("acc.c.badge.guide"),
      [["", everybody.length ? t("acc.col.choose") : t("acc.col.noCurators")], ...everybody.map((p) => [p.id, p.name])],
      "",
    );
    pick.disabled = !everybody.length;
    pick.addEventListener("change", () => pick.value && change("PUT", pick.value));
    editors.replaceChildren(
      ...(has.length
        ? [
            h(
              "ul",
              { class: "cur__people" },
              ...has.map((p) =>
                h(
                  "li",
                  {},
                  h("span", { class: "as-written" }, p.name || t("acc.col.somebody")),
                  act(
                    t("acc.c.remove"),
                    null,
                    () => change("DELETE", p.id),
                    "btn btn--sm btn--ghost",
                    t("acc.c.removeIt", p.name || t("acc.col.somebody")),
                  ),
                ),
              ),
            ),
          ]
        : []),
      pick,
    );
  };

  // ---- whose it is, for an admin ----
  const maker = h("div", { class: "cur__who" });
  const drawMaker = async () => {
    if (!admin || !one.id) return;
    const everybody = await curators().catch(() => []);
    const list = [["", "Portal"], ...everybody.map((p) => [p.id, p.name])];
    if (one.by && !everybody.some((p) => p.id === one.by.id)) list.push([one.by.id, one.by.name || t("acc.col.noCuratorNow")]);
    const pick = select(t("acc.col.madeBy"), list, one.by?.id ?? "");
    pick.addEventListener("change", async () => {
      const name = pick.selectedOptions[0].textContent;
      const yes = await ask({
        title: t("acc.col.give", name),
        body: pick.value ? t("acc.col.giveBody") : t("acc.col.givePortal"),
        yes: t("acc.col.giveYes"),
        act: () => call(`/admin/collections/${one.id}/maker`, { method: "PUT", body: { to: pick.value } }),
      });
      if (yes) reload();
      else pick.value = one.by?.id ?? "";
    });
    maker.replaceChildren(pick);
  };

  // ---- saving ----
  const save = h("button", { class: "btn", type: "button" }, t("acc.c.save")),
    out = h("button", { class: "btn btn--primary", type: "button" }),
    drop = act(t("acc.c.delete"), gone, () => remove(), "btn btn--ghost"),
    where = h("span", {});
  const has = (got, stored = false) => {
    const name = one.id;
    if (stored) left = false;
    if (stored || version === one.changed) version = got.collection.changed;
    if (!name) forget();
    one = got.collection;
    if (one.cover) seen.set(one.cover.split("?")[0], one.cover);
    before = draftOf(one);
    named(one.title || t("acc.col.noName"));
    if (same(now, before)) forget();
    if (!name) at(one.id);
    state();
  };
  const store = async () => {
    // what is typed while it is on its way stays unsaved
    const sent = structuredClone(now);
    has(
      await call(one.id ? `${base}/collections/${one.id}` : `${base}/collections`, {
        method: one.id ? "PUT" : "POST",
        body: { ...sent, changed: version },
      }),
      true,
    );
    // the service trims words: what it kept is what is shown
    if (same(sent, now))
      for (const key of ["title", "text"])
        ((now[key] = before[key]),
          key === "title"
            ? title.value !== before.title && (title.value = before.title)
            : text.value !== before.text && (text.value = before.text));
    changed();
  };
  const failed = (e) => {
    say(e.message, "bad");
    if (e.code === "changed_meanwhile")
      said.append(
        h(
          "span",
          { class: "cur__ways" },
          act(t("acc.col.newest"), null, discard, "link"),
          " ",
          act(t("acc.col.mineInstead"), null, mineInstead, "link"),
        ),
      );
  };
  save.addEventListener(
    "click",
    hold(save, async () => {
      try {
        const fresh = !one.id;
        await store();
        say(fresh ? t("acc.col.savedDraft") : one.out ? t("acc.col.savedOut") : t("acc.c.saved"), "good");
        if (fresh) (drawEditors(), drawMaker());
      } catch (e) {
        failed(e);
      }
    }),
  );
  out.addEventListener(
    "click",
    hold(out, async () => {
      try {
        if (one.out) {
          const sure = await ask({
            title: t("acc.col.unpublishAsk", one.title),
            body: t("acc.col.unpublishBody"),
            yes: t("acc.col.unpublish"),
            act: async () => has(await call(`${base}/collections/${one.id}/out`, { method: "PUT", body: { out: false } })),
          });
          return void (sure && say(t("acc.col.unpublished"), "good"));
        }
        if (!now.title.trim()) return (say(t("acc.err.noTitle"), "bad"), title.focus());
        if (now.items.length < 3) return (say(t("acc.col.needsThree"), "bad"), find.el.querySelector("input").focus());
        // the first picture of a mod is seldom one for a cover, so somebody chooses it. With no picture there, Portal paints one
        const answered = now.cover || (await pictures());
        drawCovers();
        const choice = covers.querySelector(".cur__cover");
        if (!now.cover && choice) return (say(t("acc.cover.first"), "bad"), choice.focus());
        if (!answered) return say(t("acc.cover.notLoaded"), "bad");
        if (!same(now, before) || !one.id) await store();
        const sure = await ask({
          title: t("acc.col.publishAsk", one.title),
          body: !one.by ? t("acc.col.publishBody") : one.by.id === me.id ? t("acc.col.publishMine") : t("acc.col.publishTheirs"),
          yes: t("acc.col.publish"),
          act: async () => has(await call(`${base}/collections/${one.id}/out`, { method: "PUT", body: { out: true } })),
        });
        if (sure) say(t("acc.col.isOut"), "good");
        drawEditors();
      } catch (e) {
        failed(e);
      }
    }),
  );
  async function remove() {
    if (!one.id) return (forget(), done(""));
    const sure = await ask({
      title: one.title ? t("acc.col.deleteIt", one.title) : t("acc.col.deleteThis"),
      body: t("acc.col.deleteBody"),
      yes: t("acc.c.delete"),
      danger: true,
      act: () => call(`${base}/collections/${one.id}`, { method: "DELETE" }),
    });
    if (sure) (forget(), done(one.title ? t("acc.col.deleted", one.title) : t("acc.col.deletedThis")));
  }
  const state = () => {
    out.textContent = one.out ? t("acc.col.unpublish") : t("acc.col.publish");
    out.className = one.out ? "btn btn--ghost" : "btn btn--primary";
    save.className = one.out ? "btn btn--primary" : "btn";
    out.hidden = !one.own || (!admin && !!one.off);
    drop.hidden = !one.own || !one.id;
    where.replaceChildren(standing(one), one.changed ? h("small", {}, t("acc.col.changedAt", ago(one.changed))) : "");
  };

  const part = (name, about, ...kids) =>
    h("section", { class: "cur__part" }, h("h2", {}, ...[name].flat()), about ? h("p", {}, about) : null, ...kids);
  rows.append(...now.items.map(row));
  box.append(
    h(
      "div",
      { class: "cur__form" },
      h("div", { class: "cur__where" }, where),
      one.off && !admin ? h("p", { class: "cur__warn" }, t("acc.col.offBody")) : null,
      one.hidden && !admin ? h("p", { class: "cur__warn" }, t("acc.col.hiddenBody")) : null,
      !one.own && !one.off && !one.hidden && one.by
        ? h("p", { class: "cur__warn" }, ...mixed(t("acc.col.theirs"), h("b", { class: "as-written" }, one.by.name)))
        : null,
      labelled(t("acc.col.name"), title, counting(title, 80)),
      labelled(t("acc.col.text"), text, counting(text, 400)),
      part([t("acc.col.projects"), many], t("acc.col.projectsBody"), find.el, wrap, few, labelled(t("acc.col.page"), kind)),
      part(t("acc.cover.title"), t("acc.cover.body"), covers, h("div", { class: "cur__up" }, up, put)),
      one.own
        ? part(t("acc.col.who"), !admin ? t("acc.col.whoYou") : one.by ? t("acc.col.whoMaker") : t("acc.col.whoAdmins"), editors)
        : null,
      admin && one.id ? part(t("acc.col.madeBy"), null, maker) : null,
    ),
    h(
      "aside",
      { class: "cur__look", "aria-label": t("acc.col.preview") },
      h("div", { class: "cur__views" }, h("h2", {}, t("acc.col.inLauncher")), views),
      look,
    ),
    h("div", { class: "cur__bar" }, drop, said, save, out),
  );
  state();
  count();
  drawCovers();
  drawEditors();
  drawMaker();
  changed();
  if (kept) remind();
  // names, icons and pictures for what came without
  Promise.all([known(now.items), pictures()]).then(() => {
    rows.replaceChildren(...now.items.map(row));
    drawCovers();
    show();
  });
  /** Asks for the pictures of what came without. False: nobody answered. */
  async function pictures() {
    const missing = now.items.filter((it) => !of(it).pictures).map(keyOf);
    if (!missing.length) return true;
    const got = await call(`${base}/projects/look?ids=${missing.join(",")}`).catch(() => null);
    if (got) learn(got.projects.map(({ kind, line, ...it }) => it));
    return !!got;
  }
  return box;
}
