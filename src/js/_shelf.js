// The admin page's Discover section: what the owner puts on Discover's front page by hand, what rises tomorrow, the
// reviews somebody reported, and who may answer reviews as a maker. Everything else on that page makes itself.
import { $, $$, ago, ask, clock, count, h, hold, icon } from "./_dom.js";
import { choose, parts } from "./_admin-kit.js";
import { face } from "./_face.js";
import down from "../icons/arrow-down.svg";
import up from "../icons/arrow-up.svg";
import gone from "../icons/trash-2.svg";

const KINDS = { modpack: "Modpacks", mod: "Mods", resourcepack: "Resource packs", shader: "Shaders", datapack: "Data packs" };
// The collections that are part of the launcher (launcher/discover/FrontPicks.cpp), so one can be taken off the page.
const OWN = {
  modpack: {
    "slow-days": "Slow days",
    "one-story": "One story to follow",
    gears: "Gears and rails",
    "lights-off": "Leave the light on",
    "still-minecraft": "Still Minecraft",
  },
  mod: {
    "bigger-world": "A world worth walking",
    "at-home": "Make it a home",
    "sound-and-air": "Close your eyes",
    company: "Better company",
  },
  shader: { "light-touch": "Pretty on a small PC", moods: "Another mood" },
  resourcepack: { "same-but-new": "The same, and somehow new", alive: "Everything moves" },
  datapack: { "no-mods": "A new world without a mod" },
};
const ANSWERS = { 3: "Loved it", 2: "Liked it", 1: "Not for me" };
const WHYS = {
  rude: "Rude or hateful",
  person: "About a person, not the project",
  spam: "Advertising or nonsense",
  untrue: "Has not played it",
  other: "Something else",
};
const DONE = { kept: "Kept", cleared: "Words removed", removed: "Review removed", muted: "Writer muted" };

let call, changed, badge, body;
let kind = "modpack",
  view = "page",
  what = "waiting",
  items = [],
  state = {};
// what this page has been told about projects, by "site:id"
const told = new Map();
const keyOf = (one) => `${one.site ?? "modrinth"}:${one.id}`;
const learn = (list) => {
  for (const one of list) told.set(keyOf(one), one);
};
const nameOf = (one) => told.get(keyOf(one))?.title ?? (one.site === "curseforge" ? `CurseForge project ${one.id}` : one.id);
const fresh = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

// titles for IDs that were chosen before, in one question for each hundred
async function name(list) {
  const ids = [
    ...new Set(list.filter((one) => (one.site ?? "modrinth") === "modrinth" && !told.get(keyOf(one))?.pictures).map((one) => one.id)),
  ];
  for (let i = 0; i < ids.length; i += 100)
    try {
      learn((await call(`/admin/discover/find?ids=${ids.slice(i, i + 100).join(",")}`)).projects);
    } catch {
      return; // the IDs are shown instead
    }
}
export const button = (text, run, more = {}) => {
  const b = h("button", { class: "btn btn--sm", type: "button", ...more }, text);
  b.addEventListener("click", hold(b, run));
  return b;
};
const small = (svg, label, run, more = {}) => {
  const b = h(
    "button",
    { class: "btn btn--icon btn--sm btn--quiet", type: "button", "aria-label": label, title: label, ...more },
    icon(svg),
  );
  b.addEventListener("click", hold(b, run));
  return b;
};
// a label over its field
export const field = (label, input) => h("label", { class: "pick__field" }, h("span", {}, label), input);
export const input = (value, more = {}) => {
  const e = h("input", { class: "field", autocomplete: "off", ...more });
  e.value = value ?? "";
  return e;
};
const dates = (one) => {
  const from = input(one.from, { type: "date" }),
    to = input(one.to, { type: "date" });
  return { from, to, row: h("div", { class: "pick__dates" }, field("From (empty: now)", from), field("Until (empty: it stays)", to)) };
};
function when(one) {
  const now = today();
  if (one.to && one.to < now) return ["Over", "tag"];
  if (one.from && one.from > now) return [`From ${one.from}`, "tag"];
  return [one.to ? `Out until ${one.to}` : "Out now", "tag tag--live"];
}
const picture = (one) => {
  const src = told.get(keyOf(one))?.icon ?? one.icon;
  return src && /^https:\/\/[\w.-]*\.?modrinth\.com\//.test(src)
    ? h("img", { class: "pick__icon", src, alt: "", width: 40, height: 40, loading: "lazy", referrerpolicy: "no-referrer" })
    : h("span", { class: "pick__icon", "aria-hidden": "true" });
};

