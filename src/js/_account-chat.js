// Messages between friends: the list of conversations and the one that is open, at #messages and #messages/<id>. What is
// known about them is in _talks.js, and who may write to whom is the service's to say (chat.ts in portal-api). The page
// keeps nothing: what was said before comes from a PC of yours that has Portal open, or not at all.
//
// All of it stays hidden until the line says that messages are switched on.
import { api, refused } from "./_api.js";
import { $, $$, ask, clock, count, day, h, icon } from "./_dom.js";
import { plural, region, t } from "./_say.js";
import { face } from "./_face.js";
import { act, told } from "./_account-kit.js";
import { complain } from "./_account-looks.js";
import { ASKING, DELIVERED, FAILED, HERE, KEPT_BACK, NO_PC, SENDING, SENT, SILENT } from "./_talks.js";
import { lengthOf, linesOf, looksSecret, onlyEmoji, pieces, talks } from "./_talks.js";
import back from "../icons/arrow-right.svg";
import more from "../icons/ellipsis.svg";
import down from "../icons/arrow-down.svg";
import plane from "../icons/send.svg";
import bubble from "../icons/message-circle.svg";
import silent from "../icons/volume-x.svg";
import loud from "../icons/volume-2.svg";
import flag from "../icons/flag.svg";
import ban from "../icons/ban.svg";

const ID = /^[0-9a-f]{32}$/;
/** from this many friends on, the list is searched rather than read */
const MANY = 10;
/** messages this close together, of the same person, stand under one time */
const TOGETHER = 5 * 60_000;
const MOST_ROWS = 12,
  MOST_REPORTED = 20;
const TITLE = t("acc.chat.title");

const dayStart = (ms) => new Date(ms).setHours(0, 0, 0, 0);
const time = (ms) => new Date(ms).toLocaleTimeString(region(), { hour: "numeric", minute: "2-digit" });
/** "Today", "Yesterday", or the day. */
function dayName(ms) {
  const ago = Math.round((dayStart(Date.now()) - dayStart(ms)) / 864e5);
  if (ago > 1 || ago < 0) return day(ms);
  const word = new Intl.RelativeTimeFormat(region(), { numeric: "auto" }).format(-ago, "day");
  return word[0].toLocaleUpperCase(region()) + word.slice(1);
}
/** When a conversation was last alive, short enough for a list. */
const lately = (ms) =>
  dayStart(ms) === dayStart(Date.now()) ? time(ms) : new Date(ms).toLocaleDateString(region(), { day: "numeric", month: "short" });

/** Goes on with the children `want` names, [{key, sig, make}], and touches only those that are new or changed: what is
    there already is not read out again, and keeps its place. */
export function keyed(box, want) {
  const had = new Map([...box.children].map((el) => [el.dataset.k, el]));
  let at = box.firstElementChild;
  for (const { key, sig, make } of want) {
    let el = had.get(key);
    if (el?.dataset.sig !== sig) {
      const made = make();
      Object.assign(made.dataset, { k: key, sig });
      if (el === at && el) at = el.nextElementSibling;
      el?.isConnected ? el.replaceWith(made) : box.insertBefore(made, at);
      el = made;
      if (el.nextElementSibling !== at) box.insertBefore(el, at);
    } else if (el === at) at = at.nextElementSibling;
    else box.insertBefore(el, at);
    had.delete(key);
  }
  for (const el of had.values()) el.remove();
}

/**
 * `say(message)`: asks something on the live line. `social`: the friends (_account-friends.js). `doing(friend)`: in words what
 * they are doing. `fresh(n)`: hears how many messages are new. `prefs(chat)`: hears who may write to you, "" while messages
 * are switched off. `leave()`: goes back to the friends.
 */
