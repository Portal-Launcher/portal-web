// Making a collection: its name and text, what is in it, its cover and who may change it, with the launcher's own look of
// it beside them. The curators' area on the account page and the admin page use this same editor.
import { ago, ask, h, hold, icon } from "./_dom.js";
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
    ? ["Taken down by Portal's team", "tag--bad"]
    : one.hidden
      ? ["Hidden while reports are looked at", "tag--bad"]
      : !one.out
        ? ["Draft", ""]
        : one.week
          ? ["On Discover this week", "tag--live"]
          : ["Published", "tag--live"];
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
    show = () => (left.textContent = most - field.value.length <= 30 ? `${most - field.value.length} left` : "");
  field.addEventListener("input", show);
  show();
  return left;
};
const select = (label, options, value) => {
  const e = h("select", { class: "field", "aria-label": label }, ...options.map(([k, name]) => h("option", { value: k }, name)));
  e.value = value;
  return e;
};

/** Searching Modrinth and CurseForge, all kinds or one. `there(one)`: whether it is in already; `add(one)` puts it in. */
export function finder({ call, base, kind, there, add }) {
  const site = select(
      "Site",
      [
        ["modrinth", "Modrinth"],
        ["curseforge", "CurseForge"],
      ],
      "modrinth",
    ),
    only = select("Kind", [["", "All kinds"], ...Object.entries(KINDS)], kind),
    box = textField("input", "", {
      type: "search",
      maxlength: 200,
      spellcheck: "false",
      placeholder: "Search by name, or paste an address",
      "aria-label": "Search for a project",
    }),
    out = h("div", { class: "cur__hits", role: "status" });
  let turn = 0,
    wait = 0;
  const line = (one) => {
    const b = h("button", { class: "btn btn--sm", type: "button" });
    const show = () => {
      const has = there(one);
      b.replaceChildren(...(has ? ["Added"] : [icon(plus), "Add"]));
      b.disabled = has;
      b.setAttribute("aria-label", `${has ? "Added" : "Add"} ${one.title}`);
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
        h("small", {}, [KIND[one.kind], one.maker && `by ${one.maker}`].filter(Boolean).join(" ")),
        one.line ? h("p", {}, one.line) : null,
      ),
      b,
    );
  };
  const look = async (from = 0) => {
    const t = ++turn,
      q = box.value.trim();
    if (!q) return out.replaceChildren();
    if (!from) out.replaceChildren(h("p", { class: "empty" }, "Searching"));
    try {
      const got = await call(
        `${base}/projects/find?q=${encodeURIComponent(q)}&site=${site.value}${only.value ? `&kind=${only.value}` : ""}${from ? `&from=${from}` : ""}`,
      );
      if (t !== turn) return;
      learn(got.projects);
      const more = got.next ? act("Show more", null, () => (more.remove(), look(got.next))) : "";
      if (from) return out.append(...got.projects.map(line), more);
      out.replaceChildren(
        ...(got.projects.length
          ? got.projects.map(line)
          : [
              h(
                "p",
                { class: "empty" },
                `Nothing called "${q}"${only.value ? ` among ${KINDS[only.value].toLowerCase()}` : ""} on ${site.value === "modrinth" ? "Modrinth" : "CurseForge"}.`,
              ),
            ]),
        more,
      );
    } catch (e) {
      if (t === turn)
        out.replaceChildren(
          h(
            "p",
            { class: "note-line is-bad" },
            e.message,
            " ",
            act("Try again", null, () => look(from), "link"),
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
    throw new Error("That file is not a picture this browser can open.");
  }
  const wide = picture.width / picture.height > 16 / 9,
    [w, h_] = wide ? [(picture.height * 16) / 9, picture.height] : [picture.width, (picture.width * 9) / 16];
  if (w < COVER.least) throw new Error(`That picture is too small. It needs to be ${COVER.least} by 360 pixels or larger.`);
  const canvas = h("canvas", { class: "cur__crop", role: "img", "aria-label": "Your picture as a cover" });
  canvas.width = Math.round(Math.min(COVER.width, w));
  canvas.height = Math.round((canvas.width * 9) / 16);
  const spare = wide ? picture.width - w : picture.height - h_,
    slide = h("input", { type: "range", min: 0, max: 1000, value: 500, "aria-label": "Which part of it shows" }),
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
    title: "Your cover",
    body: [
      canvas,
      spare > 8 ? h("label", { class: "cur__slide" }, h("span", {}, "Drag the picture to choose which part shows."), slide) : null,
    ].filter(Boolean),
    yes: "Use it",
    act: async () => {
      for (let q = 0.9; q > 0.3; q -= 0.1) {
        made = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", q));
        if (made && made.size <= COVER.most) return;
      }
      throw new Error("That picture could not be made small enough. Try another one.");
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
  const views = h("div", { class: "yeartabs", role: "group", "aria-label": "Preview" });
  for (const [key, name] of [
    ["poster", "On Discover"],
    ["opened", "Opened"],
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
      title: "Discard your changes?",
      body: "What you typed here and did not save is lost.",
      yes: "Discard",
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
      title: "Save yours instead?",
      body: "What somebody else saved after you started is replaced by what you have here.",
      yes: "Save mine",
      danger: true,
      act: async () => (version = (await call(`${base}/collections/${one.id}`)).collection.changed),
    });
    if (sure) save.click();
  }
  // back at something that was left without saving
  let left = !!kept;
  const remind = () => {
    if (said.querySelector(".link")) return;
    say(version === one.changed ? "You have changes here that are not saved." : "Somebody else changed this since you typed here.");
    said.append(" ", act(version === one.changed ? "Discard them" : "Open the newest version", null, discard, "link"));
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
  const title = textField("input", now.title, { maxlength: 80, placeholder: "Slow days" }),
    text = textField("textarea", now.text, { maxlength: 400, rows: 3, placeholder: "What these have in common" }),
    kind = select("Discover page", Object.entries(KINDS), now.kind);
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
      placeholder: "Why it is in here",
      "aria-label": `Note for ${nameOf(it)}`,
    });
    line.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
    line.addEventListener("input", () => ((it.line = line.value), changed()));
    const li = h("li", { class: "cur__item", "data-key": keyOf(it) });
    const off = h(
      "button",
      { class: "btn btn--icon btn--sm btn--ghost", type: "button", title: "Remove", "aria-label": `Remove ${nameOf(it)}` },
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
    (many.textContent = now.items.length ? `${now.items.length} added` : ""),
    (few.textContent = !now.items.length
      ? "Nothing in it yet. Search above and add at least three."
      : now.items.length < 3
        ? `${3 - now.items.length} more and it can be published.`
        : `${now.items.length} of up to 40. The first ones show on the cover.`)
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
      if (now.items.length >= 40) return void say("A collection holds up to 40 projects.", "bad");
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
  const covers = h("div", { class: "cur__covers", role: "group", "aria-label": "Cover" });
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
      ...(own ? [tile(coverAt(signed(now.cover)), true, "The cover it has", () => {})] : []),
      ...shown.map((p) => tile(p.small, p.full === now.cover, `A picture of ${p.name}`, () => choose(p.full))),
      ...(list.length > shown.length ? [act(`Show all ${list.length}`, null, () => ((all = true), drawCovers()), "link")] : []),
    );
    if (!covers.childElementCount && now.items.length && now.items.every((it) => of(it).pictures))
      covers.append(h("p", {}, "These projects have no pictures. Portal shows one of its own until you upload yours."));
    if (had) covers.querySelector('[aria-pressed="true"]')?.focus();
  };
  const up = act("Upload a picture", upload, () => put.click());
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
      say("Uploading");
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
    if (!one.id) return editors.replaceChildren(h("p", { class: "muted" }, "Save it first, then you can let other curators change it."));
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
      "Curator",
      [["", everybody.length ? "Choose a curator" : "Nobody else is a curator yet"], ...everybody.map((p) => [p.id, p.name])],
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
                  h("span", { class: "as-written" }, p.name || "Somebody"),
                  act("Remove", null, () => change("DELETE", p.id), "btn btn--sm btn--ghost", p.name),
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
    if (one.by && !everybody.some((p) => p.id === one.by.id)) list.push([one.by.id, one.by.name || "Somebody who is no curator now"]);
    const pick = select("Made by", list, one.by?.id ?? "");
    pick.addEventListener("change", async () => {
      const name = pick.selectedOptions[0].textContent;
      const yes = await ask({
        title: `Give this collection to ${name}?`,
        body: pick.value
          ? "Their name stands on it, and they can change, publish and delete it. This is written to the log."
          : "It becomes one of Portal's own, and only admins can change it. This is written to the log.",
        yes: "Give it",
        act: () => call(`/admin/collections/${one.id}/maker`, { method: "PUT", body: { to: pick.value } }),
      });
      if (yes) reload();
      else pick.value = one.by?.id ?? "";
    });
    maker.replaceChildren(pick);
  };

  // ---- saving ----
  const save = h("button", { class: "btn", type: "button" }, "Save"),
    out = h("button", { class: "btn btn--primary", type: "button" }),
    drop = act("Delete", gone, () => remove(), "btn btn--ghost"),
    where = h("span", {});
  const has = (got, stored = false) => {
    const name = one.id;
    if (stored) left = false;
    if (stored || version === one.changed) version = got.collection.changed;
    if (!name) forget();
    one = got.collection;
    if (one.cover) seen.set(one.cover.split("?")[0], one.cover);
    before = draftOf(one);
    named(one.title || "No name yet");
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
          act("Open the newest version", null, discard, "link"),
          " ",
          act("Save mine instead", null, mineInstead, "link"),
        ),
      );
  };
  save.addEventListener(
    "click",
    hold(save, async () => {
      try {
        const fresh = !one.id;
        await store();
        say(fresh ? "Saved as a draft." : one.out ? "Saved. Launchers show it within a day." : "Saved.", "good");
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
            title: `Unpublish "${one.title}"?`,
            body: "It becomes a draft again. You can publish it again at any time. Launchers may show it until tomorrow.",
            yes: "Unpublish",
            act: async () => has(await call(`${base}/collections/${one.id}/out`, { method: "PUT", body: { out: false } })),
          });
          return void (sure && say("It is a draft again.", "good"));
        }
        if (!now.title.trim()) return (say("Give it a name first.", "bad"), title.focus());
        if (now.items.length < 3) return (say("It needs at least three projects.", "bad"), find.el.querySelector("input").focus());
        // the first picture of a mod is seldom one for a cover, so somebody chooses it. With no picture there, Portal paints one
        const answered = now.cover || (await pictures());
        drawCovers();
        const choice = covers.querySelector(".cur__cover");
        if (!now.cover && choice) return (say("Choose a cover first.", "bad"), choice.focus());
        if (!answered) return say("The pictures did not load. Try again, or upload your own.", "bad");
        if (!same(now, before) || !one.id) await store();
        const sure = await ask({
          title: `Publish "${one.title}"?`,
          body: one.by
            ? `Everybody can see it, with ${one.by.id === me.id ? "your" : "its maker's"} Minecraft name and a link to ${one.by.id === me.id ? "your" : "their"} profile. Discover picks new collections every week, so its turn will come.`
            : "Everybody can see it. Discover picks new collections every week, so its turn will come.",
          yes: "Publish",
          act: async () => has(await call(`${base}/collections/${one.id}/out`, { method: "PUT", body: { out: true } })),
        });
        if (sure) say("It is published.", "good");
        drawEditors();
      } catch (e) {
        failed(e);
      }
    }),
  );
  async function remove() {
    if (!one.id) return (forget(), done(""));
    const sure = await ask({
      title: one.title ? `Delete "${one.title}"?` : "Delete this collection?",
      body: "It goes for good, with its cover and its notes.",
      yes: "Delete",
      danger: true,
      act: () => call(`${base}/collections/${one.id}`, { method: "DELETE" }),
    });
    if (sure) (forget(), done(`${one.title || "The collection"} is deleted.`));
  }
  const state = () => {
    out.textContent = one.out ? "Unpublish" : "Publish";
    out.className = one.out ? "btn btn--ghost" : "btn btn--primary";
    save.className = one.out ? "btn btn--primary" : "btn";
    out.hidden = !one.own || (!admin && !!one.off);
    drop.hidden = !one.own || !one.id;
    where.replaceChildren(standing(one), one.changed ? h("small", {}, `Changed ${ago(one.changed)}`) : "");
  };

  const part = (name, about, ...kids) =>
    h("section", { class: "cur__part" }, h("h2", {}, ...[name].flat()), about ? h("p", {}, about) : null, ...kids);
  rows.append(...now.items.map(row));
  box.append(
    h(
      "div",
      { class: "cur__form" },
      h("div", { class: "cur__where" }, where),
      one.off && !admin
        ? h(
            "p",
            { class: "cur__warn" },
            "Portal's team took this one down. You can still read it. Only they can let it be published again.",
          )
        : null,
      one.hidden && !admin
        ? h("p", { class: "cur__warn" }, "Several people reported it, so it is hidden until Portal's team has looked.")
        : null,
      !one.own && !one.off && !one.hidden && one.by
        ? h(
            "p",
            { class: "cur__warn" },
            h("b", { class: "as-written" }, one.by.name),
            "'s collection. You can change it. Only they can publish or delete it.",
          )
        : null,
      labelled("Name", title, counting(title, 80)),
      labelled("What it is about", text, counting(text, 400)),
      part(
        ["Projects", many],
        "Mods, modpacks, resource packs, shaders and data packs, mixed if you like. Drag them into order.",
        find.el,
        wrap,
        few,
        labelled("Discover page", kind),
      ),
      part("Cover", "Choose a picture from one of its projects, or upload your own.", covers, h("div", { class: "cur__up" }, up, put)),
      one.own
        ? part(
            "Who can edit it",
            `${admin ? (one.by ? "Its maker, admins" : "Admins") : "You"} and the curators you add. Only ${admin ? (one.by ? "its maker and admins" : "admins") : "you"} can publish or delete it.`,
            editors,
          )
        : null,
      admin && one.id ? part("Made by", null, maker) : null,
    ),
    h(
      "aside",
      { class: "cur__look", "aria-label": "Preview" },
      h("div", { class: "cur__views" }, h("h2", {}, "In the launcher"), views),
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
