// Profiles: what somebody wrote about themselves and others reported, and who has which badge.
import { shaped } from "./_api.js";
import { ago, ask, clock, count, day, h, hold } from "./_dom.js";
import { art } from "./_badges.js";
import { bust } from "./_figure.js";
import { desk } from "./_admin-desk.js";
import { nameOf } from "./_admin-badges.js";
import { GONE, LEFT, MUTED, SUSPENDED, commas, empty, flow, moment, parts, people, tag, who, written } from "./_admin-kit.js";
import { plural, t } from "./_say.js";

const WHYS = {
  rude: t("adm.why.rude"),
  sexual: t("adm.why.sexual"),
  private: t("adm.why.private"),
  pretending: t("adm.why.pretending"),
  other: t("adm.else"),
};
// what was decided, with the day
const DONE = {
  kept: (day) => t("adm.rep.done.kept", day),
  cleared: (day) => t("adm.rep.done.cleared", day),
  muted: (day) => t("adm.rep.done.muted", day),
  closed: (day) => t("adm.rep.done.closed", day),
};
const BEFORE = {
  kept: (n) => plural("adm.rep.before.kept", n),
  cleared: (n) => plural("adm.rep.before.cleared", n),
  muted: (n) => plural("adm.rep.before.muted", n),
  closed: (n) => plural("adm.rep.before.closed", n),
};
const SEES = {
  everyone: t("adm.rep.sees.everyone"),
  friends: t("adm.rep.sees.friends"),
  nobody: t("adm.rep.sees.nobody"),
};
const ISHIDDEN = [t("adm.rep.hidden"), true];
// what each is for, as whoever gives it needs to know it; what players read is on /help/badges
const ABOUT = {
  early: t("adm.badge.early"),
  staff: t("adm.badge.staff"),
  years: t("adm.badge.years"),
  creator: t("adm.badge.creator", count(10_000)),
  christmas: t("adm.badge.christmas"),
  maker: t("adm.badge.maker"),
  guide: t("adm.badge.guide"),
  bugs: t("adm.badge.bugs"),
  words: t("adm.badge.words"),
  tester: t("adm.badge.tester"),
  lock: t("adm.badge.lock"),
};
// what was decided about a skin or a comment
const SOCIAL_DONE = {
  kept: t("adm.social.kept"),
  removed: t("adm.social.removed"),
  muted: t("adm.social.muted"),
  barred: t("adm.social.barred"),
};
const CLEAR = t("adm.rep.clear"),
  LETTHEM = t("adm.let");
const VIEWS = ["decided", "social", "badges"];
const KEEP = t("adm.rep.keep"),
  POSTING = t("adm.social.mute"),
  DELETE = t("adm.social.delete"),
  WAITS = t("adm.rep.nothing"),
  WAITING = t("adm.rep.waiting"),
  DECIDED = t("adm.rep.decided");
const wrongLine = () => h("p", { class: "note-line is-bad", role: "alert" });
const press = (text, run, cls = "btn btn--sm", more = {}) => {
  const b = h("button", { class: cls, type: "button", ...more }, text);
  b.addEventListener("click", hold(b, run));
  return b;
};