// A search that hands over a project: a name, an address on Modrinth, or a CurseForge project's number.
// What `taken` knows is there already is shown, and not offered twice.
function finder(label, choose, only = "", taken = () => false) {
  const box = input("", {
      type: "search",
      maxlength: 120,
      spellcheck: "false",
      placeholder: only === "modrinth" ? "Name or Modrinth address" : "Name, Modrinth address or CurseForge number",
      "aria-label": label,
    }),
    out = h("div", { class: "pick__found", role: "status" });
  let turn = 0,
    wait = 0;
  const look = async () => {
    const t = ++turn,
      typed = box.value.trim();
    if (!typed) return out.replaceChildren();
    let list = [];
    try {
      list = (await call(`/admin/discover/find?kind=${kind}&q=${encodeURIComponent(typed)}`)).projects;
    } catch {
      return;
    }
    if (t !== turn) return;
    if (/^\d{3,10}$/.test(typed) && only !== "modrinth")
      list.push({
        site: "curseforge",
        id: typed,
        title: `CurseForge project ${typed}`,
        line: "Its number, from About Project on its page",
      });
    learn(list);
    out.replaceChildren(
      ...(list.length
        ? list.map((one) =>
            h(
              "div",
              { class: "pick__hit" },
              picture(one),
              h(
                "span",
                {},
                h("strong", {}, one.title),
                h(
                  "small",
                  {},
                  [one.makerName && `by ${one.makerName}`, one.downloads && `${count(one.downloads)} downloads`]
                    .filter(Boolean)
                    .join(", ") || one.line,
                ),
              ),
              taken(one)
                ? h("span", { class: "tag" }, "Chosen")
                : button("Choose", async () => {
                    const onward = await choose(one);
                    box.value = "";
                    out.replaceChildren();
                    // `choose` may have moved on to another field by itself
                    if (!onward) box.focus();
                  }),
            ),
          )
        : [h("p", { class: "empty" }, "Nothing by that name.")]),
    );
  };
  box.addEventListener("input", () => {
    clearTimeout(wait);
    wait = setTimeout(look, 300);
  });
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    clearTimeout(wait);
    look();
  });
  return h("div", { class: "pick__find" }, box, out);
}

const put = async (type, id, body) => {
  await call(`/admin/discover/${kind}/${type}/${id}`, { method: "PUT", body });
  changed();
  await page();
};
const drop = async (type, id) => {
  await call(`/admin/discover/${kind}/${type}/${id}`, { method: "DELETE" });
  changed();
  await page();
};
// the order they stand in: two buttons beside each line
const order = (type, list, one) => {
  const at = list.indexOf(one),
    title = type === "lead" ? nameOf(one.body) : one.body.title;
  const move = (by) => async () => {
    const ids = list.map((it) => it.id);
    ids.splice(at + by, 0, ids.splice(at, 1)[0]);
    try {
      await call(`/admin/discover/${kind}/${type}`, { method: "PUT", body: { ids } });
    } catch {
      return;
    }
    changed();
    await page();
    // the keyboard stays with the line that moved
    const there = $$(`[data-item="${type}:${one.id}"] .pick__order button:not(:disabled)`);
    (there.find((b) => b.dataset.by === String(by)) ?? there[0])?.focus();
  };
  return h(
    "div",
    { class: "pick__order" },
    small(up, `Move ${title} up`, move(-1), { disabled: at === 0, "data-by": "-1" }),
    small(down, `Move ${title} down`, move(1), { disabled: at === list.length - 1, "data-by": "1" }),
  );
};
const of = (type) => items.filter((one) => one.kind === kind && one.what === type);
// one choice as a line that opens for the rest
function choice(one, title, pictured, body, isNew = false) {
  const [text, cls] = isNew ? ["Not saved yet", "tag"] : when(one);
  return h(
    "details",
    { class: "inst", open: isNew },
    h("summary", {}, pictured, h("strong", {}, title), h("span", { class: cls }, text)),
    h("div", { class: "inst__body pick__form" }, ...body),
  );
}
const said = () => h("p", { class: "note-line is-bad", role: "alert" });

