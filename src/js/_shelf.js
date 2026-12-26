// The admin page's Discover section: what the owner puts on Discover's front page by hand, what rises tomorrow, the
// reviews somebody reported, and who may answer reviews as a maker. Everything else on that page makes itself.
import { $, $$, ago, ask, clock, count, h, hold, icon } from "./_dom.js";
import { told as told_ } from "./_account-kit.js";
import { GONE, LEFT, NO_NAME, choose, commas, date, flow, minutes, parts, written } from "./_admin-kit.js";
import { collections } from "./_admin-collections.js";
import { face } from "./_face.js";
import { plural, t } from "./_say.js";
import down from "../icons/arrow-down.svg";
import up from "../icons/arrow-up.svg";
import gone from "../icons/trash-2.svg";

const KINDS = {
  modpack: t("adm.kind.modpack"),
  mod: t("adm.kind.mod"),
  resourcepack: t("adm.kind.resourcepack"),
  shader: t("adm.kind.shader"),
  datapack: t("adm.kind.datapack"),
};
const ANSWERS = {
  3: t("adm.review.loved"),
  2: t("adm.review.liked"),
  1: t("adm.review.notForMe"),
};
const WHYS = {
  rude: t("adm.why.rude"),
  person: t("adm.why.person"),
  spam: t("adm.why.spam"),
  untrue: t("adm.why.untrue"),
  other: t("adm.else"),
};
const DONE = {
  kept: t("adm.social.kept"),
  cleared: t("adm.review.done.cleared"),
  removed: t("adm.review.done.removed"),
  muted: t("adm.review.done.muted"),
};
const SAVE = t("adm.save"),
  CANCEL = t("adm.cancel"),
  TAKE_DOWN = t("adm.disc.takeDown"),
  REMOVE = t("adm.remove"),
  UNSAVED = t("adm.unsaved"),
  OUT = t("adm.disc.out");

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
const nameOf = (one) => told.get(keyOf(one))?.title ?? (one.site === "curseforge" ? t("adm.disc.curseforge", one.id) : one.id);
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
  return { from, to, row: h("div", { class: "pick__dates" }, field(t("adm.disc.from"), from), field(t("adm.disc.until"), to)) };
};
function when(one) {
  const now = today(),
    on = (day) => date(new Date(`${day}T12:00`));
  if (one.to && one.to < now) return [t("adm.disc.over"), "tag"];
  if (one.from && one.from > now) return [t("adm.disc.starts", on(one.from)), "tag"];
  return [one.to ? t("adm.disc.outUntil", on(one.to)) : OUT, "tag tag--live"];
}
// where there is no picture, the first letter of its name
const letter = (one) => h("span", { class: "pick__icon pick__icon--letter", "aria-hidden": "true" }, [...nameOf(one)][0] ?? "");
const picture = (one) => {
  const src = told.get(keyOf(one))?.icon ?? one.icon;
  return src && /^https:\/\/[\w.-]*\.?modrinth\.com\//.test(src)
    ? h("img", {
        class: "pick__icon",
        src,
        alt: "",
        width: 40,
        height: 40,
        loading: "lazy",
        referrerpolicy: "no-referrer",
        onerror: (e) => e.target.replaceWith(letter(one)),
      })
    : letter(one);
};