export function messages({ me, say, social, doing, fresh, prefs, leave }) {
  const box = $("[data-messages]"),
    tab = $("[data-chat-tab]");
  const all = talks({ ask: heardAs(say), changed: () => soon() });
  const { state } = all;
  /** the conversation that is open, "" for the list alone, null while the page is somewhere else */
  let open = null,
    frame = null,
    shown = "",
    drawing = 0,
    missed = false,
    // the first new message when it was opened, and which conversation that was looked up for: a line stands above it
    mark = "",
    marked = "",
    // the end of the conversation is in sight, so new messages come into sight as well
    low = true;

  // what the service answers on the line comes in English, as everywhere
  function heardAs(say) {
    return async (message) => {
      const got = await say(message);
      if (got.t !== "error") return got;
      const problem = await refused(409, { error: got.code, message: got.message });
      problem.after = got.retryAfter ?? 0;
      throw problem;
    };
  }
  const people = () => social.now?.friends ?? [];
  const friend = (id) => people().find((f) => f.id === id);
  const barred = (id) => (social.now?.blocked ?? []).some((one) => one.id === id);
  const person = (id) => friend(id) ?? { id, name: t("acc.friends.unnamed", id.slice(-4)), gone: true };
  const looking = () => open && !document.hidden && document.hasFocus();

  // many words of the line in one go are one drawing
  function soon() {
    if (drawing) return;
    drawing = requestAnimationFrame(() => {
      drawing = 0;
      draw();
    });
  }
  function draw() {
    tab.hidden = !state.on;
    const n = all.unread();
    $("small", tab).textContent = n ? count(n) : "";
    tab.classList.toggle("is-new", n > 0);
    fresh(n);
    prefs(state.on ? state.me : "");
    for (const a of $$("[data-talk]")) counted(a);
    for (const a of $$("[data-chat-way]")) a.hidden = !state.on;
    if (open === null) return;
    if (!state.on) return void waitOrLeave();
    if (marked !== open) {
      const one = all.talk(open || "");
      marked = open;
      mark = one.unread ? (one.list.find((m) => !m.mine && !m.seen && m.at > one.read)?.id ?? "") : "";
    }
    if (looking()) all.look(open);
    list();
    talk();
  }
  /** The button on a friend's row: how many of theirs are new. */
  function counted(a) {
    const f = friend(a.dataset.talk),
      n = state.on ? all.talk(a.dataset.talk).unread : 0,
      words = t("acc.chat.messageWho", f?.name ?? "");
    a.hidden = !state.on;
    $("small", a).textContent = n ? (n > 99 ? "99+" : count(n)) : "";
    a.classList.toggle("is-new", n > 0);
    a.setAttribute("aria-label", n ? t("acc.c.facts", words, t("acc.c.nNew", count(n))) : words);
  }

  // ---- while it is not known whether there are messages, and when there are none any more ----
  function waitOrLeave() {
    frame = null;
    if (state.known) {
      told(t("acc.err.chatOff"));
      return leave();
    }
    box.replaceChildren(
      h("p", { class: "gate__busy" }, h("span", { class: "spin", "aria-hidden": "true" }), missed ? t("acc.chat.lost") : t("acc.c.moment")),
    );
  }

  // ---- the frame, made once ----
  function build() {
    const side = h("ul", { class: "chat__list" }),
      rest = h("ul", { class: "chat__list" }),
      restName = h("h2", {}, t("acc.chat.others")),
      about = h("p", { class: "chat__about" }),
      find = h("input", {
        ...{ class: "field", type: "search", maxlength: 24, autocomplete: "off", spellcheck: "false" },
        ...{ placeholder: t("acc.friends.search"), "aria-label": t("acc.friends.search") },
      }),
      main = h("div", { class: "chat__main" });
    find.addEventListener("input", list);
    const nav = h(
      "nav",
      { class: "chat__side", "aria-label": TITLE },
      h("div", { class: "chat__find" }, find),
      side,
      restName,
      rest,
      about,
    );
    // up and down go through the list, as in any list of conversations
    nav.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key],
        rows = $$(".chat__row", nav);
      if (!step || !rows.length) return;
      e.preventDefault();
      const at = rows.indexOf(document.activeElement);
      rows[at < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, at + step))].focus();
    });
    frame = { side, rest, restName, about, find, main, root: h("div", { class: "chat box" }, nav, main) };
    shown = "";
    box.replaceChildren(frame.root);
  }

  // ---- the list ----
  const row = (p, last, n) => {
    const quiet = all.isQuiet(p.id),
      f = friend(p.id);
    const words = last ? (last.mine ? t("acc.chat.you", last.text) : last.text) : f ? doing(f)[0] : "";
    return {
      key: p.id,
      sig: JSON.stringify([p.name, words, last?.at, n, quiet, f?.state, p.id === open, lately(last?.at ?? 0)]),
      make: () =>
        h(
          "li",
          {},
          h(
            "a",
            { class: `chat__row${n ? " is-new" : ""}`, href: `#messages/${p.id}`, "aria-current": p.id === open ? "true" : null },
            face(p, "s"),
            h(
              "span",
              { class: "chat__who" },
              h("strong", { class: "as-written" }, p.name),
              h("span", { class: last ? "as-written" : null, dir: last ? "auto" : null }, words.replace(/\s+/g, " ")),
            ),
            h(
              "span",
              { class: "chat__when" },
              last ? h("time", { datetime: new Date(last.at).toISOString() }, lately(last.at)) : null,
              n
                ? h(
                    "b",
                    { class: quiet ? "is-quiet" : null },
                    h("span", { "aria-hidden": "true" }, count(n)),
                    sr(t("acc.c.nNew", count(n))),
                  )
                : quiet
                  ? h("span", { class: "chat__quiet" }, icon(silent), sr(t("acc.chat.isMuted")))
                  : null,
            ),
          ),
        ),
    };
  };
  function list() {
    if (!frame) build();
    all.list();
    const typed = frame.find.value.trim().toLowerCase(),
      fits = (p) => p.name.toLowerCase().includes(typed),
      had = all.all().filter((one) => !barred(one.id)),
      talked = had.map((one) => [person(one.id), all.last(one), one.unread]).filter(([p]) => fits(p)),
      in_ = new Set(had.map((one) => one.id)),
      others = people()
        .filter((f) => !in_.has(f.id) && f.chat === "yes" && fits(f))
        .sort((a, b) => (a.state === "offline") - (b.state === "offline") || a.name.localeCompare(b.name));
    const has = document.activeElement?.closest?.(".chat__side li")?.dataset.k;
    frame.find.parentElement.hidden = people().length < MANY && !typed;
    keyed(
      frame.side,
      talked.map((one) => row(...one)),
    );
    keyed(
      frame.rest,
      others.map((f) => row(f, null, 0)),
    );
    if (has && !frame.side.parentElement.contains(document.activeElement)) $(`li[data-k="${has}"] a`, frame.root)?.focus();
    frame.restName.hidden = !others.length || !talked.length;
    // where they are kept is said once, under the list: nobody else tells them why an empty browser is no loss
    frame.about.textContent = typed && !talked.length && !others.length ? t("acc.friends.noMatch", frame.find.value.trim()) : whereKept();
  }
  const whereKept = () =>
    state.listed === NO_PC ? t("acc.chat.noPc") : state.listed === KEPT_BACK ? t("acc.chat.keptBack") : t("acc.chat.where");

  // ---- one conversation ----
  function talk() {
    const { main, root } = frame;
    root.classList.toggle("is-open", !!open);
    if (shown !== open) {
      shown = open;
      open ? opened(main) : main.replaceChildren(none());
    }
    if (!open) {
      if (main.dataset.none !== noneYet()) main.replaceChildren(none());
      return;
    }
    head();
    log();
    foot();
  }
  // which of the three it says: no friends, no messages, or that there are some to pick from. They come in after the page.
  const noneYet = () => (!people().length ? "friends" : all.all().length ? "" : "messages");
  const none = () => {
    const any = people().length > 0;
    frame.main.dataset.none = noneYet();
    return h(
      "div",
      { class: "chat__none" },
      h("span", { class: "chat__mark" }, icon(bubble)),
      h("h2", {}, !any ? t("acc.friends.none") : all.all().length ? TITLE : t("acc.chat.none")),
      h("p", {}, any ? t("acc.chat.pick") : t("acc.friends.noneBody")),
    );
  };
  function opened(main) {
    const id = open,
      one = all.talk(id),
      p = person(id);
    delete main.dataset.none;
    low = true;
    const parts = {
      head: h("header", { class: "chat__head" }),
      list: h("ol", { class: "chat__said" }),
      top: h("div", { class: "chat__top" }),
      down: h("button", { class: "btn btn--sm chat__down", type: "button", hidden: true }, icon(down), t("acc.chat.new")),
      note: h("p", { class: "chat__note", role: "status" }),
      field: h("textarea", {
        ...{ class: "field", rows: 1, autocomplete: "off", "aria-describedby": ["chat-note", "chat-left"].join(" ") },
        ...{ placeholder: t("acc.chat.messageWho", p.name), "aria-label": t("acc.chat.messageWho", p.name) },
        // on a phone Enter starts a new line, as its keyboard shows, and the button sends
        enterkeyhint: touch() ? "enter" : "send",
      }),
      left: h("small", { class: "chat__left", id: "chat-left", hidden: true }),
      go: h("button", { class: "btn btn--primary btn--icon", "aria-label": t("acc.chat.send"), title: t("acc.chat.send") }, icon(plane)),
    };
    parts.note.id = "chat-note";
    parts.log = h("div", { class: "chat__log", tabindex: 0, role: "log", "aria-label": t("acc.chat.with", p.name) }, parts.top, parts.list);
    parts.form = h("form", { class: "chat__write" }, h("div", {}, parts.field, parts.left), parts.go);
    parts.shut = h("div", { class: "chat__shut", hidden: true });
    Object.assign(frame, parts);
    parts.field.value = one.draft;
    parts.field.addEventListener("input", () => {
      one.draft = parts.field.value;
      grow();
      foot();
    });
    parts.field.addEventListener("keydown", (e) => {
      // Enter that ends a word being composed, in Japanese say, is not Enter
      if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229 || touch()) return;
      e.preventDefault();
      parts.form.requestSubmit();
    });
    parts.form.addEventListener("submit", (e) => {
      e.preventDefault();
      write(id).catch(reportError);
    });
    parts.log.addEventListener("scroll", () => {
      const { scrollTop, scrollHeight, clientHeight } = parts.log;
      low = scrollHeight - scrollTop - clientHeight < 60;
      if (low) parts.down.hidden = true;
      // the older ones are there by the time you get to the top
      if (scrollTop < 120 && scrollHeight > clientHeight && one.older === HERE && one.more) all.older(id);
    });
    // a phone's keyboard, or a smaller window, takes from the bottom: whoever was at the newest stays there
    new ResizeObserver(() => {
      if (low) parts.log.scrollTop = parts.log.scrollHeight;
    }).observe(parts.log);
    parts.down.addEventListener("click", () => {
      parts.log.scrollTop = parts.log.scrollHeight;
      parts.field.focus();
    });
    main.replaceChildren(parts.head, parts.log, parts.down, parts.note, parts.shut, parts.form);
    grow();
  }
  const touch = () => matchMedia("(pointer: coarse)").matches;
  function grow() {
    const { field } = frame;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 150)}px`;
  }

  function head() {
    const p = person(open),
      quiet = all.isQuiet(open),
      [now, rest] = p.gone ? ["", ""] : doing(p),
      sig = JSON.stringify([p.name, now, rest, quiet, !!p.gone, social.opens()]);
    if (frame.head.dataset.sig === sig || $("details[open]", frame.head)) return;
    const had = frame.head.contains(document.activeElement);
    frame.head.dataset.sig = sig;
    const top = h("summary", { class: "btn btn--ghost btn--icon", "aria-label": t("acc.c.moreFor", p.name) }, icon(more)),
      id = open;
    const item = (label, svg, run) =>
      act(
        label,
        svg,
        async () => {
          top.parentElement.open = false;
          await run();
        },
        "",
      );
    const menu = h(
      "details",
      { class: "more" },
      top,
      h(
        "div",
        { class: "more__menu" },
        p.gone
          ? null
          : item(quiet ? t("acc.chat.unmute") : t("acc.chat.mute"), quiet ? loud : silent, async () => {
              try {
                await all.mute(id, !quiet);
                told(quiet ? t("acc.chat.unmuted", p.name) : t("acc.chat.muted", p.name));
              } catch (e) {
                told(e.message);
              }
            }),
        item(t("acc.c.report"), flag, () => report(id, top)),
        p.gone ? null : item(t("acc.friends.block"), ban, () => social.block(p, top)),
      ),
    );
    const words = h("span", { class: "as-written" }, p.name);
    frame.head.replaceChildren(
      h("a", { class: "btn btn--ghost btn--icon chat__back", href: "#messages", "aria-label": t("acc.chat.back") }, icon(back)),
      face(p, "s"),
      h(
        "div",
        {},
        h("h2", { tabindex: -1 }, social.opens() && !p.gone ? h("a", { href: `#person/${p.id}` }, words) : words),
        now ? h("p", { class: p.state === "playing" ? "is-playing" : null }, rest ? t("acc.c.facts", now, rest) : now) : null,
      ),
      menu,
    );
    if (had) top.focus();
  }

  // ---- what was said ----
  function log() {
    const one = all.talk(open),
      p = person(open),
      box = frame.log,
      was = box.scrollHeight - box.scrollTop,
      first = frame.list.firstElementChild?.dataset.k,
      newest = frame.list.lastElementChild?.dataset.k;
    top(one, p);
    const want = [];
    let before = null;
    const lastOwn = one.list.findLast((m) => m.mine && m.state !== FAILED),
      tail = lastOwn && lastOwn === one.list.findLast((m) => m.state !== FAILED) ? lastOwn : null;
    for (const m of one.list) {
      const newDay = !before || dayStart(before.at) !== dayStart(m.at);
      if (newDay) {
        const name = dayName(m.at);
        want.push({ key: `day ${dayStart(m.at)}`, sig: name, make: () => h("li", { class: "chat__day" }, h("span", {}, name)) });
      }
      if (m.id === mark) want.push({ key: "new", sig: "", make: () => h("li", { class: "chat__new" }, h("span", {}, t("acc.chat.new"))) });
      const starts = newDay || before.mine !== m.mine || m.at - before.at > TOGETHER || m.id === mark;
      want.push(bubbleOf(m, p, starts, m === tail));
      before = m;
    }
    keyed(frame.list, want);
    const now = frame.list.lastElementChild?.dataset.k;
    if (low) box.scrollTop = box.scrollHeight;
    // older ones came in above: what was being read stays where it is
    else if (first !== frame.list.firstElementChild?.dataset.k) box.scrollTop = box.scrollHeight - was;
    else if (now !== newest && one.unread) frame.down.hidden = false;
  }
  function bubbleOf(m, p, starts, tail) {
    const own = m.mine === true,
      state = m.state === FAILED ? FAILED : tail ? (m.state ?? "") : "";
    return {
      key: m.id,
      sig: JSON.stringify([m.text, starts, state, m.why ?? "", starts ? time(m.at) : "", own ? "" : p.name]),
      make: () =>
        h(
          "li",
          { class: `msg${own ? " is-mine" : ""}${starts ? " is-first" : ""}${state === FAILED ? " is-bad" : ""}` },
          starts
            ? h(
                "p",
                { class: "msg__by" },
                sr(t("acc.c.facts", own ? me.name : p.name, "")),
                h("time", { datetime: new Date(m.at).toISOString() }, time(m.at)),
              )
            : null,
          h("p", { class: `msg__words${onlyEmoji(m.text) ? " is-big" : ""}`, dir: "auto", title: clock(m.at) }, written(m.text)),
          state ? h("p", { class: "msg__state" }, stateOf(m)) : null,
        ),
    };
  }
  function stateOf(m) {
    if (m.state === SENDING) return t("acc.chat.sending");
    if (m.state === SENT) return t("acc.chat.sent");
    if (m.state === DELIVERED) return t("acc.chat.delivered");
    const id = open;
    return [
      h("span", {}, [t("acc.chat.failed"), m.why].filter(Boolean).join(" ")),
      h("button", { class: "link", type: "button", onclick: () => all.again(id, m.id) }, t("acc.c.again")),
      h("button", { class: "link", type: "button", onclick: () => all.drop(id, m.id) }, t("acc.c.delete")),
    ];
  }
  /** The words of a message, as text. An address in it is a button that asks first, unless it is a page of Portal's. */
  const written = (text) =>
    pieces(text, location.host).map((one) =>
      !one.href
        ? one.text
        : one.own
          ? h("a", { class: "link", href: one.href, target: "_blank", rel: "noopener" }, one.text)
          : h("button", { class: "link", type: "button", onclick: (e) => follow(one, e.currentTarget) }, one.text),
    );
  const follow = (one, from) =>
    ask({
      title: t("acc.chat.link"),
      body: [t("acc.chat.linkBody", one.host), h("p", { class: "chat__address", dir: "ltr" }, one.href)],
      yes: t("acc.chat.open"),
      back: from,
      aside: act(
        t("acc.chat.copy"),
        null,
        async () => {
          await navigator.clipboard.writeText(one.href);
          told(t("acc.chat.copied"));
          $("dialog.ask[open]")?.close("no");
        },
        "btn btn--ghost chat__copy",
      ),
    }).then((yes) => yes && window.open(one.href, "_blank", "noopener,noreferrer"));

  /** Above the first message: that this is the start, or where the rest is and how to get it. */
  function top(one, p) {
    const id = open,
      start = one.older === HERE && !one.more,
      sig = JSON.stringify([one.older, one.more, !!one.list.length, p.name]);
    if (frame.top.dataset.sig === sig) return;
    const had = frame.top.contains(document.activeElement);
    frame.top.dataset.sig = sig;
    const line = (text) => h("p", {}, text),
      again = (label) => act(label, null, () => all.older(id), "btn btn--sm");
    const kids =
      one.older === ASKING || one.older === ""
        ? state.up
          ? [h("p", { class: "gate__busy" }, h("span", { class: "spin", "aria-hidden": "true" }), t("acc.chat.getting"))]
          : []
        : one.older === HERE && one.more
          ? [again(t("acc.chat.older"))]
          : one.older === SILENT
            ? [line(t("acc.chat.silent")), again(t("acc.c.again"))]
            : one.older === NO_PC
              ? [line(t("acc.chat.noPc"))]
              : one.older === KEPT_BACK
                ? [line(t("acc.chat.keptBack"))]
                : [line(t("acc.chat.start", p.name))];
    // said once at the start, and wherever an empty conversation could be one
    if (start || (!one.list.length && [NO_PC, KEPT_BACK].includes(one.older))) kids.push(h("p", { class: "chat__tip" }, t("acc.chat.tip")));
    frame.top.replaceChildren(...kids);
    // the button that was pressed is gone or another one: the keyboard stays with the messages
    if (had) ($("button", frame.top) ?? frame.log).focus({ preventScroll: true });
  }

  // ---- writing ----
  function foot() {
    const f = friend(open),
      one = all.talk(open);
    // why nothing can be written, instead of the field
    const shut =
      state.me === "muted"
        ? [t("acc.err.muted")]
        : state.me === "nobody"
          ? [t("acc.chat.youOff"), act(t("acc.chat.on"), null, switchOn, "btn btn--sm btn--primary")]
          : !social.now
            ? null
            : !f
              ? [t("acc.err.chatFriends")]
              : f.chat === "off"
                ? [t("acc.chat.theyOff", f.name)]
                : f.chat === "old"
                  ? [t("acc.chat.theyOld", f.name)]
                  : f.chat === "unsure"
                    ? [t("acc.err.chatUnsure")]
                    : null;
    const sig = JSON.stringify([!!shut, state.me, f?.chat, f?.name]);
    if (frame.shut.dataset.sig !== sig) {
      const had = frame.form.contains(document.activeElement);
      frame.shut.dataset.sig = sig;
      frame.shut.replaceChildren(...(shut ? [h("p", {}, shut[0]), ...shut.slice(1)] : []));
      frame.shut.hidden = !shut;
      frame.form.hidden = !!shut;
      if (had && shut) frame.log.focus({ preventScroll: true });
    }
    // that they are away is said until you wrote once: after that it stands under the message
    const waits = one.list.some((m) => m.mine && m.state !== DELIVERED && m.state);
    const words = !state.up
      ? t("acc.chat.lost")
      : !shut && f?.state === "offline" && !waits
        ? plural("acc.chat.away", state.keep, undefined, f.name)
        : "";
    if (frame.note.textContent !== words) frame.note.textContent = words;
    const n = lengthOf(frame.field.value.trim()),
      left = state.longest - n,
      over = left < 0 || linesOf(frame.field.value.trim()) > MOST_ROWS;
    frame.left.hidden = left > 50 && !over;
    frame.left.replaceChildren(
      h("span", { "aria-hidden": "true" }, count(left)),
      sr(over ? t("acc.err.chatLong") : plural("acc.chat.left", left)),
    );
    frame.left.classList.toggle("is-bad", over);
    frame.field.setAttribute("aria-invalid", String(over));
    frame.go.setAttribute("aria-disabled", String(!n || over));
  }
  async function write(id) {
    const one = all.talk(id),
      text = frame.field.value.trim();
    if (!text) return;
    if (lengthOf(text) > state.longest || linesOf(text) > MOST_ROWS) return void told(t("acc.err.chatLong"));
    if (
      looksSecret(text) &&
      !(await ask({
        title: t("acc.chat.secret"),
        body: t("acc.chat.secretBody"),
        yes: t("acc.chat.secretYes"),
        danger: true,
        back: frame.field,
      }))
    )
      return;
    one.draft = "";
    mark = "";
    low = true;
    all.send(id, text);
    if (open !== id) return;
    frame.field.value = "";
    grow();
    foot();
    frame.field.focus({ preventScroll: true });
  }
  async function switchOn() {
    try {
      const said = await api("/me", { method: "PATCH", body: { chat: "friends" } });
      Object.assign(me.prefs, said?.prefs ?? { chat: "friends" });
      state.me = "friends";
      soon();
      frame.field.focus();
    } catch (e) {
      told(e.message);
    }
  }

  // ---- reporting ----
  async function report(id, from) {
    const p = person(id);
    // only what Portal stamped can be shown to be theirs
    const some = all
      .talk(id)
      .list.filter((m) => m.seal)
      .slice(-50);
    const newest = some.findLast((m) => !m.mine);
    if (!newest) return void told(t("acc.chat.reportNone", p.name));
    const rows = some.map((m) =>
      h(
        "label",
        { class: "pickone chat__pick" },
        h("input", { type: "checkbox", value: m.id, checked: m === newest }),
        h(
          "span",
          {},
          h("small", {}, t("acc.c.facts", m.mine ? t("acc.chat.youName") : p.name, clock(m.at))),
          h("span", { dir: "auto" }, m.text),
        ),
      ),
    );
    const list = h("div", { class: "chat__picks", role: "group", "aria-label": t("acc.chat.reportPick") }, rows);
    const sent = complain({
      title: t("acc.chat.report"),
      shown: [h("p", {}, t("acc.chat.reportPick")), list],
      after: t("acc.chat.reportBody", p.name),
      back: from,
      send(why) {
        const picked = some.filter((m, i) => rows[i].firstChild.checked);
        if (!picked.some((m) => !m.mine)) throw new Error(t("acc.chat.reportNone", p.name));
        if (picked.length > MOST_REPORTED) throw new Error(t("acc.chat.reportMost", count(MOST_REPORTED)));
        return api("/chat/report", {
          method: "POST",
          body: {
            about: id,
            why,
            item: picked.findLast((m) => !m.mine).id,
            messages: picked.map((m) => ({ id: m.id, ...(m.mine ? { mine: true } : {}), at: m.at, text: m.text, seal: m.seal })),
          },
        });
      },
    });
    // the newest are the ones it is about
    list.scrollTop = list.scrollHeight;
    if (await sent) told(t("acc.c.reported"));
  }

  // ---- the page around it ----
  const seen = () => looking() && soon();
  addEventListener("focus", seen);
  document.addEventListener("visibilitychange", seen);
  addEventListener("beforeunload", (e) => all.unsent() && e.preventDefault());
  // tomorrow, "Today" is yesterday
  setInterval(() => open !== null && !document.hidden && soon(), 60_000);

  return {
    /** The line's first word. A service without messages, or with them switched off, says nothing of them. */
    hello(m) {
      state.known = true;
      if (m.chat) all.begin(m.chat);
      else if (state.on) all.end();
      else soon();
    },
    heard(m) {
      if (m.t === "chat.can") return (social.stands(m.id, m.chat), soon(), true);
      return all.heard(m);
    },
    lost() {
      missed = true;
      state.on ? all.lost() : soon();
    },
    changed: () => state.on && soon(),
    /** Opens the list, or the conversation with `id`. */
    open(id = "") {
      open = ID.test(id) && id !== me.id ? id : "";
      box.closest(".fr").classList.toggle("is-talk", !!open);
      draw();
      return open ? t("acc.chat.with", person(open).name) : TITLE;
    },
    /** Another part of the page is open. */
    shut() {
      open = null;
      marked = "";
      box.closest(".fr").classList.remove("is-talk");
    },
    /** Where the keyboard goes after a press: to the field with a keyboard at hand, else to who it is with. */
    focus() {
      if (!open || !frame) return false;
      if (!touch() && !frame.form.hidden) frame.field.focus({ preventScroll: true });
      else $("h2", frame.head)?.focus({ preventScroll: true });
      return true;
    },
    /** The button that opens a friend's conversation, for their row. */
    button(f) {
      if (f.chat === undefined && !state.on) return null;
      const a = h(
        "a",
        { class: "btn btn--ghost btn--sm btn--icon talk", href: `#messages/${f.id}`, "data-talk": f.id, title: t("acc.chat.message") },
        icon(bubble),
        h("small", { "aria-hidden": "true" }),
      );
      counted(a);
      a.setAttribute("aria-label", t("acc.chat.messageWho", f.name));
      return a;
    },
    /** The same on their profile, in words. It is there once messages are. */
    way: (id) =>
      h(
        "a",
        { class: "btn", href: `#messages/${id}`, "data-chat-way": "", hidden: !state.on },
        icon(bubble),
        h("span", {}, t("acc.chat.message")),
      ),
  };
}
const sr = (text) => h("span", { class: "sr" }, text);
