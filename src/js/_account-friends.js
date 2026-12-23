// Friends: who asks, who is here and what they play, everybody else, and the people you follow. What somebody is doing
// is said in words. The lists come from the service's live line (account.js) and are only redrawn when they changed.
import { api, shaped } from "./_api.js";
import { $, $$, ago, ask, count, failed, h, hold, icon, loader } from "./_dom.js";
import more from "../icons/ellipsis.svg";
import check from "../icons/check.svg";
import minus from "../icons/user-minus.svg";
import ban from "../icons/ban.svg";
import { face } from "./_face.js";
import { bust } from "./_figure.js";
import { marks } from "./_badges.js";
import { act, note } from "./_account-kit.js";
import { monthOf } from "./_life.js";

const LISTS = "[data-requests], [data-friends], [data-follows], [data-outgoing], [data-imported], [data-blocked]";
const KEYS = ["friends:list", "incoming:list", "outgoing:list", "imported:list", "blocked:list"];
const INVITE = "Invite them once from the launcher to let them straight into your worlds";
const order = { playing: 0, idle: 1, open: 1, offline: 2 };

/** The lists as they came, with something to call everybody: Portal knows some people only by their account. */
export function lists(data) {
  const all = shaped(data, ...KEYS);
  for (const key of ["friends", "incoming", "outgoing", "imported", "blocked"])
    all[key] = all[key].map((one) =>
      one.name ? one : { ...one, name: `Minecraft player ${String(one.id ?? one.remote ?? "").slice(-4)}` },
    );
  return all;
}
/** [what a friend is doing, the rest of it] */
export function say(f) {
  if (f.state === "playing")
    return [
      `Playing ${f.game?.name || "Minecraft"}`,
      [
        f.game ? `${f.game.minecraft ?? ""} ${loader(f.game.loader)}`.trim() : "",
        f.join === "open" ? "world open to friends" : f.join === "ask" ? "world open, asks first" : "",
      ]
        .filter(Boolean)
        .join(", "),
    ];
  return [f.state === "offline" ? "Offline" : "In the launcher", ""];
}