const by = (name) => t("adm.disc.by", name);
const downloads = (n) => plural("adm.disc.downloads", n);
// A search that hands over a project: a name, an address on Modrinth, or a CurseForge project's number.
// What `taken` knows is there already is shown, and not offered twice.
function finder(label, choose, only = "", taken = () => false) {
  const box = input("", {
      type: "search",
      maxlength: 120,
      spellcheck: "false",
      placeholder: only === "modrinth" ? t("adm.find.modrinth") : t("adm.find.both"),
      "aria-label": label,
    }),
    out = h("div", { class: "pick__found", role: "status" });
  let turn = 0,
    wait = 0;
  const look = async () => {
    const mine = ++turn,
      typed = box.value.trim();
    if (!typed) return out.replaceChildren();
    let list = [];
    try {
      list = (await call(`/admin/discover/find?kind=${kind}&q=${encodeURIComponent(typed)}`)).projects;
    } catch {
      return;
    }
    if (mine !== turn) return;
    if (/^\d{3,10}$/.test(typed) && only !== "modrinth")
      list.push({
        site: "curseforge",
        id: typed,
        title: t("adm.disc.curseforge", typed),
        line: t("adm.find.number"),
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
                h("small", {}, commas([one.makerName && by(one.makerName), one.downloads && downloads(one.downloads)]) || one.line),
              ),
              taken(one)
                ? h("span", { class: "tag" }, t("adm.find.chosen"))
                : button(t("adm.find.choose"), async () => {
                    const onward = await choose(one);
                    box.value = "";
                    out.replaceChildren();
                    // `choose` may have moved on to another field by itself
                    if (!onward) box.focus();
                  }),
            ),
          )
        : [h("p", { class: "empty" }, t("adm.sheet.none"))]),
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
    small(up, t("adm.disc.up", title), move(-1), { disabled: at === 0, "data-by": "-1" }),
    small(down, t("adm.disc.down", title), move(1), { disabled: at === list.length - 1, "data-by": "1" }),
  );
};
const of = (type) => items.filter((one) => one.kind === kind && one.what === type);
// one choice as a line that opens for the rest
function choice(one, title, pictured, body, isNew = false) {
  const [text, cls] = isNew ? [UNSAVED, "tag"] : when(one);
  return h(
    "details",
    { class: "inst", open: isNew },
    h("summary", {}, pictured, h("strong", {}, title), h("span", { class: cls }, text)),
    h("div", { class: "inst__body pick__form" }, ...body),
  );
}
const said = () => h("p", { class: "note-line is-bad", role: "alert" });

// ---- the page as players see it ----
// The five places at the top, in their order: what was chosen stands in the first ones, and the rest fill themselves.
const PLACES = 5,
  SOON = 7 * 864e5;
const wide = (one) => {
  const p = told.get(keyOf(one)),
    src = p?.pictures?.[0]?.full ?? p?.icon;
  return typeof src === "string" && /^https:\/\/[\w.-]*\.?modrinth\.com\//.test(src)
    ? h("img", {
        src,
        alt: "",
        loading: "lazy",
        referrerpolicy: "no-referrer",
        class: src === p?.icon ? "is-icon" : null,
        onerror: (e) => e.target.remove(),
      })
    : null;
};
function frontCard() {
  const now = today(),
    all = of("lead"),
    out = all.filter((one) => !(one.to && one.to < now) && !(one.from && one.from > now)).slice(0, PLACES),
    coming = all.filter((one) => one.from && one.from > now).length,
    ending = out.filter((one) => one.to && Date.parse(`${one.to}T12:00`) - Date.now() < SOON).sort((a, b) => (a.to < b.to ? -1 : 1));
  // to the line below where it is changed, opened
  const change = (one) => () => {
    const line = $(`[data-item="lead:${one.id}"] details`);
    if (!line) return;
    line.open = true;
    line.scrollIntoView({ block: "center" });
    line.querySelector(".field")?.focus({ preventScroll: true });
  };
  const place = (_, i) => {
    const one = out[i];
    if (!one)
      return h(
        "li",
        { class: "shop__none" },
        h("span", {}, t("adm.shop.fills")),
        button(t("adm.shop.choose"), () => {
          $(".is-lead", body).classList.add("is-open");
          $(".is-lead .pick__find .field", body)?.focus();
        }),
      );
    return h(
      "li",
      { class: "night" },
      wide(one.body),
      h("div", {}, one.body.line ? h("small", {}, one.body.line) : null, h("strong", {}, nameOf(one.body)), h("small", {}, when(one)[0])),
      button(t("adm.shop.change"), change(one), { "aria-label": t("adm.shop.changeOne", nameOf(one.body)) }),
    );
  };
  return h(
    "section",
    { class: "shop" },
    h("h2", {}, t("adm.shop.title")),
    h(
      "p",
      { class: "bit__about" },
      flow(
        out.length ? t("adm.shop.chosen", count(out.length), count(PLACES)) : t("adm.shop.none"),
        ending[0] && t("adm.shop.ends", nameOf(ending[0].body), date(Date.parse(`${ending[0].to}T12:00`))),
        coming && plural("adm.shop.coming", coming),
      ),
    ),
    h("ol", { class: "shop__all" }, Array.from({ length: PLACES }, place)),
  );
}

