// Friends: who asks, who is here and what they play, everybody else, and the people you follow. What somebody is doing
// is said in words. The lists come from the service's live line (account.js) and are only redrawn when they changed.
import { api, shaped } from "./_api.js";
import { $, $$, ago, ask, count, facts, failed, h, hold, icon, loader } from "./_dom.js";
import { mixed, t } from "./_say.js";
import more from "../icons/ellipsis.svg";
import check from "../icons/check.svg";
import minus from "../icons/user-minus.svg";
import ban from "../icons/ban.svg";
import { face } from "./_face.js";
import { bust } from "./_figure.js";
import { marks } from "./_badges.js";
import { act, note } from "./_account-kit.js";
import { monthOf } from "./_life.js";

const LISTS = "[data-requests], [data-friends], [data-following], [data-followers], [data-outgoing], [data-imported], [data-blocked]";
// from this many on, a list is searched and sorted rather than read
const MANY = 10;
const KEYS = ["friends:list", "incoming:list", "outgoing:list", "imported:list", "blocked:list"];
const INVITE = t("acc.friends.invite");
const order = { playing: 0, idle: 1, open: 1, offline: 2 };

/** The lists as they came, with something to call everybody: Portal knows some people only by their account. */
export function lists(data) {
  const all = shaped(data, ...KEYS);
  for (const key of ["friends", "incoming", "outgoing", "imported", "blocked"])
    all[key] = all[key].map((one) =>
      one.name ? one : { ...one, name: t("acc.friends.unnamed", String(one.id ?? one.remote ?? "").slice(-4)) },
    );
  return all;
}
/** [what a friend is doing, the rest of it] */
export function say(f) {
  if (f.state === "playing")
    return [
      t("acc.friends.playing", f.game?.name || "Minecraft"),
      facts(
        f.game ? `${f.game.minecraft ?? ""} ${loader(f.game.loader)}`.trim() : "",
        f.join === "open" ? t("acc.friends.worldOpen") : f.join === "ask" ? t("acc.friends.worldAsks") : "",
      ),
    ];
  return [f.state === "offline" ? t("acc.friends.offline") : t("acc.friends.idle"), ""];
}