// ---- picked for the top ----
function leadCard() {
  const list = h("div", { class: "insts" }),
    all = of("lead");
  const ordered = (one) =>
    h("div", { class: "pick__row", "data-item": `lead:${one.id}` }, row(one), all.length > 1 ? order("lead", all, one) : null);
  const row = (one, isNew) => {
    const line = input(one.body.line, { maxlength: 140, placeholder: "Why this one, in a few words" }),
      d = dates(one),
      wrong = said();
    return choice(
      one,
      nameOf(one.body),
      picture(one.body),
      [
        field("The line above its name", line),
        d.row,
        wrong,
        h(
          "div",
          { class: "card__go" },
          button(
            "Save",
            () =>
              put("lead", one.id, { ...one.body, line: line.value, from: d.from.value, to: d.to.value }).catch(
                (e) => (wrong.textContent = e.message),
              ),
            { class: "btn btn--sm btn--primary" },
          ),
          button(isNew ? "Never mind" : "Take down", () => (isNew ? page() : drop("lead", one.id).catch(() => {}))),
        ),
      ],
      isNew,
    );
  };
  list.replaceChildren(
    ...(all.length
      ? all.map(ordered)
      : [h("p", { class: "empty" }, "Nothing chosen. The five places fill themselves from what is rising, new and loved.")]),
  );
  return h(
    "section",
    { class: "card" },
    h("h2", {}, "At the top"),
    h(
      "p",
      {},
      "The large picture and the four beside it. What you choose comes first, and what is left fills itself. It needs a picture of its own on its page.",
    ),
    list,
    finder(
      "Find a project for the top",
      (one) => {
        const made = row({ id: fresh(), kind, what: "lead", body: { site: one.site, id: one.id, line: "" } }, true);
        $(".empty", list)?.remove();
        list.prepend(made);
        $(".field", made).focus();
      },
      "",
      (one) => all.some((there) => keyOf(there.body) === keyOf(one)),
    ),
  );
}