export function profiles({ call, box, swap, title, meet, badge: mark, waits, changed, badges }) {
  const nav = h("div", {}),
    list = h("div", { class: "reports" });
  box.append(nav, list);
  let view = "waiting",
    waiting = null,
    others = null,
    // which of those that wait is open, and what was decided about the one before it
    at = 0,
    done = "",
    turn = 0;
  // what was pressed is said over the next one, so nobody has to look back whether it went through
  const decided_ = (name) => (done = name ? t("adm.desk.done", name) : t("adm.desk.doneOne"));
  const why = (reports) => commas([...new Set(reports.filter((r) => !r.done).map((r) => WHYS[r.why] ?? r.why))]);
  const newest = (reports) => Math.max(...reports.map((r) => r.at));
  const table = (all, line, view, under) => {
    const said = done;
    done = "";
    return desk(all, { line, view, under, at, done: said, open: !!said, pick: (i) => (at = i), label: WAITING });
  };
  const menu = () =>
    swap(
      nav,
      parts(
        t("adm.tab.profiles"),
        [
          ["#profiles", t("adm.rep.waiting"), waiting || null],
          ["#profiles/social", t("adm.rep.social"), others || null],
          ["#profiles/decided", DECIDED],
          ["#profiles/badges", t("adm.badges")],
        ],
        view === "waiting" ? "#profiles" : `#profiles/${view}`,
      ),
    );
  const mark_ = () => {
    mark("profiles", (waiting ?? 0) + (others ?? 0), t("adm.menu.reported"));
    menu();
  };
  const counted = (n) => ((waiting = n), mark_());
  // skins and lines are apart from what somebody wrote about themselves: another decision, and none of them hides a profile
  const items = async (done) => shaped(await call(`/admin/social${done ? "?done=1" : ""}`, { quiet: [404] }), "items:list").items;
  waits.push(async () => {
    const n = (await items(false)).length;
    ((others = n), mark_());
    return {
      n,
      words: plural("adm.todo.social", n),
      href: "#profiles/social",
      go: t("adm.todo.social.go"),
    };
  });
  async function social(mine) {
    const [open, over] = await Promise.all([items(false), items(true)]);
    if (mine !== turn) return;
    ((others = open.length), mark_());
    meet([...open, ...over].flatMap((one) => [one.about, one.page, ...one.reports.map((r) => r.by)]).filter((p) => p?.id && p.name));
    swap(
      list,
      open.some((one) => one.kind !== "chat") ? h("p", { class: "bit__about" }, t("adm.social.about")) : null,
      open.some((one) => one.kind === "chat") ? h("p", { class: "bit__about" }, t("adm.social.messages")) : null,
      open.length
        ? table(
            open,
            (one) => ({
              who: one.about,
              ...{ name: one.about.name, none: GONE, at: newest(one.reports) },
              words: commas([
                one.kind === "skin" ? t("adm.social.aSkin") : one.kind === "chat" ? t("adm.social.aMessage") : t("adm.social.aComment"),
                why(one.reports),
              ]),
            }),
            (one) => item(one, false),
          )
        : h("div", { class: "notyet" }, h("h2", {}, WAITS), h("p", {}, t("adm.social.nothing"))),
      over.length ? h("h2", { class: "bg__off" }, DECIDED) : null,
      over.length
        ? h(
            "div",
            { class: "reps" },
            over.map((one) => item(one, true)),
          )
        : null,
    );
  }
  /** Messages somebody reported, in the order they were written, each under who wrote it. The one it is about is marked. */
  function said(one, from) {
    let all = [];
    try {
      all = JSON.parse(one.words);
    } catch {
      // nothing that can be shown
    }
    if (!Array.isArray(all) || !all.length) return empty(t("adm.social.message.unread"));
    return h(
      "ol",
      { class: "rep__said" },
      all.map((m) =>
        h(
          "li",
          { class: m.this ? "is-it" : null },
          h(
            "small",
            {},
            h("strong", { class: "as-written" }, m.mine ? from : one.about.name || GONE),
            clock(m.at),
            m.this ? h("em", { class: "is-bad" }, t("adm.social.message.this")) : null,
          ),
          h("p", { class: "as-written", dir: "auto" }, m.text),
        ),
      ),
    );
  }
  function item(one, decided) {
    const skin = one.kind === "skin",
      chat = one.kind === "chat",
      // the newest report is the one whose messages came along
      from = one.reports[0]?.by.name || GONE,
      by = one.about.name || GONE,
      wrong = wrongLine();
    const decide = (what, sure) => async () => {
      if (sure && !(await ask({ danger: true, ...sure }))) return;
      wrong.textContent = "";
      try {
        await call(`/admin/social/${one.kind}/${one.item}`, { method: "PATCH", body: { what } });
        if (!decided) decided_(one.about.name);
        changed("log");
        await social(++turn);
      } catch (e) {
        wrong.textContent = e.message;
      }
    };
    return h(
      "article",
      { class: `rep${skin ? " rep--skin" : ""}${one.hidden ? " is-hidden" : ""}` },
      h(
        "a",
        { class: "rep__who", href: `#person/${one.about.id}`, tabindex: -1, "aria-hidden": "true" },
        bust(skin ? { skin: one.item } : { id: one.about.id }),
      ),
      h(
        "div",
        { class: "rep__in" },
        h(
          "header",
          {},
          h("h2", { class: "as-written" }, one.about.name ? h("a", { href: `#person/${one.about.id}` }, by) : by),
          one.hidden && !decided ? h("em", { class: "is-bad" }, ISHIDDEN[0]) : null,
        ),
        h(
          "figure",
          { class: "rep__words" },
          h(
            "figcaption",
            {},
            skin
              ? t("adm.social.skin")
              : chat
                ? t("adm.social.message", from)
                : flow(
                    one.page.name ? t("adm.social.comment", one.page.name) : t("adm.social.comment.left"),
                    one.gone && t("adm.social.gone"),
                  ),
          ),
          skin ? null : chat ? said(one, from) : h("blockquote", { class: "as-written" }, one.words),
          h(
            "ul",
            {},
            one.reports.map((r) =>
              h(
                "li",
                {},
                h("strong", {}, WHYS[r.why] ?? r.why),
                h("span", {}, commas([r.by.name || GONE, clock(r.at)])),
                r.done && h("small", {}, SOCIAL_DONE[r.done] ?? r.done),
              ),
            ),
          ),
        ),
        h(
          "div",
          { class: "rep__go" },
          decided && !(skin && one.state)
            ? null
            : [
                !decided || one.state === "barred"
                  ? press(decided ? t("adm.social.again") : chat ? t("adm.social.message.keep") : KEEP, decide("keep"))
                  : null,
                skin
                  ? one.state === "barred"
                    ? null
                    : press(
                        t("adm.social.bar"),
                        decide("bar", {
                          title: t("adm.social.bar.title"),
                          body: written(t("adm.social.bar.body")),
                          yes: t("adm.remove"),
                        }),
                      )
                  : one.gone || chat
                    ? null
                    : press(
                        DELETE,
                        decide("remove", {
                          title: t("adm.social.delete.title"),
                          body: written(t("adm.social.delete.body")),
                          yes: DELETE,
                        }),
                      ),
                skin
                  ? null
                  : press(
                      POSTING,
                      decide("mute", {
                        title: t("adm.social.mute.title", by),
                        body: written(chat ? t("adm.social.mute.chat") : t("adm.social.mute.body")),
                        yes: POSTING,
                      }),
                      "btn btn--sm btn--quiet",
                    ),
              ],
        ),
        wrong,
      ),
    );
  }
  const page = (from, decided) =>
    call(`/admin/reports?from=${from}${decided ? "&done=1" : ""}`, { quiet: [404] }).then((r) => shaped(r, "people:list"));
  const missing = () =>
    swap(list, h("div", { class: "notyet" }, h("h2", {}, t("adm.rep.missing")), h("p", {}, t("adm.rep.missing.about"))));
  // for "Needs you" on Today
  waits.push(async () => {
    const { total } = await page(0, false);
    counted(total);
    return {
      n: total,
      words: plural("adm.todo.profiles", total),
      href: "#profiles",
      go: t("adm.todo.read"),
    };
  });

  // ---- what was reported ----
  async function reports(mine, told) {
    const decided = view === "decided";
    let { people: all, total } = await page(0, decided);
    if (mine !== turn) return;
    meet(all);
    if (!decided) counted(total);
    const cards = h("div", { class: "reps" }),
      waits_ = h("div", {}),
      more = h("p", { class: "reps__more" });
    const rest = () => {
      more.hidden = all.length >= total;
      more.replaceChildren(
        h("span", {}, t(plural("adm.rep.of", total), null, count(all.length))),
        press(t("adm.more"), async () => {
          const next = await page(all.length, decided).catch(() => null);
          if (!next || mine !== turn) return;
          // somebody decided on in the meantime moves everybody after them up: whoever is here already is not shown twice
          const fresh = next.people.filter((one) => !all.some((old) => old.id === one.id));
          all = [...all, ...fresh];
          total = fresh.length ? next.total : all.length;
          if (decided) cards.append(...fresh.map((one) => reported(one, decided)));
          else open();
          rest();
        }),
      );
    };
    const open = () =>
      waits_.replaceChildren(
        table(
          all,
          (one) => ({ who: one, name: one.name, none: GONE, at: newest(one.reports), words: why(one.reports) }),
          (one) => reported(one, false, told),
          more,
        ),
      );
    if (decided) cards.append(...all.map((one) => reported(one, true, told)));
    else if (all.length) open();
    rest();
    swap(
      list,
      all.length > 0 && h("p", { class: "bit__about" }, decided ? t("adm.rep.decided.about") : t("adm.rep.about")),
      all.length
        ? decided
          ? cards
          : waits_
        : h(
            "div",
            { class: "notyet" },
            h("h2", {}, decided ? t("adm.rep.decided.none") : WAITS),
            h("p", {}, decided ? t("adm.rep.decided.empty") : t("adm.rep.empty")),
          ),
      decided ? more : null,
    );
  }
  // What was decided about somebody before: whoever is here for the third time is looked at differently.
  function history(before = {}, decided) {
    const said = Object.entries(BEFORE).filter(([key]) => before[key]);
    // among the decided ones this very decision is one of these, so a single one says nothing new
    if (!said.length || (decided && Object.values(before).reduce((sum, n) => sum + n, 0) < 2)) return null;
    const all = commas(said.map(([key, words]) => words(before[key])));
    return h("p", { class: "rep__before" }, decided ? t("adm.rep.soFar", all) : t("adm.rep.earlier", all));
  }
  function reported(one, decided, told) {
    const name = one.name || GONE,
      wrong = wrongLine();
    if (told?.id === one.id) wrong.textContent = told.message;
    // the service is told which words and which reports were on this page, so nothing that came later is decided with them
    const decide = (choice, sure) => async () => {
      if (sure && !(await ask({ danger: true, ...sure }))) return;
      wrong.textContent = "";
      const mine = ++turn;
      try {
        await call(`/admin/reports/${one.id}`, {
          method: "PATCH",
          body: { what: choice, wordsAt: one.nowAt, last: one.last },
          quiet: [409],
        });
        if (!decided) decided_(one.name);
        changed("log");
        await reports(mine);
      } catch (e) {
        if (e.code !== "changed") return void (wrong.textContent = e.message);
        await reports(mine, { id: one.id, message: e.message });
      }
    };
    // the same words reported by several people are shown once, with everybody under them; who read more of them is apart
    const said = new Map();
    for (const r of one.reports) {
      const key = `${r.wordsAt} ${r.words}`;
      said.set(key, [...(said.get(key) ?? []), r]);
    }
    const nowSaid = one.reports.some((r) => r.wordsAt === one.nowAt);
    // kept words that still stand can go back to those that wait, and be removed from there
    const kept = decided && one.now && one.reports.some((r) => r.done === "kept" && r.wordsAt === one.nowAt),
      // nobody reported what it says now, and it is not hidden either: there is nothing to decide about it
      gone = !one.now || (!one.hidden && !nowSaid),
      state = one.hidden ? t("adm.rep.until") : one.suspended ? t("adm.rep.suspended") : "";
    /** What stands there now, or the part of it in `text`: who may read it once, or beside each line where that differs. */
    const standing = (text, ...under) => {
      const lines = (one.lines ?? [{ text, sees: one.sees }]).filter((l) => text.includes(l.text)),
        same = lines.every((l) => l.sees === lines[0].sees);
      return quote(
        same || state ? text : lines.map((l) => h("span", {}, l.text, h("small", {}, SEES[l.sees]))),
        t("adm.rep.now", state || (same ? SEES[lines[0]?.sees ?? one.sees] : t("adm.rep.sees.some"))),
        ...under,
      );
    };
    const quote = (text, about, ...under) =>
      h(
        "figure",
        { class: "rep__words" },
        h("figcaption", {}, about),
        h("blockquote", { class: "as-written" }, text || t("adm.rep.noWords")),
        ...under,
      );
    return h(
      "article",
      { class: `rep${one.hidden ? " is-hidden" : ""}` },
      h("a", { class: "rep__who", href: `#person/${one.id}`, tabindex: -1, "aria-hidden": "true" }, bust({ id: one.id })),
      h(
        "div",
        { class: "rep__in" },
        h(
          "header",
          {},
          h("h2", { class: "as-written" }, one.name ? h("a", { href: `#person/${one.id}` }, one.name) : name),
          ...[one.hidden && ISHIDDEN, one.muted && MUTED, one.suspended && SUSPENDED].filter(Boolean).map(tag),
          history(one.before, decided),
        ),
        ...[...said.values()].map((from) => {
          const by = h(
            "ul",
            {},
            from.map((r) =>
              h(
                "li",
                {},
                h("strong", {}, WHYS[r.why] ?? r.why),
                h("span", {}, commas([r.by.name || GONE, clock(r.at)])),
                r.by.young && h("small", {}, t("adm.rep.young")),
                r.done && h("small", {}, DONE[r.done]?.(day(r.doneAt)) ?? `${r.done} ${day(r.doneAt)}`),
              ),
            ),
          );
          // what the reporter saw is what counts, so an edit since then is pointed out and hides nothing
          return from[0].wordsAt === one.nowAt && one.now ? standing(from[0].words, by) : quote(from[0].words, t("adm.rep.then"), by);
        }),
        one.now && !nowSaid ? standing(one.now) : null,
        h(
          "div",
          { class: "rep__go" },
          decided
            ? null
            : gone
              ? press(one.reports.length > 1 ? t("adm.rep.closeAll") : t("adm.rep.close"), decide("close"))
              : press(KEEP, decide("keep")),
          one.now && !decided
            ? press(
                CLEAR,
                decide("clear", {
                  title: t("adm.rep.clear.title", name),
                  body: written(t("adm.rep.clear.body")),
                  yes: CLEAR,
                }),
              )
            : null,
          kept ? press(t("adm.rep.again"), decide("again")) : null,
          one.muted
            ? press(LETTHEM, decide("unmute", LET(name)))
            : press(
                t("adm.rep.stop"),
                decide("mute", {
                  title: t("adm.rep.stop.title", name),
                  body: written(t("adm.rep.stop.body")),
                  yes: t("adm.rep.stop.yes"),
                }),
                "btn btn--sm btn--quiet",
              ),
        ),
        wrong,
      ),
    );
  }

  // ---- badges ----
  async function shelf(mine) {
    const all = await badges.book(true);
    if (mine !== turn) return;
    if (!all) return missing();
    meet(all.given);
    for (const one of all.badges) meet(one.people);
    swap(
      list,
      h(
        "div",
        { class: "bgs" },
        all.badges.map((one) => card(one, all)),
      ),
    );
  }
  function card(one, all) {
    const rule = all.rules.find((r) => r.badge === one.id),
      wrong = wrongLine();
    const again = () => shelf(++turn);
    const tried = (run) => async () => {
      wrong.textContent = "";
      try {
        if (await run()) await again();
      } catch (e) {
        wrong.textContent = e.message;
      }
    };
    const find = async (typed, same) => {
      const near = (await call(`/admin/users?q=${encodeURIComponent(typed)}`)).users ?? [];
      meet(near);
      return near.find(same);
    };
    const field = h("input", {
        class: "field",
        maxlength: 16,
        autocomplete: "off",
        spellcheck: "false",
        placeholder: t("adm.mcName"),
        "aria-label": t("adm.badge.give.field", nameOf(one.id)),
      }),
      b = h("button", { class: "btn" }, t("adm.badge.give")),
      form = h("form", { class: "find" }, field, b);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener(
      "submit",
      hold(
        b,
        tried(async () => {
          const typed = field.value.trim();
          if (!typed) return void field.focus();
          const u = await find(typed, (x) => x.name.toLowerCase() === typed.toLowerCase());
          if (!u) return void (wrong.textContent = t("adm.nobody", typed));
          if (badges.standing(all, one.id, u).has) return void (wrong.textContent = t("adm.badge.already", u.name));
          return badges.give(one, u);
        }),
      ),
    );
    // the day decides who is early; one person more or less is a matter for that person's page
    const byDay = one.how === "rule";
    const line = (g) =>
      h(
        "li",
        {},
        h(
          "a",
          { class: "prow", href: `#person/${g.id}` },
          h("span", { class: "prow__main" }, who(g), g.way === "team" ? tag(t("adm.badge.team")) : null),
          h("span", { class: "prow__side" }, moment(g)),
        ),
        g.way === "team" || one.fixed || byDay
          ? null
          : press(
              t("adm.remove"),
              tried(() => badges.take(one, g)),
              "btn btn--sm btn--quiet",
              { "aria-label": t("adm.badge.take.from", g.name || LEFT) },
            ),
      );
    // the newest who have it came with the page; the others are read a page at a time
    const has = new Set(one.people.map((g) => g.id)),
      rows = h("ul", { class: "bg__list" }, one.people.map(line)),
      latest = h("p", { class: "bit__about", role: "status" }),
      more = press(
        t("adm.more"),
        tried(async () => {
          const next = shaped(await call(`/admin/badges/${one.id}/people?from=${read}`), "people:list").people;
          read = next.length ? read + next.length : one.total;
          meet(next);
          // somebody who got it meanwhile moved the others down by one
          rows.append(...next.filter((g) => !has.has(g.id)).map(line));
          for (const g of next) has.add(g.id);
          tell();
        }),
      ),
      tell = () => {
        more.hidden = latest.hidden = read >= one.total;
        latest.textContent = t("adm.badge.latest", count(has.size), count(one.total));
      };
    let read = one.people.length;
    tell();
    return h(
      "section",
      { class: "bg", "aria-label": nameOf(one.id) },
      h("div", { class: "bg__art" }, art(one.id, 168)),
      h(
        "div",
        {},
        h("h2", {}, nameOf(one.id)),
        h("p", { class: "bit__about" }, ABOUT[one.id] ?? t("adm.badge.unknown")),
        one.how === "rule" ? everybody(one, rule, tried, wrong) : null,
        h("div", { class: "bg__by" }, h("h3", {}, t("adm.badge.who")), one.fixed || byDay ? null : form),
        wrong,
        one.people.length ? rows : empty(t("adm.badge.nobody")),
        h("div", { class: "bg__more" }, more, latest),
      ),
    );
  }
  // Everybody whose account is older than a day. How many that is comes first, the change only after it was seen.
  function everybody(one, rule, tried, wrong) {
    const iso = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 10),
      pick = h("input", {
        class: "field",
        type: "date",
        // up to two years ahead, for everybody who still joins until then
        max: iso(Date.now() + 731 * 864e5),
        value: rule ? iso(rule.before) : "",
        "aria-label": t("adm.early.field"),
      }),
      name = nameOf(one.id),
      send = (before, look) =>
        call(`/admin/badges/${one.id}/rule`, { method: "PUT", body: { before, ...(look ? { look: true } : {}) } }).then((r) => {
          if (!look) changed("log");
          return r;
        });
    const set = tried(async () => {
      if (!pick.value) return void (wrong.textContent = t("adm.early.choose"));
      const before = new Date(pick.value + "T00:00:00").getTime(),
        will = await send(before, true);
      const ahead = before > Date.now();
      if (!will.people && !ahead) return void (wrong.textContent = t("adm.early.none"));
      if (rule?.before === before) return void (wrong.textContent = t("adm.early.same"));
      const sure = await ask({
        title: will.lose
          ? t(plural("adm.early.take", will.lose), null, name)
          : will.gain
            ? t(plural("adm.early.give", will.gain), null, name)
            : t("adm.early.day", day(before)),
        body: [
          will.lose || will.gain ? t("adm.early.then", day(before)) : t("adm.early.thenCount", day(before), people(will.people)),
          written(
            flow(
              will.gain && plural("adm.early.gain", will.gain),
              will.lose && plural("adm.early.lose", will.lose),
              ahead && t("adm.early.ahead"),
            ),
          ),
        ],
        yes: will.lose || !will.gain ? t("adm.early.change") : t("adm.early.giveThem"),
        danger: !!will.lose,
      });
      if (!sure) return false;
      await send(before);
      return true;
    });
    const end = tried(async () => {
      const sure = await ask({
        title: t("adm.early.end"),
        body: written(plural("adm.early.would", rule.people)),
        yes: t("adm.early.end.yes"),
        danger: true,
      });
      if (!sure) return false;
      await send(0);
      return true;
    });
    return h(
      "div",
      { class: "bg__rule" },
      h("h3", {}, rule ? plural("adm.early.have", rule.people) : t("adm.early.title")),
      h("p", { class: "bit__about" }, t("adm.early.about")),
      h(
        "div",
        { class: "find" },
        pick,
        press(rule ? t("adm.early.set") : t("adm.early.look"), set, "btn"),
        rule ? press(t("adm.early.endAll"), end, "btn btn--quiet") : null,
      ),
    );
  }

  return {
    async open([part = "waiting"]) {
      title(t("adm.tab.profiles"));
      const mine = ++turn,
        next = VIEWS.includes(part) ? part : "waiting",
        same = view === next;
      view = next;
      if (!same) at = 0;
      menu();
      if (!same || !list.children.length) swap(list, empty(t("adm.reading")));
      try {
        if (view === "badges" || view === "social") {
          // how many wait is worth knowing whichever part is open
          if (waiting === null)
            page(0, false).then(
              (r) => counted(r.total),
              () => {},
            );
          return await (view === "badges" ? shelf : social)(mine);
        }
        if (others === null)
          items(false).then(
            (all) => ((others = all.length), mark_()),
            () => {},
          );
        await reports(mine);
      } catch (e) {
        if (mine !== turn) return;
        if (e.status === 404) return missing();
        swap(list, empty(t("adm.unreadThem")));
        throw e;
      }
    },
  };
}
/** What somebody is asked before a player may write on their profile again. */
export const LET = (name) => ({
  title: t("adm.let.title", name),
  body: written(t("adm.let.body")),
  yes: LETTHEM,
  danger: false,
});
