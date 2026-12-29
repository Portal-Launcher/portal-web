// The log: what admins changed, and every look at one person. Nobody can remove an entry.
import { shaped } from "./_api.js";
import { clock, h, hold } from "./_dom.js";
import { nameOf } from "./_admin-badges.js";
import { choose, commas, date, empty, part, put, times, who } from "./_admin-kit.js";
import { face } from "./_face.js";
import { plural, t } from "./_say.js";

// What each line means: with whom or what it was done to for %1, and, for what is done to a person, the same on a page
// that is about that person already. A change is always written down; a look at one person once an hour, and those have
// a list of their own so the rest of the log stays about what matters. A section adds its own words here.
export const ACTIONS = {
  key_added: [t("adm.log.key_added")],
  key_removed: [t("adm.log.key_removed")],
  suspend: [t("adm.log.suspend"), t("adm.log.suspend.them")],
  unsuspend: [t("adm.log.unsuspend"), t("adm.log.unsuspend.them")],
  close_lines: [t("adm.log.close_lines")],
  relay_on: [t("adm.log.relay_on")],
  relay_off: [t("adm.log.relay_off")],
  chat_on: [t("adm.log.chat_on")],
  chat_off: [t("adm.log.chat_off")],
  agent_on: [t("adm.log.agent_on")],
  agent_off: [t("adm.log.agent_off")],
  agent_on_for: [t("adm.log.agent_on_for")],
  agent_off_for: [t("adm.log.agent_off_for")],
  shelf_put: [t("adm.log.shelf_put")],
  shelf_drop: [t("adm.log.shelf_drop")],
  collection_put: [t("adm.log.collection_put")],
  collection_drop: [t("adm.log.collection_drop")],
  collection_out: [t("adm.log.collection_out")],
  collection_editor: [t("adm.log.collection_editor")],
  collection_maker: [t("adm.log.collection_maker")],
  collection_keep: [t("adm.log.collection_keep")],
  collection_off: [t("adm.log.collection_off")],
  collection_allow: [t("adm.log.collection_allow")],
  collection_mute: [t("adm.log.collection_mute")],
  roadmap_add: [t("adm.log.roadmap_add")],
  roadmap_drop: [t("adm.log.roadmap_drop")],
  shot_add: [t("adm.log.shot_add")],
  shot_drop: [t("adm.log.shot_drop")],
  week_plan: [t("adm.log.week_plan")],
  week_clear: [t("adm.log.week_clear")],
  week_draw: [t("adm.log.week_draw")],
  review_keep: [t("adm.log.review_keep")],
  review_clear: [t("adm.log.review_clear")],
  review_remove: [t("adm.log.review_remove")],
  review_mute: [t("adm.log.review_mute")],
  maker_give: [t("adm.log.maker_give")],
  maker_take: [t("adm.log.maker_take")],
  words_keep: [t("adm.log.words_keep"), t("adm.log.words_keep.them")],
  words_clear: [t("adm.log.words_clear"), t("adm.log.words_clear.them")],
  words_again: [t("adm.log.words_again"), t("adm.log.words_again.them")],
  words_close: [t("adm.log.words_close"), t("adm.log.words_close.them")],
  mute: [t("adm.log.mute"), t("adm.log.mute.them")],
  unmute: [t("adm.log.unmute"), t("adm.log.unmute.them")],
  line_keep: [t("adm.log.line_keep")],
  line_remove: [t("adm.log.line_remove")],
  line_mute: [t("adm.log.line_mute")],
  skin_keep: [t("adm.log.skin_keep")],
  skin_bar: [t("adm.log.skin_bar")],
  chat_keep: [t("adm.log.chat_keep")],
  chat_mute: [t("adm.log.chat_mute")],
  badge_give: [t("adm.log.badge_give")],
  badge_take: [t("adm.log.badge_take")],
  badge_rule: [t("adm.log.badge_rule")],
  admin_add: [t("adm.log.admin_add"), t("adm.log.admin_add.them")],
  admin_drop: [t("adm.log.admin_drop"), t("adm.log.admin_drop.them")],
  admin_code: [t("adm.log.admin_code"), t("adm.log.admin_code.them")],
  search: [t("adm.log.search")],
  inspect: [t("adm.log.inspect"), t("adm.log.inspect.them")],
  "stats.view": [t("adm.log.stats_view"), t("adm.log.stats_view.them")],
  // written down before December 2026, when opening a page was a look too
  online: [t("adm.log.online")],
  worlds: [t("adm.log.worlds")],
  list: [t("adm.log.list")],
  stats: [t("adm.log.stats")],
  retention: [t("adm.log.retention")],
};
// what a change to Discover was made to: "mod strike <project>", in the service's words
const KIND = {
    modpack: t("adm.kind.modpack"),
    mod: t("adm.kind.mod"),
    resourcepack: t("adm.kind.resourcepack"),
    shader: t("adm.kind.shader"),
    datapack: t("adm.kind.datapack"),
  },
  SHELF = { lead: t("adm.lead.title"), creator: t("adm.creator.title"), strike: t("adm.log.shelf.strike") };