// ---- collections ----
function collectionForm(one, isNew) {
  const body = one.body,
    title = input(body.title === "-" ? "" : body.title, { maxlength: 80, placeholder: "Slow days" }),
    text = input(body.text, { maxlength: 400, placeholder: "What they have in common, in a sentence" }),
    by = input(body.by, { maxlength: 40, placeholder: "Your name" }),
    d = dates(one),
    rows = h("div", { class: "pick__list" }),
    covers = h("div", { class: "pick__covers", role: "group", "aria-label": "Its picture" }),
    wrong = said();
  let cover = body.cover ?? "";
  const chosen = (body.items ?? []).map((it) => ({ ...it }));
  // Every picture its projects have, to choose one from. With none chosen the first project's stands for it.
  const drawCovers = () => {
    const all = [...new Set(chosen.flatMap((it) => told.get(keyOf(it))?.pictures ?? []))];
    if (cover && !all.includes(cover)) all.unshift(cover);
    covers.replaceChildren(
      ...all.map((src, i) => {
        const b = h(
          "button",
          {
            type: "button",
            class: "pick__cover",
            "aria-pressed": String(src === cover),
            "aria-label": `Picture ${i + 1} of ${all.length}`,
          },
          h("img", { src, alt: "", width: 160, height: 90, loading: "lazy", referrerpolicy: "no-referrer" }),
        );
        b.addEventListener("click", () => {
          cover = src === cover ? "" : src;
          for (const other of $$(".pick__cover", covers)) other.setAttribute("aria-pressed", String(other === b && cover !== ""));
        });
        return b;
      }),
      all.length ? "" : h("p", { class: "empty" }, "The pictures of its projects show up here to choose from."),
    );
  };
  const draw = () => {
    rows.replaceChildren(
      ...chosen.map((it, i) => {
        const line = input(it.line, { maxlength: 140, placeholder: "What it is, in a few words", "aria-label": `Line for ${nameOf(it)}` });
        line.addEventListener("input", () => (it.line = line.value));
        const move = (by) => async () => {
          chosen.splice(i + by, 0, chosen.splice(i, 1)[0]);
          draw();
          $$(".pick__item", rows)[i + by]?.querySelector(".field")?.focus();
        };
        return h(
          "div",
          { class: "pick__item" },
          picture(it),
          h("div", {}, h("strong", {}, nameOf(it)), line),
          small(up, `Move ${nameOf(it)} up`, move(-1), { disabled: i === 0 }),
          small(down, `Move ${nameOf(it)} down`, move(1), { disabled: i === chosen.length - 1 }),
          small(gone, `Take ${nameOf(it)} out`, async () => {
            chosen.splice(i, 1);
            draw();
          }),
        );
      }),
      chosen.length < 3
        ? h("p", { class: "empty" }, `A collection shows once it has three. ${chosen.length ? `This one has ${chosen.length}.` : ""}`)
        : "",
    );
    drawCovers();
  };
  draw();
  const save = async () => {
    if (!title.value.trim()) {
      wrong.textContent = "Give the collection a name.";
      return title.focus();
    }
    await put("collection", one.id, {
      title: title.value,
      text: text.value,
      by: by.value,
      cover,
      items: chosen,
      from: d.from.value,
      to: d.to.value,
    }).catch((e) => (wrong.textContent = e.message));
  };
  return [
    field("Name", title),
    field("What it is", text),
    field("Picked by", by),
    rows,
    finder(
      "Find a project for this collection",
      (it) => {
        chosen.push({ site: it.site, id: it.id, line: "" });
        draw();
      },
      "",
      (it) => chosen.some((there) => keyOf(there) === keyOf(it)),
    ),
    h("div", { class: "pick__field" }, h("span", {}, "Its picture"), covers),
    d.row,
    wrong,
    h(
      "div",
      { class: "card__go" },
      button("Save", save, { class: "btn btn--sm btn--primary" }),
      button(isNew ? "Never mind" : "Take down", () => (isNew ? page() : drop("collection", one.id).catch(() => {}))),
    ),
  ];
}
function collectionCard() {
  const own = OWN[kind] ?? {},
    hidden = (one) => own[one.id] && !(one.body.items ?? []).length;
  const mine = of("collection").filter((one) => !hidden(one));
  const list = h("div", { class: "insts" });
  list.replaceChildren(
    ...mine.map((one) =>
      h(
        "div",
        { class: "pick__row", "data-item": `collection:${one.id}` },
        choice(one, `${one.body.title} (${(one.body.items ?? []).length})`, null, collectionForm(one, false)),
        mine.length > 1 ? order("collection", mine, one) : null,
      ),
    ),
    ...(mine.length ? [] : [h("p", { class: "empty" }, "None of your own yet.")]),
  );
  const ready = Object.entries(own).filter(([id]) => !mine.some((one) => one.id === id));
  return h(
    "section",
    { class: "card" },
    h(
      "div",
      { class: "card__bar" },
      h("h2", {}, "Collections"),
      button("New collection", async () => {
        const one = { id: fresh(), kind, what: "collection", body: { items: [], by: mine[0]?.body.by ?? "" } };
        const made = choice(one, "New collection", null, collectionForm(one, true), true);
        $(".empty", list)?.remove();
        list.prepend(made);
        $(".field", made).focus();
      }),
    ),
    h(
      "p",
      { class: "muted fine" },
      "Three projects or more with something in common, each with a line that says why. The first three are on the front page, the rest one step further.",
    ),
    list,
    ready.length
      ? h(
          "div",
          { class: "gap" },
          h("h3", {}, "Part of the launcher"),
          ...ready.map(([id, title]) => {
            const off = of("collection").some((one) => one.id === id);
            const sw = h("button", {
              class: "switch",
              type: "button",
              role: "switch",
              "aria-checked": String(!off),
              "aria-label": `Show ${title}`,
            });
            sw.addEventListener(
              "click",
              hold(sw, () => (off ? drop("collection", id) : put("collection", id, { title: "", items: [] })).catch(() => {})),
            );
            return h(
              "div",
              { class: "opt" },
              h(
                "div",
                {},
                h("strong", {}, title),
                h("span", {}, off ? "Off the page" : "Comes after yours. The launcher's own take turns, one step each day"),
              ),
              sw,
            );
          }),
        )
      : null,
  );
}

