// The log: what admins changed, and every look at one person. Nobody can remove an entry.
import { shaped } from "./_api.js";
import { clock, h, hold } from "./_dom.js";
import { nameOf } from "./_admin-badges.js";
import { choose, count, date, empty, part, who } from "./_admin-kit.js";
import { face } from "./_face.js";

// What each line means. A change is always written down; a look at one person once an hour, and those have a list of
// their own so the rest of the log stays about what matters. A section adds its own words here.
export const ACTIONS = {
  key_added: "Added a passkey:",
  key_removed: "Removed the passkey",
  suspend: "Suspended",
  unsuspend: "Lifted the suspension of",
  close_lines: "Closed everybody's live connections",
  relay_on: "Turned the relay on",
  relay_off: "Turned the relay off",
  agent_on: "Turned counting inside the game on",
  agent_off: "Turned counting inside the game off",
  agent_on_for: "Turned counting inside the game on for",
  agent_off_for: "Turned counting inside the game off for",
  shelf_put: "Changed Discover:",
  shelf_drop: "Took off Discover:",
  collection_put: "Saved the collection",
  collection_drop: "Deleted the collection",
  collection_out: "Published or unpublished the collection",
  collection_editor: "Changed who can edit the collection",
  collection_maker: "Changed whose collection it is:",
  collection_keep: "Kept the reported collection",
  collection_off: "Took down the collection",
  collection_allow: "Lets this collection be published again:",
  collection_mute: "Stopped from writing, for a collection:",
  week_plan: "Chose the collections of the week from",
  week_clear: "Back to random for the week from",
  week_draw: "Picked other collections for the week from",
  review_keep: "Kept the review by",
  review_clear: "Removed the words of a review by",
  review_remove: "Removed the review by",
  review_mute: "Stopped from writing reviews:",
  maker_give: "Named as maker:",
  maker_take: "No longer a maker:",
  words_keep: "Kept the profile text of",
  words_clear: "Removed the profile text of",
  words_again: "Took back a decision about the profile text of",
  words_close: "Closed reports about a profile text that was gone already:",
  mute: "Stopped from writing on their profile:",
  unmute: "May write on their profile again:",
  line_keep: "Kept a line in a guest book:",
  line_remove: "Removed a line from a guest book:",
  line_mute: "Stopped somebody from writing, for a line in a guest book:",
  skin_keep: "Kept a reported skin:",
  skin_bar: "Took a reported skin off every profile:",
  badge_give: "Gave a badge:",
  badge_take: "Removed a badge:",
  badge_rule: "Changed who has a badge for being early:",
  admin_add: "Made an admin:",
  admin_drop: "No longer an admin:",
  admin_code: "Made a new passkey code for",
  search: "Searched for",
  inspect: "Looked into the account of",
  "stats.view": "Looked at the statistics of",
  // written down before December 2026, when opening a page was a look too
  online: "Looked at who is online",
  worlds: "Looked at open worlds",
  list: "Looked at the list of accounts",
  stats: "Looked at the player base",
  retention: "Looked at who comes back",
};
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
      { class: "who who--go", href: `#service/log/${id}`, title: id, "aria-label": `${name(id) ?? id}: only entries about this account` },
      face({ id, name: name(id) ?? "?" }, "xs"),
      name(id) ? h("span", { class: "as-written" }, name(id)) : h("span", { class: "mono" }, `${id.slice(0, 8)}…`),
    );
  // one line of the log as one sentence: what was done, and to whom or to what
  function said(a, about) {
    const what = ACTIONS[a.action] ?? a.action;
    if (!a.target) return [what];
    // on a page about one person the sentence is about them already
    if (a.target === about)
      return [
        what
          .replace(/( of|:)$/, "")
          .replace(/^Looked into the account$/, "Looked into their account")
          .replace(/^Looked at the statistics$/, "Looked at their statistics")
          .replace(/^Lifted the suspension$/, "Lifted their suspension")
          .replace(/^Suspended$/, "Suspended them"),
      ];
    if (a.action === "search" && !ID.test(a.target)) return [what, h("span", { class: "as-written" }, `“${a.target}”`)];
    const [first, ...rest] = a.target.split(" ");
    if (a.action.startsWith("collection_")) {
      const id = rest.at(-1) ?? first;
      return [what, h("a", { class: "link", href: `#discover/collections/${id}` }, id), ID.test(first) ? account(first) : null];
    }
    // a badge, then whose it is, or the day accounts have to be older than
    if (a.action.startsWith("badge_")) {
      const [to] = rest,
        whom = ID.test(to) ? account(to) : Number(to) ? `accounts from before ${date(Number(to))}` : "nobody";
      return about ? [what.replace(/:$/, ""), nameOf(first)] : [what, nameOf(first), h("span", { class: "muted" }, whom)];
    }
    if (ID.test(first)) return [what, account(first), rest.length ? h("span", { class: "muted" }, rest.join(" ")) : null];
    return [what, h("span", { class: "as-written" }, a.target)];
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
            a.times > 1 ? h("span", { class: "muted" }, `${a.times} times`) : null,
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
      more = h("button", { class: "btn btn--sm", type: "button", hidden: true }, "Show older"),
      field = h("input", {
        class: "field",
        type: "search",
        maxlength: 36,
        placeholder: "Name or Minecraft ID",
        "aria-label": "Only entries about one account, by Minecraft name or ID",
        autocomplete: "off",
        spellcheck: "false",
      }),
      b = h("button", { class: "btn" }, "Filter"),
      form = h("form", { class: "find", role: "search" }, field, b);
    const load = async (fresh) => {
      const t = ++turn,
        got = await ask(kind, target, fresh ? null : next);
      if (t !== turn) return;
      entries = fresh ? got.audit : [...entries, ...got.audit];
      next = got.next ?? null;
      more.hidden = !next;
      list.replaceChildren(
        entries.length
          ? lines(entries, "")
          : empty(target ? "Nothing about this account." : kind ? "No looks at one person yet." : "No changes yet."),
      );
      status.textContent = `${count(entries.length)}${next ? " or more" : ""} ${entries.length === 1 ? "entry" : "entries"}`;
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
          if (!/^[A-Za-z0-9_]{1,16}$/.test(typed)) return note("Type a Minecraft name or ID.");
          const found = await call(`/admin/users?q=${encodeURIComponent(typed)}`).catch(() => null);
          if (!found) return;
          meet(found.users ?? []);
          id = same();
          if (!id) return note(`Nobody called ${typed} has a Portal account.`);
        }
        location.hash = `#service/log/${id}`;
      }),
    );
    await learn();
    out.replaceChildren(
      part(
        "Log",
        "What admins changed, and each look at one person: once an hour for each admin and person. Kept for a year, and nobody can remove an entry.",
        h(
          "div",
          { class: "bar-l" },
          target
            ? h(
                "p",
                { class: "log__only" },
                "Only about ",
                h(
                  "a",
                  { class: "who who--go", href: `#person/${target}` },
                  face({ id: target, name: name(target) ?? "?" }, "xs"),
                  h("span", { class: "as-written" }, name(target) ?? target.slice(0, 8)),
                ),
                h("a", { class: "link", href: "#service/log" }, "Show everything"),
              )
            : choose(
                "Which entries",
                [
                  ["", "Changes"],
                  ["looks", "Looks"],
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
    out.replaceChildren(empty("Reading the log."));
    try {
      const got = await ask("", id);
      const n = grouped(got.audit).length;
      out.replaceChildren(
        got.audit.length ? lines(got.audit.slice(0, 8), id) : empty("Nothing yet."),
        ...(n > 8 || got.next ? [h("a", { class: "link", href: `#service/log/${id}` }, "Everything about them")] : []),
      );
    } catch {
      out.replaceChildren(empty("The log could not be read just now."));
    }
  }
  return { page, about };
}