// ---- picked for the top ----
function leadCard() {
  const list = h("div", { class: "insts" }),
    all = of("lead"),
    now = today(),
    // those that stand above as players see them open from there
    above = new Set(all.filter((one) => !(one.to && one.to < now) && !(one.from && one.from > now)).slice(0, PLACES));
  const ordered = (one) =>
    h(
      "div",
      { class: `pick__row${above.has(one) ? " is-above" : ""}`, "data-item": `lead:${one.id}` },
      row(one),
      all.length > 1 ? order("lead", all, one) : null,
    );
  const row = (one, isNew) => {
    const line = input(one.body.line, { maxlength: 140, placeholder: t("adm.lead.hint") }),
      d = dates(one),
      wrong = said();
    return choice(
      one,
      nameOf(one.body),
      picture(one.body),
      [
        field(t("adm.lead.line"), line),
        d.row,
        wrong,
        h(
          "div",
          { class: "card__go" },
          button(
            SAVE,
            () =>
              put("lead", one.id, { ...one.body, line: line.value, from: d.from.value, to: d.to.value }).catch(
                (e) => (wrong.textContent = e.message),
              ),
            { class: "btn btn--sm btn--primary" },
          ),
          button(isNew ? CANCEL : TAKE_DOWN, () => (isNew ? page() : drop("lead", one.id).catch(() => {}))),
        ),
      ],
      isNew,
    );
  };
  list.replaceChildren(...(all.length ? all.map(ordered) : [h("p", { class: "empty" }, t("adm.lead.none"))]));
  return h(
    "section",
    // what is on the page now is changed from the picture of it above; what comes later, or is over, stands here
    { class: `card is-lead${all.length > above.size ? " is-open" : ""}` },
    h("h2", {}, t("adm.lead.title")),
    h("p", {}, t("adm.lead.about")),
    list,
    finder(
      t("adm.lead.find"),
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
    const line = input(body.line, { maxlength: 200, placeholder: t("adm.creator.hint") }),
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
        field(t("adm.creator.line"), line),
        h("div", { class: "pick__checks", role: "group", "aria-label": t("adm.creator.projects") }, ...boxes),
        d.row,
        wrong,
        h(
          "div",
          { class: "card__go" },
          button(
            SAVE,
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
          button(isNew ? CANCEL : TAKE_DOWN, () => (isNew ? page() : drop("creator", one.id).catch(() => {}))),
        ),
      ],
      isNew,
    );
  };
  const list = h("div", { class: "insts" }, all.length ? null : h("p", { class: "empty" }, t("adm.creator.none")));
  Promise.all(all.map((one) => form(one, false))).then((made) => made.length && list.replaceChildren(...made));
  box.append(
    list,
    finder(
      t("adm.creator.find"),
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
  return h("section", { class: "card" }, h("h2", {}, t("adm.creator.title")), h("p", {}, t("adm.creator.about")), box);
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
        h("small", {}, commas([by(one.author), downloads(one.size)])),
      ),
      h("span", { class: "num" }, plural("adm.rising.times", Math.round(one.times))),
      h(
        "span",
        { class: off || now.has(one.id) ? "tag" : "tag tag--live" },
        off ? t("adm.rising.left") : now.has(one.id) ? OUT : t("adm.rising.tomorrow"),
      ),
      button(
        off ? t("adm.rising.back") : t("adm.rising.leave"),
        () => (off ? drop("strike", one.id) : put("strike", one.id, {})).catch(() => {}),
        { "aria-label": off ? t("adm.rising.backOne", one.title) : t("adm.rising.leaveOne", one.title) },
      ),
    );
  });
  return h(
    "section",
    { class: "card" },
    h("h2", {}, t("adm.rising.title")),
    h("p", {}, t("adm.rising.about")),
    h(
      "div",
      { class: "pick__list" },
      ...(rows.length
        ? rows
        : [
            h(
              "p",
              { class: "empty" },
              days < (state.needs ?? 0) ? t(plural("adm.rising.needs", state.needs), null, count(days)) : t("adm.rising.none"),
            ),
          ]),
    ),
    state.reading ? h("p", { class: "muted fine" }, plural("adm.rising.reading", state.reading.left)) : null,
  );
}