// ---- a creator worth knowing ----
function creatorCard() {
  const box = h("div", {}),
    all = of("creator");
  const form = async (one, isNew) => {
    const body = one.body;
    let work = [];
    try {
      const made = await call(`/admin/discover/find?maker=${encodeURIComponent(body.id)}`);
      work = made.projects;
      learn(work);
      Object.assign(body, { name: made.creator.name, face: made.creator.face });
    } catch {}
    const line = input(body.line, { maxlength: 200, placeholder: "What they are known for, in a sentence" }),
      d = dates(one),
      wrong = said(),
      picks = new Set(body.items ?? work.slice(0, 3).map((it) => it.id));
    const boxes = work.slice(0, 12).map((it) => {
      const c = h("input", { type: "checkbox", checked: picks.has(it.id) });
      c.addEventListener("change", () => (c.checked ? picks.add(it.id) : picks.delete(it.id)));
      return h("label", { class: "pick__check" }, c, picture(it), h("span", {}, it.title));
    });
    return choice(
      one,
      body.name || body.id,
      null,
      [
        field("The line under their name", line),
        h("div", { class: "pick__checks", role: "group", "aria-label": "Their projects to show, three or more" }, ...boxes),
        d.row,
        wrong,
        h(
          "div",
          { class: "card__go" },
          button(
            "Save",
            () =>
              put("creator", one.id, {
                ...body,
                line: line.value,
                items: work.filter((it) => picks.has(it.id)).map((it) => it.id),
                from: d.from.value,
                to: d.to.value,
              }).catch((e) => (wrong.textContent = e.message)),
            { class: "btn btn--sm btn--primary" },
          ),
          button(isNew ? "Never mind" : "Take down", () => (isNew ? page() : drop("creator", one.id).catch(() => {}))),
        ),
      ],
      isNew,
    );
  };
  const list = h(
    "div",
    { class: "insts" },
    all.length ? null : h("p", { class: "empty" }, "Nobody chosen. The section is not on the page."),
  );
  Promise.all(all.map((one) => form(one, false))).then((made) => made.length && list.replaceChildren(...made));
  box.append(
    list,
    finder(
      "Find a project by the creator",
      async (one) => {
        if (!one.maker) return;
        const made = await form({ id: fresh(), kind, what: "creator", body: { site: "modrinth", id: one.maker, line: "" } }, true);
        $(".empty", list)?.remove();
        list.prepend(made);
        $(".field", made).focus();
      },
      "modrinth",
    ),
  );
  return h(
    "section",
    { class: "card" },
    h("h2", {}, "A creator worth knowing"),
    h("p", {}, "One person or group at a time, with three or more of their projects. Find one of the projects, and choose from there."),
    box,
  );
}