/** `open()`: whether somebody has a page here to open. `heard(lists)`: they changed. `chat()`: messages, once they are there. */
export function friends({ open, heard, chat = () => null }) {
  let now = null,
    seen = "",
    asked = 0,
    latest = null,
    held = 0;

  // what is changed here changes the lists, and what went wrong is said beside them
  async function change(run) {
    try {
      await run();
      await load();
      return true;
    } catch (e) {
      note($("[data-add-note]"), e.message, "bad");
      return false;
    }
  }
  const remove = async (f, back) =>
    (await ask({
      title: t("acc.friends.removeWho", f.name),
      body: t("acc.friends.removeBody"),
      yes: t("acc.c.remove"),
      danger: true,
      back,
    })) && change(() => api(`/friends/${f.id}`, { method: "DELETE" }));
  const block = async (f, back) =>
    (await ask({
      title: t("acc.friends.blockWho", f.name),
      body: t("acc.friends.blockBody"),
      yes: t("acc.friends.block"),
      danger: true,
      back,
    })) && change(() => api(`/blocks/${f.id}`, { method: "PUT" }));
  function menu(f) {
    const back = h("summary", { class: "btn btn--ghost btn--sm btn--icon", "aria-label": t("acc.c.moreFor", f.name) }, icon(more));
    return h(
      "details",
      { class: "more" },
      back,
      h(
        "div",
        { class: "more__menu" },
        act(t("acc.friends.remove"), minus, () => remove(f, back), ""),
        act(t("acc.friends.block"), ban, () => block(f, back), ""),
      ),
    );
  }

  /** What can be done with a friend: write to them, and the rest behind a press. */
  const can = (f) => [f.chat ? chat()?.button(f) : null, menu(f)].filter(Boolean);
  const part = (title, items, cls = "rows") =>
    items.length ? [h("section", { class: "fr__part" }, h("h2", {}, title), h("ul", { class: cls }, items))] : [];
  // the name opens their page, and the whole line with it
  const name = (p) => {
    const words = h("span", { class: "as-written" }, p.name);
    return h("strong", {}, open() && p.id && !p.shut ? h("a", { class: "whole", href: `#person/${p.id}` }, words) : words, marks(p.badges));
  };
  const row = (p, words, go) =>
    h(
      "li",
      { class: "row", "data-k": p.id ?? p.remote ?? p.name },
      face(p, "s"),
      h("div", { class: "row__main" }, name(p), words ? h("span", {}, words) : null),
      h("div", { class: "row__go" }, go),
    );
  function here(f) {
    const [doing, rest] = say(f);
    return h(
      "li",
      { class: "here", "data-k": f.id },
      bust(f),
      h(
        "div",
        { class: "here__say" },
        name(f),
        h("span", { class: f.state === "playing" ? "is-playing" : null }, doing),
        rest ? h("small", {}, rest) : null,
        f.confirmed === false ? h("small", {}, INVITE) : null,
      ),
      h("div", { class: "here__go" }, can(f)),
    );
  }

  // ---- the friends themselves, searched and sorted ----
  const find = $("[data-search]"),
    sort = $("[data-sort]");
  const quiet = (p) => (p.confirmed === false ? INVITE : p.friendsSince ? t("acc.friends.since", monthOf(p.friendsSince)) : "");
  function people() {
    const all = now?.friends ?? [],
      typed = all.length < MANY ? "" : find.value.trim().toLowerCase(),
      by = all.length < MANY ? "here" : sort.value,
      got = all.filter((p) => p.name.toLowerCase().includes(typed)),
      name = (a, b) => a.name.localeCompare(b.name);
    got.sort(
      by === "since"
        ? (a, b) => (b.friendsSince ?? 0) - (a.friendsSince ?? 0) || name(a, b)
        : (a, b) => (by === "here" && order[a.state] - order[b.state]) || name(a, b),
    );
    const on = got.filter((p) => p.state !== "offline"),
      off = got.filter((p) => p.state === "offline");
    const lists =
      by === "here"
        ? [
            ...part(t("acc.friends.onlineList"), on.map(here), "heres"),
            ...part(
              on.length ? t("acc.friends.others") : t("acc.friends.yours"),
              off.map((p) => row(p, quiet(p), can(p))),
              "rows rows--two",
            ),
          ]
        : part(
            t("acc.friends.yours"),
            got.map((p) => row(p, p.state === "offline" ? quiet(p) : say(p)[0], can(p))),
            "rows rows--two",
          );
    $("[data-friends]").replaceChildren(
      ...(got.length
        ? lists
        : [
            all.length
              ? h("p", { class: "empty" }, t("acc.friends.noMatch", find.value.trim()))
              : h("div", { class: "nothing" }, h("h2", {}, t("acc.friends.none")), h("p", {}, t("acc.friends.noneBody"))),
          ]),
    );
  }
  find.addEventListener("input", people);
  sort.addEventListener("change", people);

  // ---- the other lists, each behind a press ----
  let at = "";
  const tab = (view, n) => {
    $(`[data-fr-nav] [data-view="${view}"] small`).textContent = n ? count(n) : "";
    // nobody waits and nobody is blocked: nothing to open
    if (view === "waiting" || view === "blocked") $(`[data-fr-nav] [data-view="${view}"]`).hidden = !n && at !== view;
  };
  function view(to = "") {
    at = $(`[data-fr="${CSS.escape(to)}"]`) ? to : "";
    for (const box of $$("[data-fr]")) box.hidden = box.dataset.fr !== at;
    for (const a of $$("[data-fr-nav] a"))
      a.hash = a.dataset.view === "messages" ? "messages" : a.dataset.view ? `friends/${a.dataset.view}` : "friends";
    for (const a of $$("[data-fr-nav] a"))
      a.dataset.view === at ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    if (now) (tab("waiting", now.outgoing.length + now.imported.length), tab("blocked", now.blocked.length));
    // whoever is writing has no use for the people they follow
    return at === "messages" ? undefined : follows();
  }

  /** Beside Friends in the menu: how many ask or wrote, else how many friends there are. `written`: messages not read yet. */
  let written = 0;
  function news() {
    const waits = (now?.incoming.length ?? 0) + written,
      all = now?.friends.length ?? 0;
    $('[data-n="friends"]').textContent = waits ? t("acc.c.nNew", count(waits)) : all ? count(all) : "";
  }

  function draw() {
    const f = now;
    // a redraw replaces every row; whoever had the keyboard's place in one gets it back, or the nearest thing to it
    const every = () => $$(LISTS).flatMap((b) => $$("[data-k]", b));
    const was = document.activeElement?.closest?.(LISTS) ? document.activeElement : null,
      k = was?.closest("[data-k]")?.dataset.k,
      text = was?.textContent,
      place = was ? every().indexOf(was.closest("[data-k]")) : -1;
    const all = f.friends,
      on = all.filter((p) => p.state !== "offline"),
      playing = on.filter((p) => p.state === "playing").length;
    news();
    $("[data-say]").textContent = !all.length
      ? ""
      : !on.length
        ? t("acc.friends.noneOnline", count(all.length))
        : playing
          ? t("acc.friends.onlinePlaying", count(on.length), count(all.length), count(playing))
          : t("acc.friends.nOnline", count(on.length), count(all.length));
    tab("", all.length);
    tab("waiting", f.outgoing.length + f.imported.length);
    tab("blocked", f.blocked.length);
    $("[data-tools]").hidden = all.length < MANY;
    $("[data-requests]").replaceChildren(
      ...f.incoming.map((r) =>
        h(
          "div",
          { class: "wants", "data-k": r.id },
          bust(r),
          h(
            "div",
            { class: "wants__say" },
            h("h2", {}, ...mixed(t("acc.friends.wants"), name(r))),
            h("p", {}, t("acc.friends.asked", ago(r.created))),
          ),
          h(
            "div",
            { class: "row__go" },
            act(
              t("acc.friends.accept"),
              check,
              () => change(() => api(`/friends/requests/${r.id}/accept`, { method: "POST" })),
              "btn btn--primary",
              t("acc.friends.acceptWho", r.name),
            ),
            act(
              t("acc.friends.decline"),
              null,
              () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })),
              "btn",
              t("acc.friends.declineWho", r.name),
            ),
          ),
        ),
      ),
    );
    people();
    $("[data-outgoing]").replaceChildren(
      ...part(
        t("acc.friends.waiting"),
        f.outgoing.map((r) =>
          row(
            r,
            t("acc.friends.asked", ago(r.created)),
            act(
              t("acc.c.cancel"),
              null,
              () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })),
              undefined,
              t("acc.friends.cancelWho", r.name),
            ),
          ),
        ),
      ),
    );
    $("[data-imported]").replaceChildren(
      ...part(
        t("acc.friends.modrinth"),
        f.imported.map((r) =>
          row(
            r,
            t("acc.friends.modrinthBody"),
            act(
              t("acc.friends.forget"),
              null,
              () =>
                change(() =>
                  api(`/friends/imported/${encodeURIComponent(r.provider)}/${encodeURIComponent(r.remote)}`, { method: "DELETE" }),
                ),
              undefined,
              t("acc.friends.forgetWho", r.name),
            ),
          ),
        ),
      ),
    );
    $("[data-blocked]").replaceChildren(
      ...part(
        t("acc.friends.blocked"),
        f.blocked.map((r) =>
          row(
            { ...r, shut: true },
            "",
            act(
              t("acc.friends.unblock"),
              null,
              () => change(() => api(`/blocks/${r.id}`, { method: "DELETE" })),
              undefined,
              t("acc.friends.unblockWho", r.name),
            ),
          ),
        ),
      ),
    );
    if (was && !was.isConnected) {
      // the same row if it is still there; if it is gone (removed, blocked, answered), the row that moved into its place
      const rows = every(),
        same = k != null && rows.find((r) => r.dataset.k === k),
        near = rows[Math.min(place, rows.length - 1)],
        can = "a, button, summary";
      (
        (same && $$(can, same).find((b) => b.textContent === text)) ||
        (same && $(can, same)) ||
        (near && $(can, near)) ||
        $("[data-add] input")
      )?.focus({ preventScroll: true });
    }
  }

  // `quiet` is a refresh nobody asked for.
  async function load(quiet = false) {
    const mine = ++asked;
    let next;
    try {
      next = lists(await api("/friends"));
    } catch (e) {
      if (mine === asked && !now) $("[data-friends]").replaceChildren(failed(e, () => load().catch(() => {})));
      throw e;
    }
    // somebody asked again while this answer was on its way: that later answer is the one to show
    if (mine !== asked) return;
    show(next, quiet);
  }
  function show(next, quiet) {
    latest = next;
    clearTimeout(held);
    const text = JSON.stringify(next);
    if (text === seen) return;
    // a refresh in the background never moves rows out from under a pointer or the keyboard:
    // it waits until neither is in the lists, so a press lands on the person it was aimed at
    if (quiet && now && $$(LISTS).some((b) => b.matches(":hover") || b.contains(document.activeElement))) {
      held = setTimeout(() => show(latest, true), 1500);
      return;
    }
    seen = text;
    now = next;
    draw();
    heard(now);
  }

  // ---- the people you follow, and who follows you: read when the page is opened, for a service that has them ----
  async function follows() {
    const [box, theirs] = [$("[data-following]"), $("[data-followers]")];
    if (!open()) return;
    let got;
    try {
      got = shaped(await api("/follows?seen=1"), "following:list", "followers:list");
    } catch (e) {
      return box.replaceChildren(...(e.status === 404 ? [] : [failed(e, follows)]));
    }
    const gone = (path) => async () => {
      try {
        await api(path, { method: "DELETE" });
      } catch (e) {
        note($("[data-add-note]"), e.message, "bad");
      }
      await follows();
    };
    tab("following", got.following.length);
    tab("followers", got.followers.length);
    const none = (text) => [h("p", { class: "empty" }, text)];
    box.replaceChildren(
      ...(got.following.length ? [] : none(t("acc.friends.noFollowing"))),
      ...part(
        t("acc.friends.youFollow"),
        got.following.map((p) =>
          row(
            p,
            p.open ? t("acc.c.since", monthOf(p.at)) : t("acc.friends.private"),
            act(t("acc.friends.unfollow"), null, gone(`/follows/${p.id}`), undefined, t("acc.friends.unfollowWho", p.name)),
          ),
        ),
        "rows rows--two",
      ),
    );
    theirs.replaceChildren(
      ...(got.followers.length ? [] : none(t("acc.friends.noFollowers"))),
      ...part(
        t("acc.friends.followYou"),
        got.followers.map((p) =>
          row(
            p,
            p.isNew ? t("acc.friends.newSince", monthOf(p.at)) : t("acc.c.since", monthOf(p.at)),
            act(t("acc.c.remove"), null, gone(`/followers/${p.id}`), undefined, t("acc.friends.unfollower", p.name)),
          ),
        ),
        "rows rows--two",
      ),
    );
  }

  const form = $("[data-add]"),
    said = $("[data-add-note]");
  said.id ||= "add-note";
  form.elements.name.setAttribute("aria-describedby", said.id);
  const add = hold($("button", form), async () => {
    const input = form.elements.name,
      who = input.value.trim();
    if (!who) return;
    if (!/^[A-Za-z0-9_]{1,16}$/.test(who)) return note(said, t("acc.friends.badName"), "bad");
    try {
      const r = await api("/friends/requests", { method: "POST", body: { name: who } });
      input.value = "";
      input.removeAttribute("aria-invalid");
      await load().catch(() => {});
      note(said, r.status === "friends" ? t("acc.friends.now", who) : t("acc.friends.sent", who), "good");
    } catch (err) {
      input.setAttribute("aria-invalid", "true");
      note(said, err.message, "bad");
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    add();
  });

  return {
    load,
    show,
    follows,
    view,
    remove,
    block,
    opens: open,
    wrote(n) {
      if (n !== written) ((written = n), news());
    },
    /** Whether somebody can be written to is another thing now. The rows show nothing of it, so none is drawn again. */
    stands(id, chat) {
      for (const all of [now, latest]) for (const f of all?.friends ?? []) if (f.id === id) f.chat = chat;
      if (now) seen = JSON.stringify(now);
    },
    get now() {
      return now;
    },
    get latest() {
      return latest;
    },
    redraw: () => now && draw(),
  };
}