async function page() {
  const got = await call("/admin/discover");
  items = got.items;
  state = got;
  for (const list of [got.now?.[kind], got.next?.[kind]]) learn((list ?? []).filter((one) => !told.has(keyOf(one))));
  await name(of("lead").map((one) => one.body));
  if (view !== "page") return;
  body.replaceChildren(frontCard(), leadCard(), creatorCard(), risingCard());
}

// ---- reviews ----
const time = (m) => (m < 60 ? minutes(m) : t("adm.unit.h", count(m / 60)));
const projectName = (project) => nameOf({ site: project.split(":")[0], id: project.split(":")[1] });
const answered = (one) => {
  const maker = one.replyName || t("adm.review.maker");
  return one.reply_hidden ? t("adm.review.answeredHidden", maker) : t("adm.review.answered", maker);
};
async function reviews() {
  const { reviews: list } = await call(`/admin/reviews${what === "waiting" ? "" : `?what=${what}`}`);
  await name(list.map((one) => ({ site: one.project.split(":")[0], id: one.project.split(":")[1] })));
  if (view !== "reviews") return;
  const decide = (one, choice, sure) => async () => {
    if (sure && !(await ask(sure))) return;
    try {
      await call(`/admin/reviews/${one.id}`, { method: "PATCH", body: { what: choice, changed: one.changed, reply_at: one.reply_at } });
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
        { class: "yeartabs", role: "group", "aria-label": t("adm.review.which") },
        ...[
          ["waiting", t("adm.rep.waiting")],
          ["latest", t("adm.review.latest")],
          ["done", t("adm.rep.decided")],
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
    h("p", { class: "muted fine" }, what === "latest" ? t("adm.review.latest.about") : t("adm.review.about")),
    ...list.map((one) => {
      const name = one.name || GONE,
        reply = one.reply;
      return h(
        "article",
        { class: "card pick__review" },
        h(
          "div",
          { class: "card__bar" },
          h("h2", { class: "who" }, face({ id: one.account, name }, "xs"), h("span", { class: "as-written" }, name)),
          one.hidden ? h("span", { class: "tag tag--bad" }, t("adm.rep.hidden")) : null,
          one.muted ? h("span", { class: "tag tag--bad" }, t("adm.review.muted")) : null,
          h(
            "span",
            { class: "tag" },
            one.audience === "everyone"
              ? t("adm.review.sees.everyone")
              : one.audience === "friends"
                ? t("adm.review.sees.friends")
                : t("adm.review.sees.nobody"),
          ),
        ),
        h(
          "p",
          { class: "muted fine" },
          t("adm.review.line", projectName(one.project), ANSWERS[one.answer] ?? "", time(one.minutes), ago(one.changed ?? one.at)),
        ),
        h("blockquote", { class: "pick__words" }, one.words || t("adm.rep.noWords")),
        reply ? h("blockquote", { class: "pick__words" }, h("small", {}, answered(one)), reply) : null,
        one.reports.length
          ? h(
              "ul",
              { class: "pick__reports" },
              ...one.reports.map((r) =>
                h(
                  "li",
                  {},
                  h("strong", {}, WHYS[r.why] ?? r.why),
                  " ",
                  r.what === "reply"
                    ? t("adm.review.byReply", r.by.name || LEFT, clock(r.at))
                    : t("adm.review.by", r.by.name || LEFT, clock(r.at)),
                  r.done ? h("span", { class: "tag" }, DONE[r.done] ?? r.done) : null,
                  // edited since: what the reporter saw is what counts
                  r.words && r.words !== (r.what === "reply" ? reply : one.words)
                    ? h("blockquote", { class: "pick__words" }, h("small", {}, t("adm.review.then")), r.words)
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
              waiting ? button(t("adm.rep.keep"), decide(one, "keep"), { class: "btn btn--sm btn--primary" }) : null,
              one.words
                ? button(
                    t("adm.review.clear"),
                    decide(one, "clear", {
                      title: t("adm.rep.clear.title", name),
                      body: written(t("adm.review.clear.body")),
                      yes: t("adm.review.clear"),
                      danger: true,
                    }),
                  )
                : null,
              reply
                ? button(
                    t("adm.review.reply"),
                    decide(one, "clear_reply", {
                      title: t("adm.review.reply.title"),
                      body: written(t("adm.review.reply.body")),
                      yes: t("adm.review.reply.yes"),
                      danger: true,
                    }),
                  )
                : null,
              button(
                t("adm.review.remove"),
                decide(one, "remove", {
                  title: t("adm.review.remove.title", name),
                  body: written(t("adm.review.remove.body")),
                  yes: REMOVE,
                  danger: true,
                }),
              ),
              one.muted
                ? null
                : button(
                    t("adm.rep.stop"),
                    decide(one, "mute", {
                      title: t("adm.rep.stop.title", name),
                      body: written(t("adm.review.mute.body")),
                      yes: t("adm.rep.stop.yes"),
                      danger: true,
                    }),
                  ),
            ),
      );
    }),
    list.length ? "" : h("p", { class: "empty" }, waiting ? t("adm.review.none") : t("adm.review.empty")),
  );
}

// ---- makers ----
async function makers() {
  const { makers: list } = await call("/admin/makers");
  await name(list.map((one) => ({ site: one.project.split(":")[0], id: one.project.split(":")[1] })));
  if (view !== "makers") return;
  const person = input("", { maxlength: 36, spellcheck: "false", placeholder: t("adm.mcName"), "aria-label": t("adm.mcName") }),
    wrong = said();
  // Reviews of a project on both sites stand under Modrinth: naming somebody on CurseForge alone would leave them without an answer there.
  const both = h("div", { hidden: "" });
  const give = async (project, twin = null) => {
    const typed = person.value.trim();
    if (!typed) {
      wrong.textContent = t("adm.makers.first");
      return person.focus();
    }
    try {
      const { users } = await call(`/admin/users?q=${encodeURIComponent(typed)}`);
      const one = users.find((u) => u.name.toLowerCase() === typed.toLowerCase());
      if (!one) return void (wrong.textContent = t("adm.nobody", typed));
      if (
        !(await ask({
          title: t("adm.makers.ask", one.name, project.title),
          body: written(t("adm.makers.body")),
          yes: t("adm.makers.yes"),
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
        t("adm.makers.twin", project.title),
        finder(t("adm.makers.twin.find"), (twin) => give(project, twin), "modrinth"),
      ),
      button(t("adm.makers.single"), () => give(project)),
    );
    both.querySelector("input").focus();
    return true;
  };
  body.replaceChildren(
    h(
      "section",
      { class: "card" },
      h("h2", {}, t("adm.makers.title")),
      h("p", {}, t("adm.makers.about")),
      h(
        "div",
        { class: "pick__form" },
        field(t("adm.makers.who"), person),
        field(t("adm.makers.project"), finder(t("adm.makers.find"), chosen)),
        both,
        wrong,
      ),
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
                  h("span", { class: "as-written" }, one.name || NO_NAME),
                ),
                h("div", {}, projectName(one.project)),
                button(
                  REMOVE,
                  async () => {
                    await call(`/admin/makers/${one.id}/${encodeURIComponent(one.project)}`, { method: "DELETE" }).catch(() => {});
                    changed();
                    await makers();
                  },
                  { "aria-label": t("adm.makers.take", projectName(one.project), one.name) },
                ),
              ),
            )
          : [h("p", { class: "empty" }, t("adm.makers.none"))]),
      ),
    ),
  );
}

// what waits in two of the parts, told together in the menu
const waits_ = { reviews: 0, collections: 0 };
const counted = (n, where = "reviews") => {
  waits_[where] = n;
  badge("discover", waits_.reviews + waits_.collections, t("adm.menu.reported"));
};
let cols = null,
  rest = "",
  about = null;
const VIEWS = {
  page,
  reviews,
  makers,
  collections: () => (rest ? cols.one(body, rest, about) : cols.all(body)),
  weeks: () => cols.weeks(body),
};

/** The section, with an address for each part of it: #discover, #discover/page/mod, #discover/reviews, #discover/makers. */
export function shelf(use) {
  ({ call, changed, badge } = use);
  const { box, title, waits } = use;
  about = { note: told_, title };
  const again = () => VIEWS[view]().catch(() => {});
  cols = collections({
    call,
    me: () => ({ id: use.mine(), name: use.person() }),
    reload: () => (changed(), again()),
    counted: (n) => counted(n, "collections"),
  });
  const top = h("div", { class: "pick__bar" });
  body = h("div", { class: "picks" });
  box.append(top, body);
  const waiting = () => call("/admin/reviews", { quiet: [404] }).then((got) => (counted(got.reviews.length), got.reviews.length));
  // a service without reviews has none that wait
  waits.push(async () => {
    const n = await waiting();
    return {
      n,
      words: plural("adm.todo.reviews", n),
      href: "#discover/reviews",
      go: t("adm.todo.read"),
    };
  });
  waits.push(async () => {
    const n = new Set((await call("/admin/collections", { quiet: [404] })).reports.map((r) => r.collection)).size;
    counted(n, "collections");
    return {
      n,
      words: plural("adm.todo.collections", n),
      href: "#discover/collections",
      go: t("adm.todo.social.go"),
    };
  });
  return {
    async open([part = "page", which = "modpack"], { again } = {}) {
      rest = part === "collections" && which !== "modpack" ? which : "";
      // somebody at work in the editor is not interrupted by the page reading itself anew
      if (again && (rest || body.querySelector(".wk__plan"))) return;
      view = Object.hasOwn(VIEWS, part) ? part : "page";
      kind = Object.hasOwn(KINDS, which) ? which : "modpack";
      title(t("adm.tab.discover"));
      const at = view === "page" ? "#discover" : `#discover/${view}`;
      top.replaceChildren(
        parts(
          t("adm.disc.parts"),
          [
            ["#discover", t("adm.disc.front")],
            ["#discover/collections", t("adm.disc.collections")],
            ["#discover/weeks", t("adm.disc.weeks")],
            ["#discover/reviews", t("adm.disc.reviews")],
            ["#discover/makers", t("adm.disc.makers")],
          ],
          at,
        ),
        ...(view === "page"
          ? [
              choose(
                t("adm.disc.kind"),
                Object.entries(KINDS),
                kind,
                (k) => (location.hash = k === "modpack" ? "#discover" : `#discover/page/${k}`),
              ),
            ]
          : []),
      );
      if (!again) body.replaceChildren(h("p", { class: "empty" }, t("adm.loading")));
      // how many reports wait is worth knowing whichever part is open
      if (view !== "reviews") waiting().catch(() => {});
      try {
        await VIEWS[view]();
      } catch (e) {
        body.replaceChildren(h("p", { class: "empty" }, t("adm.unread")));
        throw e;
      }
    },
  };
}