// ---- what rises ----
function risingCard() {
  const struck = new Map(of("strike").map((one) => [one.id, one])),
    list = state.next?.[kind] ?? [],
    now = new Set((state.now?.[kind] ?? []).map((one) => one.id)),
    days = state.days?.length ?? 0;
  const rows = list.map((one) => {
    const off = struck.has(one.id);
    return h(
      "div",
      { class: `pick__item${off ? " is-off" : ""}` },
      picture(one),
      h(
        "div",
        {},
        h("a", { class: "link", href: `https://modrinth.com/project/${one.slug ?? one.id}`, rel: "noopener", target: "_blank" }, one.title),
        h("small", {}, `by ${one.author}, ${count(one.size)} downloads`),
      ),
      h("span", { class: "num" }, `${Math.round(one.times)} times as fast`),
      h("span", { class: off || now.has(one.id) ? "tag" : "tag tag--live" }, off ? "Left out" : now.has(one.id) ? "Out now" : "Tomorrow"),
      button(off ? "Put back" : "Leave out", () => (off ? drop("strike", one.id) : put("strike", one.id, {})).catch(() => {}), {
        "aria-label": `${off ? "Put back" : "Leave out"} ${one.title}`,
      }),
    );
  });
  return h(
    "section",
    { class: "card" },
    h("h2", {}, "Rising"),
    h(
      "p",
      {},
      "Worked out every night from a week of downloads and followers, against others the same size. You see it a day before anybody else does, and can leave one out.",
    ),
    h(
      "div",
      { class: "pick__list" },
      ...(rows.length
        ? rows
        : [
            h(
              "p",
              { class: "empty" },
              days < (state.needs ?? 0)
                ? `It needs ${state.needs} days of numbers and has ${days}.`
                : "Nothing outgrew its size this week.",
            ),
          ]),
    ),
    state.reading ? h("p", { class: "muted fine" }, `Tonight's numbers are being read: ${state.reading.left} lists to go.`) : null,
  );
}

async function page() {
  const got = await call("/admin/discover");
  items = got.items;
  state = got;
  for (const list of [got.now?.[kind], got.next?.[kind]]) learn((list ?? []).filter((one) => !told.has(keyOf(one))));
  await name(
    of("lead")
      .map((one) => one.body)
      .concat(of("collection").flatMap((one) => one.body.items ?? [])),
  );
  if (view !== "page") return;
  body.replaceChildren(leadCard(), collectionCard(), creatorCard(), risingCard());
}