/** `open()`: whether somebody has a page here to open. `heard(lists)`: they changed. */
export function friends({ open, heard }) {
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
      title: `Remove ${f.name}?`,
      body: "You stop seeing each other online, and lines you wrote in each other's guest books go for good. You can add them again later.",
      yes: "Remove",
      danger: true,
      back,
    })) && change(() => api(`/friends/${f.id}`, { method: "DELETE" }));
  const block = async (f, back) =>
    (await ask({
      title: `Block ${f.name}?`,
      body: "They are removed from your friends and can't send you requests or invites. Lines you wrote in each other's guest books go for good. They are not told.",
      yes: "Block",
      danger: true,
      back,
    })) && change(() => api(`/blocks/${f.id}`, { method: "PUT" }));
  function menu(f) {
    const back = h("summary", { class: "btn btn--ghost btn--sm btn--icon", "aria-label": `More for ${f.name}` }, icon(more));
    return h(
      "details",
      { class: "more" },
      back,
      h(
        "div",
        { class: "more__menu" },
        act("Remove friend", minus, () => remove(f, back), ""),
        act("Block", ban, () => block(f, back), ""),
      ),
    );
  }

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
      menu(f),
    );
  }

  function draw() {
    const f = now;
    // a redraw replaces every row; whoever had the keyboard's place in one gets it back, or the nearest thing to it
    const every = () => $$(LISTS).flatMap((b) => $$("[data-k]", b));
    const was = document.activeElement?.closest?.(LISTS) ? document.activeElement : null,
      k = was?.closest("[data-k]")?.dataset.k,
      text = was?.textContent,
      place = was ? every().indexOf(was.closest("[data-k]")) : -1;
    const all = [...f.friends].sort((a, b) => order[a.state] - order[b.state] || a.name.localeCompare(b.name)),
      on = all.filter((p) => p.state !== "offline"),
      off = all.filter((p) => p.state === "offline"),
      playing = on.filter((p) => p.state === "playing").length,
      waits = f.incoming.length;
    $('[data-n="friends"]').textContent = waits ? `${count(waits)} new` : f.friends.length || "";
    $("[data-say]").textContent = !all.length
      ? ""
      : !on.length
        ? `${count(all.length)}, nobody here right now`
        : `${count(on.length)} of ${count(all.length)} here now${playing ? `, ${count(playing)} playing` : ""}`;
    $("[data-requests]").replaceChildren(
      ...f.incoming.map((r) =>
        h(
          "div",
          { class: "wants", "data-k": r.id },
          bust(r),
          h("div", { class: "wants__say" }, h("h2", {}, name(r), " wants to be your friend"), h("p", {}, `Asked ${ago(r.created)}`)),
          h(
            "div",
            { class: "row__go" },
            act(
              "Accept",
              check,
              () => change(() => api(`/friends/requests/${r.id}/accept`, { method: "POST" })),
              "btn btn--primary",
              r.name,
            ),
            act("Decline", null, () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })), "btn", r.name),
          ),
        ),
      ),
    );
    $("[data-friends]").replaceChildren(
      ...part("Here now", on.map(here), "heres"),
      ...part(
        on.length ? "Everybody else" : "Your friends",
        off.map((p) => row(p, p.confirmed === false ? INVITE : p.friendsSince ? `Friends since ${monthOf(p.friendsSince)}` : "", menu(p))),
        "rows rows--two",
      ),
      ...(all.length
        ? []
        : [
            h(
              "div",
              { class: "nothing" },
              h("h2", {}, "Nobody here yet"),
              h("p", {}, "Add a friend by their Minecraft name. You see what each other plays, and can join each other's worlds."),
            ),
          ]),
    );
    $("[data-outgoing]").replaceChildren(
      ...part(
        "Waiting for an answer",
        f.outgoing.map((r) =>
          row(
            r,
            `Asked ${ago(r.created)}`,
            act(
              "Cancel",
              null,
              () => change(() => api(`/friends/requests/${r.id}`, { method: "DELETE" })),
              undefined,
              `the request to ${r.name}`,
            ),
          ),
        ),
      ),
    );
    $("[data-imported]").replaceChildren(
      ...part(
        "From Modrinth, not on Portal yet",
        f.imported.map((r) =>
          row(
            r,
            "Friends here once they connect Modrinth too, or accept a request from you",
            act(
              "Forget",
              null,
              () =>
                change(() =>
                  api(`/friends/imported/${encodeURIComponent(r.provider)}/${encodeURIComponent(r.remote)}`, { method: "DELETE" }),
                ),
              undefined,
              r.name,
            ),
          ),
        ),
      ),
    );
    $("[data-blocked]").replaceChildren(
      ...part(
        "Blocked",
        f.blocked.map((r) =>
          row(
            { ...r, shut: true },
            "",
            act("Unblock", null, () => change(() => api(`/blocks/${r.id}`, { method: "DELETE" })), undefined, r.name),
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
    const box = $("[data-follows]");
    if (!open()) return box.replaceChildren();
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
    box.replaceChildren(
      ...part(
        "You follow",
        got.following.map((p) =>
          row(
            p,
            p.open ? `Since ${monthOf(p.at)}` : "Shows nothing at the moment",
            act("Stop following", null, gone(`/follows/${p.id}`), undefined, p.name),
          ),
        ),
        "rows rows--two",
      ),
      ...part(
        "Follow you",
        got.followers.map((p) =>
          row(
            p,
            `${p.isNew ? "New, since" : "Since"} ${monthOf(p.at)}`,
            act("Remove", null, gone(`/followers/${p.id}`), undefined, `${p.name} from your followers`),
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
    if (!/^[A-Za-z0-9_]{1,16}$/.test(who)) return note(said, "A Minecraft name is up to 16 letters, numbers and underscores.", "bad");
    try {
      const r = await api("/friends/requests", { method: "POST", body: { name: who } });
      input.value = "";
      input.removeAttribute("aria-invalid");
      await load().catch(() => {});
      note(
        said,
        r.status === "friends" ? `You and ${who} are friends now.` : `Request sent. If ${who} isn't on Portal yet, it waits for them.`,
        "good",
      );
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
    remove,
    block,
    get now() {
      return now;
    },
    get latest() {
      return latest;
    },
    redraw: () => now && draw(),
  };
}