const LOOKS = new Set(["search", "inspect", "stats.view"]),
  ID = /^[0-9a-f]{32}$/;

export function log({ call, meet, known, note }) {
  const name = (id) => known.get(id)?.name;
  // the names of the accounts seen most lately, once: the plain list is not written down, so asking costs nothing
  let names = null;
  const learn = () =>
    (names ??= call("/admin/users?q=").then(
      (r) => meet(r.users ?? []),
      () => {},
    ));

  // an account in a line of the log: by name where this page knows it, and a press shows everything about it
  const account = (id) =>
    h(
      "a",
      { class: "who who--go", href: `#service/log/${id}`, title: id, "aria-label": t("adm.log.onlyOf", name(id) ?? id) },
      face({ id, name: name(id) ?? "?" }, "xs"),
      name(id) ? h("span", { class: "as-written" }, name(id)) : h("span", { class: "mono" }, `${id.slice(0, 8)}…`),
    );
  const written = (text) => h("span", { class: "as-written" }, text);
  // the service writes how a passkey was added behind the name it was given
  const ADDED = [
    [", in place of the others", t("adm.log.key.alone")],
    [", with the one-time code", t("adm.log.key.code")],
  ];
  // one line of the log as one sentence: what was done, and to whom or to what
  function said(a, about) {
    const [words, alone] = Object.hasOwn(ACTIONS, a.action) ? ACTIONS[a.action] : [`${a.action} %1`],
      what = (to) => put(words, null, to);
    // on a page about one person the sentence is about them already
    if (a.target === about && alone) return [alone];
    if (!a.target) return what(null);
    if (a.action === "search" && !ID.test(a.target)) return what(written(t("adm.quoted", a.target)));
    if (a.action === "key_added") {
      let name = a.target;
      const how = [];
      for (const [end, words] of ADDED)
        if (name.endsWith(end)) {
          name = name.slice(0, -end.length);
          how.unshift(h("span", { class: "muted" }, words));
        }
      return [...what(written(name)), ...how];
    }
    const [first, ...rest] = a.target.split(" ");
    if (a.action.startsWith("collection_")) {
      const id = rest.at(-1) ?? first,
        link = h("a", { class: "link", href: `#discover/collections/${id}` }, id);
      return [...what(link), ID.test(first) ? account(first) : null];
    }
    // a badge, then whose it is, or the day accounts have to be older than
    if (a.action.startsWith("badge_")) {
      const [to] = rest,
        whom = ID.test(to) ? account(to) : Number(to) ? t("adm.log.before", date(Number(to))) : t("adm.log.nobody");
      return [...what(nameOf(first)), about ? null : h("span", { class: "muted" }, whom)];
    }
    if (a.action.startsWith("shelf_")) {
      const [place, id] = rest;
      return what(commas([KIND[first] ?? first, SHELF[place] ?? place, id === "order" ? t("adm.log.shelf.order") : id]));
    }
    // a week is named by its Monday
    if (a.action.startsWith("week_") && /^\d{4}-\d\d-\d\d$/.test(a.target)) return what(date(Date.parse(`${a.target}T12:00:00Z`)));
    if (ID.test(first)) return [...what(account(first)), rest.length ? h("span", { class: "muted" }, rest.join(" ")) : null];
    return what(written(a.target));
  }
  // looks one after another by the same admin at the same person on the same day are one line: "3 times"
  function grouped(list) {
    const out = [];
    for (const a of list) {
      const last = out.at(-1),
        day = new Date(a.at).toDateString();
      if (last && LOOKS.has(a.action) && last.action === a.action && last.admin === a.admin && last.target === a.target && last.day === day)
        last.times++;
      else out.push({ ...a, day, times: 1 });
    }
    return out;
  }
  const lines = (list, about) =>
    h(
      "ul",
      { class: "log" },
      grouped(list).map((a) =>
        h(
          "li",
          {},
          h("time", { datetime: new Date(a.at).toISOString() }, clock(a.at)),
          h("span", { class: "log__who" }, a.name ? who({ id: a.admin, name: a.name }) : h("span", { class: "mono" }, a.admin.slice(0, 8))),
          h(
            "span",
            { class: "said" },
            ...said(a, about).filter(Boolean),
            a.times > 1 ? h("span", { class: "muted" }, times(a.times)) : null,
          ),
        ),
      ),
    );
  async function ask(kind, target, before) {
    const q = new URLSearchParams();
    if (kind) q.set("kind", kind);
    if (target) q.set("target", target);
    if (before) q.set("before", before);
    const [got] = await Promise.all([call(`/admin/audit${q.size ? `?${q}` : ""}`).then((r) => shaped(r, "audit:list")), learn()]);
    for (const a of got.audit) if (a.name) meet([{ id: a.admin, name: a.name }]);
    return got;
  }

  // the whole log, or all of it about one account
  async function page(out, target) {
    let kind = "",
      entries = [],
      next = null,
      turn = 0;
    if (target && !ID.test(target)) target = "";
    const list = h("div", {}),
      status = h("p", { class: "sr", role: "status" }),
      more = h("button", { class: "btn btn--sm", type: "button", hidden: true }, t("adm.older")),
      field = h("input", {
        class: "field",
        type: "search",
        maxlength: 36,
        placeholder: t("adm.log.field"),
        "aria-label": t("adm.log.fieldLong"),
        autocomplete: "off",
        spellcheck: "false",
      }),
      b = h("button", { class: "btn" }, t("adm.log.filter")),
      form = h("form", { class: "find", role: "search" }, field, b);
    const load = async (fresh) => {
      const mine = ++turn,
        got = await ask(kind, target, fresh ? null : next);
      if (mine !== turn) return;
      entries = fresh ? got.audit : [...entries, ...got.audit];
      next = got.next ?? null;
      more.hidden = !next;
      list.replaceChildren(
        entries.length ? lines(entries, "") : empty(target ? t("adm.log.none.about") : kind ? t("adm.log.none.looks") : t("adm.log.none")),
      );
      status.textContent = next ? plural("adm.log.countMore", entries.length) : plural("adm.log.count", entries.length);
    };
    more.addEventListener(
      "click",
      hold(more, () => load(false).catch(() => {})),
    );
    form.addEventListener("submit", (e) => e.preventDefault());
    // A Minecraft ID is used as it is, and so is a name this page has seen. Any other name is looked up: that is a
    // search, and like every search it is written to the log.
    form.addEventListener(
      "submit",
      hold(b, async () => {
        const typed = field.value.trim(),
          plain = typed.replaceAll("-", "").toLowerCase(),
          same = () => [...known].find(([, p]) => p.name?.toLowerCase() === typed.toLowerCase())?.[0];
        if (!typed) return void (location.hash = "#service/log");
        let id = ID.test(plain) ? plain : same();
        if (!id) {
          if (!/^[A-Za-z0-9_]{1,16}$/.test(typed)) return note(t("adm.log.type"));
          const found = await call(`/admin/users?q=${encodeURIComponent(typed)}`).catch(() => null);
          if (!found) return;
          meet(found.users ?? []);
          id = same();
          if (!id) return note(t("adm.nobody", typed));
        }
        location.hash = `#service/log/${id}`;
      }),
    );
    await learn();
    out.replaceChildren(
      part(
        t("adm.service.log"),
        t("adm.log.about"),
        h(
          "div",
          { class: "bar-l" },
          target
            ? h(
                "p",
                { class: "log__only" },
                ...put(
                  t("adm.log.only"),
                  null,
                  h(
                    "a",
                    { class: "who who--go", href: `#person/${target}` },
                    face({ id: target, name: name(target) ?? "?" }, "xs"),
                    written(name(target) ?? target.slice(0, 8)),
                  ),
                ),
                h("a", { class: "link", href: "#service/log" }, t("adm.log.everything")),
              )
            : choose(
                t("adm.log.which"),
                [
                  ["", t("adm.log.changes")],
                  ["looks", t("adm.log.looks")],
                ],
                kind,
                (k) => ((kind = k), load(true).catch(() => {})),
              ),
          form,
        ),
        status,
        list,
        more,
      ),
    );
    await load(true);
  }
  // the latest about one person, for their own page
  async function about(id, out) {
    out.replaceChildren(empty(t("adm.log.reading")));
    try {
      const got = await ask("", id);
      const n = grouped(got.audit).length;
      out.replaceChildren(
        got.audit.length ? lines(got.audit.slice(0, 8), id) : empty(t("adm.log.nothing")),
        ...(n > 8 || got.next ? [h("a", { class: "link", href: `#service/log/${id}` }, t("adm.log.all"))] : []),
      );
    } catch {
      out.replaceChildren(empty(t("adm.log.unread")));
    }
  }
  /** The last `n` changes into `out`, whoever made them; false when there are none. */
  async function latest(out, n) {
    const { audit } = await ask("", "");
    out.replaceChildren(lines(audit.slice(0, n), ""));
    return audit.length > 0;
  }
  // who looked at somebody, for the fold under what was changed
  async function looks(id, out) {
    out.replaceChildren(empty(t("adm.log.reading")));
    try {
      const got = await ask("looks", id);
      out.replaceChildren(got.audit.length ? lines(got.audit, id) : empty(t("adm.log.none.looks")));
    } catch {
      out.replaceChildren(empty(t("adm.log.unread")));
    }
  }
  return { page, about, latest, looks };
}