// ---- reviews ----
const time = (minutes) => (minutes < 60 ? `${minutes} min` : `${count(minutes / 60)} h`);
const projectName = (project) => nameOf({ site: project.split(":")[0], id: project.split(":")[1] });
async function reviews() {
  const { reviews: list } = await call(`/admin/reviews${what === "waiting" ? "" : `?what=${what}`}`);
  await name(list.map((one) => ({ site: one.project.split(":")[0], id: one.project.split(":")[1] })));
  if (view !== "reviews") return;
  const decide = (one, choice, sure) => async () => {
    if (sure && !(await ask(sure))) return;
    try {
      await call(`/admin/reviews/${one.id}`, { method: "PATCH", body: { what: choice } });
      changed();
      await reviews();
    } catch {}
  };
  const waiting = what === "waiting";
  if (waiting) counted(list.length);
  body.replaceChildren(
    h(
      "div",
      { class: "card__bar" },
      h(
        "div",
        { class: "yeartabs", role: "group", "aria-label": "Which reviews" },
        ...[
          ["waiting", "Waiting"],
          ["latest", "Latest"],
          ["done", "Decided"],
        ].map(([key, label]) => {
          const b = h("button", { type: "button", "aria-pressed": String(what === key) }, label);
          b.addEventListener("click", () => {
            what = key;
            reviews().catch(() => {});
          });
          return b;
        }),
      ),
    ),
    h(
      "p",
      { class: "muted fine" },
      what === "latest"
        ? "The last hundred that everybody may read. Reviews for friends only are not shown here."
        : "What three different people report, a review or a maker's answer, is hidden until you decide. Judge what it says about the project, not whether you agree.",
    ),
    ...list.map((one) => {
      const name = one.name || "Somebody who left",
        reply = one.reply;
      return h(
        "article",
        { class: "card pick__review" },
        h(
          "div",
          { class: "card__bar" },
          h("h2", { class: "who" }, face({ id: one.account, name }, "xs"), h("span", { class: "as-written" }, name)),
          one.hidden ? h("span", { class: "tag tag--bad" }, "Hidden") : null,
          one.muted ? h("span", { class: "tag tag--bad" }, "Muted") : null,
          h(
            "span",
            { class: "tag" },
            one.audience === "everyone" ? "Everyone" : one.audience === "friends" ? "Friends only" : "Nobody else",
          ),
        ),
        h(
          "p",
          { class: "muted fine" },
          `${projectName(one.project)}: ${ANSWERS[one.answer] ?? ""}, after ${time(one.minutes)}, ${ago(one.changed ?? one.at)}`,
        ),
        h("blockquote", { class: "pick__words" }, one.words || "No words."),
        reply
          ? h(
              "blockquote",
              { class: "pick__words" },
              h("small", {}, `${one.replyName || "The maker"} answered${one.reply_hidden ? ", hidden until you decide" : ""}`),
              reply,
            )
          : null,
        one.reports.length
          ? h(
              "ul",
              { class: "pick__reports" },
              ...one.reports.map((r) =>
                h(
                  "li",
                  {},
                  h("strong", {}, WHYS[r.why] ?? r.why),
                  ` ${r.what === "reply" ? "(the maker's answer) " : ""}reported by ${r.by.name || "somebody who left"}, ${clock(r.at)}`,
                  r.done ? h("span", { class: "tag" }, DONE[r.done] ?? r.done) : null,
                  // edited since: what the reporter saw is what counts
                  r.words && r.words !== (r.what === "reply" ? reply : one.words)
                    ? h("blockquote", { class: "pick__words" }, h("small", {}, "It said then"), r.words)
                    : null,
                ),
              ),
            )
          : null,
        what === "done"
          ? null
          : h(
              "div",
              { class: "card__go" },
              waiting ? button("Keep it", decide(one, "keep"), { class: "btn btn--sm btn--primary" }) : null,
              one.words
                ? button(
                    "Remove the words",
                    decide(one, "clear", {
                      title: `Remove what ${name} wrote?`,
                      body: "Their answer still counts in the rating. This is written to the log.",
                      yes: "Remove the words",
                      danger: true,
                    }),
                  )
                : null,
              reply
                ? button(
                    "Remove the maker's answer",
                    decide(one, "clear_reply", {
                      title: "Remove the maker's answer?",
                      body: "The review stays as it is. This is written to the log.",
                      yes: "Remove the answer",
                      danger: true,
                    }),
                  )
                : null,
              button(
                "Remove the review",
                decide(one, "remove", {
                  title: `Remove ${name}'s review?`,
                  body: "Their answer no longer counts. They may write another. This is written to the log.",
                  yes: "Remove",
                  danger: true,
                }),
              ),
              one.muted
                ? null
                : button(
                    "Stop them from writing",
                    decide(one, "mute", {
                      title: `Stop ${name} from writing?`,
                      body: "They can still say whether they liked something, without words, and the words of this review go. This is written to the log.",
                      yes: "Stop them",
                      danger: true,
                    }),
                  ),
            ),
      );
    }),
    list.length ? "" : h("p", { class: "empty" }, waiting ? "Nothing is waiting for you." : "Nothing here yet."),
  );
}

