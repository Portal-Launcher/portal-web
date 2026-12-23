// Profiles: what somebody wrote about themselves and others reported, and who has which badge.
import { shaped } from "./_api.js";
import { ago, ask, clock, count, day, h, hold } from "./_dom.js";
import { art } from "./_badges.js";
import { bust } from "./_figure.js";
import { nameOf } from "./_admin-badges.js";
import { empty, many, parts, people, who } from "./_admin-kit.js";

const WHYS = {
  rude: "Rude or hateful",
  sexual: "Sexual",
  private: "Somebody's private details",
  pretending: "Pretends to be somebody else",
  other: "Something else",
};
const DONE = { kept: "Kept", cleared: "Text removed", muted: "Writer stopped", closed: "Closed, the text was gone" };
const BEFORE = {
  kept: "kept",
  cleared: "removed",
  muted: "ended in stopping them",
  closed: "closed because the text was gone",
};
const SEES = { everyone: "Everybody can read it", friends: "Only their friends can read it", nobody: "Nobody but them can read it" };
// what each is for, as whoever gives it needs to know it; what players read is on /help/badges
const ABOUT = {
  early: "Portal was new and they were already here. Give it to everybody with an account from before a day, or by hand.",
  staff:
    "Someone who makes or looks after Portal. Players trust whoever wears it, so it is only given by hand, one person at a time. It shows to everybody, whatever that person hides.",
  years: "Comes by itself a year after somebody joined, with one candle more every year. There is nothing to give.",
  creator:
    "They ask for it, and Modrinth says whether one of their projects has more than 10,000 downloads. Give it by hand to somebody who publishes elsewhere.",
  maker: "Somebody whose code, art or words became a part of Portal.",
  guide: "Somebody who helps other players with Portal, again and again.",
  bugs: "Somebody whose report got a bug fixed.",
  words: "Somebody who translated Portal, or made a translation better.",
  tester: "Somebody who tried new versions first and said what broke. Not given before the first public test round.",
  lock: "Somebody who found a weak spot and told only you, so it could be fixed.",
};
// what was decided about a skin or a line in a guest book
const SOCIAL_DONE = { kept: "Kept", removed: "Removed", muted: "Writer stopped", barred: "Taken off every profile" };
const VIEWS = ["decided", "social", "badges"];
const written = (text) => `${text} This is written to the log.`;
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
    turn = 0;
  const menu = () =>
    swap(
      nav,
      parts(
        "Profiles",
        [
          ["#profiles", "Waiting", waiting || null],
          ["#profiles/social", "Skins and guest books", others || null],
          ["#profiles/decided", "Decided"],
          ["#profiles/badges", "Badges"],
        ],
        view === "waiting" ? "#profiles" : `#profiles/${view}`,
      ),
    );
  const mark_ = () => {
    mark("profiles", (waiting ?? 0) + (others ?? 0), "reported");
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
      words: `${count(n)} ${n === 1 ? "skin or guest book line was" : "skins or guest book lines were"} reported.`,
      href: "#profiles/social",
      go: "Look at them",
    };
  });
  async function social(t) {
    const [open, done] = await Promise.all([items(false), items(true)]);
    if (t !== turn) return;
    ((others = open.length), mark_());
    meet([...open, ...done].flatMap((one) => [one.about, one.page, ...one.reports.map((r) => r.by)]).filter((p) => p?.id && p.name));
    swap(
      list,
      open.length
        ? h(
            "p",
            { class: "bit__about" },
            "A line is hidden once three people report it, or at once when it is in the reporter's own book. A skin is taken from every profile at once, also from players who wear it later.",
          )
        : null,
      open.length
        ? h(
            "div",
            { class: "reps" },
            open.map((one) => item(one, false)),
          )
        : h(
            "div",
            { class: "notyet" },
            h("h2", {}, "Nothing is waiting"),
            h("p", {}, "When somebody reports a skin or a line in a guest book, you decide about it here."),
          ),
      done.length ? h("h2", { class: "bg__off" }, "Decided") : null,
      done.length
        ? h(
            "div",
            { class: "reps" },
            done.map((one) => item(one, true)),
          )
        : null,
    );
  }
  function item(one, decided) {
    const skin = one.kind === "skin",
      by = one.about.name || "Somebody who left",
      wrong = wrongLine();
    const decide = (what, sure) => async () => {
      if (sure && !(await ask({ danger: true, ...sure }))) return;
      wrong.textContent = "";
      try {
        await call(`/admin/social/${one.kind}/${one.item}`, { method: "PATCH", body: { what } });
        changed("log");
        await social(++turn);
      } catch (e) {
        wrong.textContent = e.message;
      }
    };
    return h(
      "article",
      { class: `rep${one.hidden ? " is-hidden" : ""}` },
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
          one.hidden && !decided ? h("em", { class: "is-bad" }, "Hidden") : null,
        ),
        h(
          "figure",
          { class: "rep__words" },
          h(
            "figcaption",
            {},
            skin
              ? "A skin on their profile."
              : `In the guest book of ${one.page.name || "somebody who left"}.${one.gone ? " It is gone now." : ""}`,
          ),
          skin ? null : h("blockquote", { class: "as-written" }, one.words),
          h(
            "ul",
            {},
            one.reports.map((r) =>
              h(
                "li",
                {},
                h("strong", {}, WHYS[r.why] ?? r.why),
                h("span", {}, `${r.by.name || "Somebody who left"}, ${clock(r.at)}`),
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
                !decided || one.state === "barred" ? press(decided ? "Let it show again" : "Keep it", decide("keep")) : null,
                skin
                  ? one.state === "barred"
                    ? null
                    : press(
                        "Take it off every profile",
                        decide("bar", {
                          title: "Take this skin off every profile?",
                          body: written("It shows on nobody's profile any more. In Minecraft itself nothing changes."),
                          yes: "Take it off",
                        }),
                      )
                  : one.gone
                    ? null
                    : press(
                        "Remove the line",
                        decide("remove", {
                          title: "Remove this line?",
                          body: written("It goes from the guest book for good."),
                          yes: "Remove the line",
                        }),
                      ),
                skin
                  ? null
                  : press(
                      "Stop them from writing",
                      decide("mute", {
                        title: `Stop ${by} from writing?`,
                        body: written(
                          "Every line they left in any guest book goes, and they can't write on their profile, in guest books or reviews until you let them.",
                        ),
                        yes: "Stop them",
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
    swap(
      list,
      h(
        "div",
        { class: "notyet" },
        h("h2", {}, "Profiles aren't out yet"),
        h(
          "p",
          {},
          "The service doesn't know profiles, badges or reports yet. Once it does, what players report and who has which badge shows here.",
        ),
      ),
    );
  // for "Needs you" on Today
  waits.push(async () => {
    const { total } = await page(0, false);
    counted(total);
    return {
      n: total,
      words: `${count(total)} ${total === 1 ? "profile was" : "profiles were"} reported.`,
      href: "#profiles",
      go: "Read them",
    };
  });

  // ---- what was reported ----
  async function reports(t, told) {
    const decided = view === "decided";
    let { people: all, total } = await page(0, decided);
    if (t !== turn) return;
    meet(all);
    if (!decided) counted(total);
    const cards = h(
        "div",
        { class: "reps" },
        all.map((one) => reported(one, decided, told)),
      ),
      more = h("p", { class: "reps__more" });
    const rest = () => {
      more.hidden = all.length >= total;
      more.replaceChildren(
        h("span", {}, `${count(all.length)} of ${people(total)}`),
        press("Show more", async () => {
          const next = await page(all.length, decided).catch(() => null);
          if (!next || t !== turn) return;
          // somebody decided on in the meantime moves everybody after them up: whoever is here already is not shown twice
          const fresh = next.people.filter((one) => !all.some((old) => old.id === one.id));
          all = [...all, ...fresh];
          total = fresh.length ? next.total : all.length;
          cards.append(...fresh.map((one) => reported(one, decided)));
          rest();
        }),
      );
    };
    rest();
    swap(
      list,
      all.length &&
        h(
          "p",
          { class: "bit__about" },
          decided
            ? "The latest decision first."
            : "Hidden texts first, then whoever waits longest. A text is hidden once three different people report it from accounts older than three days, and stays hidden until you decide.",
        ),
      all.length
        ? cards
        : h(
            "div",
            { class: "notyet" },
            h("h2", {}, decided ? "Nothing decided yet" : "Nothing is waiting"),
            h(
              "p",
              {},
              decided
                ? "What you decide about a reported profile stays here, so you can look at it again."
                : "When somebody reports what a player wrote on their profile, you read it here and decide.",
            ),
          ),
      more,
    );
  }
  // What was decided about somebody before: whoever is here for the third time is looked at differently.
  function history(before = {}, decided) {
    const said = Object.entries(BEFORE).filter(([key]) => before[key]);
    // among the decided ones this very decision is one of these, so a single one says nothing new
    if (!said.length || (decided && Object.values(before).reduce((sum, n) => sum + n, 0) < 2)) return null;
    return h(
      "p",
      { class: "rep__before" },
      `${decided ? "Decided so far" : "Decided before"}: ${said.map(([key, word]) => `${before[key]} ${word}`).join(", ")}.`,
    );
  }
  function reported(one, decided, told) {
    const name = one.name || "Somebody who left",
      wrong = wrongLine();
    if (told?.id === one.id) wrong.textContent = told.message;
    // the service is told which words and which reports were on this page, so nothing that came later is decided with them
    const decide = (choice, sure) => async () => {
      if (sure && !(await ask({ danger: true, ...sure }))) return;
      wrong.textContent = "";
      const t = ++turn;
      try {
        await call(`/admin/reports/${one.id}`, {
          method: "PATCH",
          body: { what: choice, wordsAt: one.nowAt, last: one.last },
          quiet: [409],
        });
        changed("log");
        await reports(t);
      } catch (e) {
        if (e.code !== "changed") return void (wrong.textContent = e.message);
        await reports(t, { id: one.id, message: e.message });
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
      state = one.hidden ? "Hidden until you decide" : one.suspended ? "Nobody sees them while they are suspended" : "";
    /** What stands there now, or the part of it in `text`: who may read it once, or beside each line where that differs. */
    const standing = (text, ...under) => {
      const lines = (one.lines ?? [{ text, sees: one.sees }]).filter((l) => text.includes(l.text)),
        same = lines.every((l) => l.sees === lines[0].sees);
      return quote(
        same || state ? text : lines.map((l) => h("span", {}, l.text, h("small", {}, SEES[l.sees]))),
        `On their profile now. ${state || (same ? SEES[lines[0]?.sees ?? one.sees] : "Not everybody can read all of it")}.`,
        ...under,
      );
    };
    const quote = (text, about, ...under) =>
      h(
        "figure",
        { class: "rep__words" },
        h("figcaption", {}, about),
        h("blockquote", { class: "as-written" }, text || "No words."),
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
          ...[one.hidden && "Hidden", one.muted && "May not write", one.suspended && "Suspended"]
            .filter(Boolean)
            .map((x) => h("em", { class: "is-bad" }, x)),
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
                h("span", {}, `${r.by.name || "Somebody who left"}, ${clock(r.at)}`),
                r.by.young && h("small", {}, "Their account was under three days old, so this did not count towards hiding it"),
                r.done && h("small", {}, `${DONE[r.done] ?? r.done} ${day(r.doneAt)}`),
              ),
            ),
          );
          // what the reporter saw is what counts, so an edit since then is pointed out and hides nothing
          return from[0].wordsAt === one.nowAt && one.now
            ? standing(from[0].words, by)
            : quote(from[0].words, "What it said then. It is gone now.", by);
        }),
        one.now && !nowSaid ? standing(one.now) : null,
        h(
          "div",
          { class: "rep__go" },
          decided
            ? null
            : gone
              ? press(one.reports.length > 1 ? "Close the reports" : "Close the report", decide("close"))
              : press("Keep it", decide("keep")),
          one.now && !decided
            ? press(
                "Remove the text",
                decide("clear", {
                  title: `Remove what ${name} wrote?`,
                  body: written("They can write something else."),
                  yes: "Remove the text",
                }),
              )
            : null,
          kept ? press("Decide again", decide("again")) : null,
          one.muted
            ? press("Let them write", decide("unmute", LET(name)))
            : press(
                "Stop them from writing",
                decide("mute", {
                  title: `Stop ${name} from writing?`,
                  body: written("Their text goes, and they can't write another on their profile until you let them."),
                  yes: "Stop them",
                }),
                "btn btn--sm btn--quiet",
              ),
        ),
        wrong,
      ),
    );
  }

  // ---- badges ----
  async function shelf(t) {
    const all = await badges.book(true);
    if (t !== turn) return;
    if (!all) return missing();
    meet(all.given);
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
    const given = all.given.filter((g) => g.badge === one.id),
      has = given.filter((g) => !g.taken),
      taken = given.filter((g) => g.taken),
      rule = all.rules.find((r) => r.badge === one.id),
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
        placeholder: "Minecraft name",
        "aria-label": `Give ${nameOf(one.id)} to`,
      }),
      b = h("button", { class: "btn" }, "Give it"),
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
          if (!u) return void (wrong.textContent = `Nobody called ${typed} has a Portal account.`);
          if (badges.standing(all, one.id, u).has) return void (wrong.textContent = `${u.name} has it already.`);
          return badges.give(one, u);
        }),
      ),
    );
    const line = (g) =>
      h(
        "li",
        {},
        h(
          "a",
          { class: "prow", href: `#person/${g.id}` },
          who(g),
          h("span", { class: "prow__side" }, `${g.taken ? "Taken back" : "Given"} ${ago(g.at)}`),
        ),
        press(
          g.taken ? "Give again" : "Take back",
          tried(async () => {
            if (!g.taken) return badges.take(one, g);
            const u = await find(g.id, (x) => x.id === g.id);
            if (!u) return void (wrong.textContent = "They have no Portal account any more.");
            return badges.give(one, u);
          }),
          "btn btn--sm btn--quiet",
          { "aria-label": `${g.taken ? "Give again" : "Take back"}: ${g.name || "somebody who left"}` },
        ),
      );
    return h(
      "section",
      { class: "bg", "aria-label": nameOf(one.id) },
      h("div", { class: "bg__art" }, art(one.id, 168)),
      h(
        "div",
        {},
        h("h2", {}, nameOf(one.id)),
        h("p", { class: "bit__about" }, ABOUT[one.id] ?? "This page has no words for this badge yet. Players see it by its own name."),
        one.how === "rule" ? everybody(one, rule, tried, wrong) : null,
        one.how === "years" ? null : h("div", { class: "bg__by" }, h("h3", {}, one.byHand ? "Who has it" : "By hand"), form),
        wrong,
        one.how === "years"
          ? null
          : has.length
            ? h("ul", { class: "bg__list" }, has.map(line))
            : empty(one.byHand ? "Nobody has it." : "Nobody was given it by hand."),
        taken.length ? [h("h3", { class: "bg__off" }, "Taken back"), h("ul", { class: "bg__list" }, taken.map(line))] : null,
        one.total > given.length ? h("p", { class: "bit__about" }, `The latest ${count(given.length)} of ${count(one.total)}.`) : null,
      ),
    );
  }
  // Everybody whose account is older than a day. How many that is comes first, the change only after it was seen.
  function everybody(one, rule, tried, wrong) {
    const iso = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 10),
      pick = h("input", {
        class: "field",
        type: "date",
        max: iso(Date.now()),
        value: rule ? iso(rule.before) : "",
        "aria-label": "Everybody with an account made before",
      }),
      name = nameOf(one.id),
      send = (before, look) =>
        call(`/admin/badges/${one.id}/rule`, { method: "PUT", body: { before, ...(look ? { look: true } : {}) } }).then((r) => {
          if (!look) changed("log");
          return r;
        });
    const set = tried(async () => {
      if (!pick.value) return void (wrong.textContent = "Choose a day first.");
      const before = new Date(pick.value + "T00:00:00").getTime(),
        will = await send(before, true);
      if (!will.people) return void (wrong.textContent = "No account is older than that.");
      if (rule && !will.gain && !will.lose) return void (wrong.textContent = "That changes nothing: the same people have it.");
      const both = [will.gain && `${people(will.gain)} will get it`, will.lose && `${people(will.lose)} will lose it`].filter(Boolean);
      const sure = await ask({
        title: will.lose ? `Take ${name} from ${people(will.lose)}?` : `Give ${name} to ${people(will.gain || will.people)}?`,
        body: [
          `Everybody whose account was made before ${day(before)} has it then: ${people(will.people)}.`,
          written(`${both.length ? `${both.join(" and ")}. ` : ""}Whoever you gave it to or took it from by hand stays as they are.`),
        ],
        yes: will.lose ? "Change it" : "Give it to them",
        danger: !!will.lose,
      });
      if (!sure) return false;
      await send(before);
      return true;
    });
    const end = tried(async () => {
      const sure = await ask({
        title: "Take it back from everybody who has it for their account's age?",
        body: written(`${people(rule.people)} would lose it. Whoever was given it by hand keeps it.`),
        yes: "Take it back",
        danger: true,
      });
      if (!sure) return false;
      await send(0);
      return true;
    });
    return h(
      "div",
      { class: "bg__rule" },
      h("h3", {}, rule ? `${people(rule.people)} ${rule.people === 1 ? "has" : "have"} it for being early` : "For being early"),
      h("p", { class: "bit__about" }, "Everybody with an account made before this day."),
      h(
        "div",
        { class: "find" },
        pick,
        press(rule ? "Change" : "See how many", set, "btn"),
        rule ? press("Take it back", end, "btn btn--quiet") : null,
      ),
    );
  }

  return {
    async open([part = "waiting"]) {
      title("Profiles");
      const t = ++turn,
        next = VIEWS.includes(part) ? part : "waiting",
        same = view === next;
      view = next;
      menu();
      if (!same || !list.children.length) swap(list, empty("Reading them."));
      try {
        if (view === "badges" || view === "social") {
          // how many wait is worth knowing whichever part is open
          if (waiting === null)
            page(0, false).then(
              (r) => counted(r.total),
              () => {},
            );
          return await (view === "badges" ? shelf : social)(t);
        }
        if (others === null)
          items(false).then(
            (all) => ((others = all.length), mark_()),
            () => {},
          );
        await reports(t);
      } catch (e) {
        if (t !== turn) return;
        if (e.status === 404) return missing();
        swap(list, empty("They could not be read just now."));
        throw e;
      }
    },
  };
}
/** What somebody is asked before a player may write on their profile again. */
export const LET = (name) => ({
  title: `Let ${name} write again?`,
  body: written("They can write on their profile again, for whoever they choose."),
  yes: "Let them write",
  danger: false,
});