// ---- makers ----
async function makers() {
  const { makers: list } = await call("/admin/makers");
  await name(list.map((one) => ({ site: one.project.split(":")[0], id: one.project.split(":")[1] })));
  if (view !== "makers") return;
  const person = input("", { maxlength: 36, spellcheck: "false", placeholder: "Minecraft name", "aria-label": "Minecraft name" }),
    wrong = said();
  // Reviews of a project on both sites stand under Modrinth: naming somebody on CurseForge alone would leave them without an answer there.
  const both = h("div", { hidden: "" });
  const give = async (project, twin = null) => {
    const typed = person.value.trim();
    if (!typed) {
      wrong.textContent = "Type the maker's Minecraft name first.";
      return person.focus();
    }
    try {
      const { users } = await call(`/admin/users?q=${encodeURIComponent(typed)}`);
      const one = users.find((u) => u.name.toLowerCase() === typed.toLowerCase());
      if (!one) return void (wrong.textContent = `Nobody called ${typed} has a Portal account.`);
      if (
        !(await ask({
          title: `${one.name} makes ${project.title}?`,
          body: "They can answer its reviews once each, under the maker's mark, and a review of their own goes. Check that they really are who they say. This is written to the log.",
          yes: "Yes, they do",
        }))
      )
        return;
      for (const it of [project, twin])
        if (it) await call(`/admin/makers/${one.id}/${encodeURIComponent(`${it.site}:${it.id}`)}`, { method: "PUT" });
      changed();
      await makers();
    } catch (e) {
      wrong.textContent = e.message;
    }
  };
  const chosen = async (project) => {
    both.hidden = project.site !== "curseforge";
    if (both.hidden) return give(project);
    both.replaceChildren(
      field(
        `Is ${project.title} on Modrinth too? Choose it there`,
        finder("Find it on Modrinth", (twin) => give(project, twin), "modrinth"),
      ),
      button("It is only on CurseForge", () => give(project)),
    );
    both.querySelector("input").focus();
    return true;
  };
  body.replaceChildren(
    h(
      "section",
      { class: "card" },
      h("h2", {}, "Makers who may answer reviews"),
      h(
        "p",
        {},
        "Somebody who connected their Modrinth account to Portal can answer for their projects by themselves. For CurseForge, or a maker who doesn't want to connect, you say so here.",
      ),
      h("div", { class: "pick__form" }, field("Who", person), field("Which project", finder("Find the project", chosen)), both, wrong),
      h(
        "div",
        { class: "pick__list" },
        ...(list.length
          ? list.map((one) =>
              h(
                "div",
                { class: "pick__item" },
                h(
                  "span",
                  { class: "who" },
                  face({ id: one.id, name: one.name }, "xs"),
                  h("span", { class: "as-written" }, one.name || "No name"),
                ),
                h("div", {}, projectName(one.project)),
                button(
                  "Take back",
                  async () => {
                    await call(`/admin/makers/${one.id}/${encodeURIComponent(one.project)}`, { method: "DELETE" }).catch(() => {});
                    changed();
                    await makers();
                  },
                  { "aria-label": `Take ${projectName(one.project)} back from ${one.name}` },
                ),
              ),
            )
          : [h("p", { class: "empty" }, "Nobody was named by hand.")]),
      ),
    ),
  );
}

const counted = (n) => badge("discover", n, "reported");
const VIEWS = { page, reviews, makers };

/** The section, with an address for each part of it: #discover, #discover/page/mod, #discover/reviews, #discover/makers. */
export function shelf(use) {
  ({ call, changed, badge } = use);
  const { box, title, waits } = use;
  const top = h("div", { class: "pick__bar" });
  body = h("div", { class: "picks" });
  box.append(top, body);
  const waiting = () => call("/admin/reviews", { quiet: [404] }).then((got) => (counted(got.reviews.length), got.reviews.length));
  // a service without reviews has none that wait
  waits.push(async () => {
    const n = await waiting();
    return {
      n,
      words: `${count(n)} ${n === 1 ? "review or answer was" : "reviews or answers were"} reported.`,
      href: "#discover/reviews",
      go: "Read them",
    };
  });
  return {
    async open([part = "page", which = "modpack"], { again } = {}) {
      view = Object.hasOwn(VIEWS, part) ? part : "page";
      kind = Object.hasOwn(KINDS, which) ? which : "modpack";
      title("Discover");
      const at = view === "page" ? "#discover" : `#discover/${view}`;
      top.replaceChildren(
        parts(
          "Parts of Discover",
          [
            ["#discover", "Front page"],
            ["#discover/reviews", "Reviews"],
            ["#discover/makers", "Makers"],
          ],
          at,
        ),
        ...(view === "page"
          ? [
              choose(
                "Kind of project",
                Object.entries(KINDS),
                kind,
                (k) => (location.hash = k === "modpack" ? "#discover" : `#discover/page/${k}`),
              ),
            ]
          : []),
      );
      if (!again) body.replaceChildren(h("p", { class: "empty" }, "Loading."));
      // how many reports wait is worth knowing whichever part is open
      if (view !== "reviews") waiting().catch(() => {});
      try {
        await VIEWS[view]();
      } catch (e) {
        body.replaceChildren(h("p", { class: "empty" }, "This could not be read just now."));
        throw e;
      }
    },
  };
}
