// The admin page's Profiles tab: what somebody wrote about themselves and others reported, and who has which badge.
// Badges are given here and nowhere else; the staff badge only one person at a time.
import { $, $$, ago, ask, clock, count, day, failed, h } from "./_dom.js";
import { face } from "./_face.js";
import { button, field, input } from "./_shelf.js";

const WHYS = {
  rude: "Rude or hateful",
  sexual: "Sexual",
  private: "Somebody's private details",
  pretending: "Pretends to be somebody else",
  other: "Something else",
};
const DONE = { kept: "Kept", cleared: "Text removed", muted: "Writer stopped", closed: "Closed, the text was gone" };
const BADGES = {
  early: {
    name: "Early supporter",
    about: "Portal was new and they were already here. Give it to everybody with an account from before a day, or by hand.",
  },
  staff: {
    name: "Staff",
    about:
      "Someone who makes or looks after Portal. Players trust whoever wears it, so it is only given by hand, one person at a time. It shows to everybody, whatever that person hides.",
  },
};

const SEES = { everyone: "Everybody can read it", friends: "Only their friends can read it", nobody: "Nobody but them can read it" };

let call, stamp, changed, open;
let view = "waiting";
// what somebody's card has to say once the page has been read again
let told = null;

const who = (id, name, size = "xs") =>
  h("span", { class: "who" }, face({ id, name: name || "?" }, size), h("span", { class: "as-written" }, name || "Somebody who left"));
const put = (...cards) => $("[data-people]").replaceChildren(...cards.flat().filter(Boolean));
const written = (text) => `${text} This is written to the log.`;
const people = (n) => `${count(n)} ${n === 1 ? "person" : "people"}`;
const bad = () => h("p", { class: "note-line is-bad", role: "alert" });

// ---- what was reported ----
async function reports() {
  const at = view,
    decided = at === "decided";
  const page = (from) => call(`/admin/reports?from=${from}${decided ? "&done=1" : ""}`);
  let { people: list, total } = await page(0);
  if (view !== at) return;
  if (!decided) counted(total);
  const cards = h("div", { class: "picks" }, list.map(reported)),
    more = h("div", { class: "card__go" });
  const rest = () => {
    more.hidden = list.length >= total;
    more.replaceChildren(
      h("span", { class: "muted" }, `${count(list.length)} of ${people(total)}`),
      button("Show more", async () => {
        const next = await page(list.length).catch(() => null);
        if (!next || view !== at) return;
        // somebody decided on in the meantime moves everybody after them up: whoever is here already is not shown twice
        const fresh = next.people.filter((one) => !list.some((old) => old.id === one.id));
        list = [...list, ...fresh];
        total = fresh.length ? next.total : list.length;
        cards.append(...fresh.map(reported));
        rest();
      }),
    );
  };
  rest();
  put(
    h(
      "p",
      { class: "muted fine" },
      decided
        ? "The latest decision first."
        : "Hidden texts first, then whoever waits longest. A text is hidden once three different people report it from accounts older than three days, and stays hidden until you decide.",
    ),
    list.length ? cards : h("p", { class: "empty" }, decided ? "You have not decided on anything yet." : "Nothing is waiting for you."),
    more,
  );
}
// What was decided about somebody before: whoever is here for the third time is looked at differently.
function history(before, decided) {
  const parts = Object.entries({
    kept: "kept",
    cleared: "removed",
    muted: "ended in stopping them",
    closed: "closed because the text was gone",
  })
    .filter(([key]) => before[key])
    .map(([key, word]) => `${before[key]} ${word}`);
  // among the decided ones the card itself is one of these, so a single one says nothing new
  if (!parts.length || (decided && Object.values(before).reduce((sum, n) => sum + n, 0) < 2)) return null;
  return h("p", { class: "muted fine" }, `${decided ? "Decided so far" : "Decided before"}: ${parts.join(", ")}.`);
}
function reported(one) {
  const name = one.name || "Somebody who left",
    decided = view === "decided",
    wrong = bad();
  // the service is told which words and which reports were on this page, so nothing that came later is decided with them
  const decide = (choice, sure) => async () => {
    if (sure && !(await ask({ danger: true, ...sure }))) return;
    wrong.textContent = "";
    try {
      await call(`/admin/reports/${one.id}`, { method: "PATCH", body: { what: choice, wordsAt: one.nowAt, last: one.last } });
      changed();
      await show();
    } catch (e) {
      if (e.code !== "changed") return void (wrong.textContent = e.message);
      told = { id: one.id, message: e.message };
      await show();
      told = null;
    }
  };
  if (told?.id === one.id) wrong.textContent = told.message;
  // the same words reported by several people are shown once, with everybody under them
  const said = new Map();
  for (const r of one.reports) said.set(r.wordsAt, [...(said.get(r.wordsAt) ?? []), r]);
  // kept words that still stand can go back to those that wait, and be removed from there
  const kept = decided && one.now && one.reports.some((r) => r.done === "kept" && r.wordsAt === one.nowAt);
  // nobody reported what it says now, and it is not hidden either: there is nothing to decide about it
  const gone = !one.now || (!one.hidden && !said.has(one.nowAt));
  const state = one.hidden ? "Hidden until you decide" : one.suspended ? "Nobody sees them while they are suspended" : SEES[one.sees];
  return h(
    "article",
    { class: "card pick__review" },
    h(
      "div",
      { class: "card__bar" },
      h("h2", {}, who(one.id, one.name)),
      one.hidden ? h("span", { class: "tag tag--bad" }, "Hidden") : null,
      one.muted ? h("span", { class: "tag tag--bad" }, "May not write") : null,
      one.suspended ? h("span", { class: "tag tag--bad" }, "Suspended") : null,
      one.name
        ? button("Their account", () => open(one.id), { class: "btn btn--sm btn--quiet", "aria-label": `The account of ${name}` })
        : null,
    ),
    history(one.before, decided),
    ...[...said]
      .map(([at, list]) => [
        // what the reporter saw is what counts, so an edit since then is pointed out and hides nothing
        h(
          "blockquote",
          { class: "pick__words" },
          h("small", {}, at === one.nowAt && one.now ? `On their profile now. ${state}.` : "What it said then. It is gone now."),
          list[0].words || "No words.",
        ),
        h(
          "ul",
          { class: "pick__reports" },
          ...list.map((r) =>
            h(
              "li",
              {},
              h("strong", {}, WHYS[r.why] ?? r.why),
              ` reported by ${r.by.name || "somebody who left"}, ${clock(r.at)}`,
              r.by.young
                ? h(
                    "span",
                    { class: "tag", title: "Their account was less than three days old, so this did not count towards hiding it" },
                    "New account",
                  )
                : null,
              r.done ? h("span", { class: "tag" }, `${DONE[r.done] ?? r.done} ${day(r.doneAt)}`) : null,
            ),
          ),
        ),
      ])
      .flat(),
    one.now && !said.has(one.nowAt)
      ? h("blockquote", { class: "pick__words" }, h("small", {}, `On their profile now. ${state}.`), one.now)
      : null,
    h(
      "div",
      { class: "card__go" },
      decided
        ? null
        : gone
          ? button(one.reports.length > 1 ? "Close the reports" : "Close the report", decide("close"))
          : button("Keep it", decide("keep")),
      one.now && !decided
        ? button(
            "Remove the text",
            decide("clear", {
              title: `Remove what ${name} wrote?`,
              body: written("They can write something else."),
              yes: "Remove the text",
            }),
          )
        : null,
      kept ? button("Decide again", decide("again")) : null,
      one.muted
        ? button(
            "Let them write",
            decide("unmute", {
              title: `Let ${name} write again?`,
              body: "They can write on their profile again, for whoever they choose. This is written to the log.",
              yes: "Let them write",
              danger: false,
            }),
          )
        : button(
            "Stop them from writing",
            decide("mute", {
              title: `Stop ${name} from writing?`,
              body: written("Their text goes, and they can't write another on their profile until you let them."),
              yes: "Stop them",
            }),
          ),
    ),
    wrong,
  );
}
const counted = (n) => {
  $("[data-people-waiting]").textContent = n ? `Waiting (${count(n)})` : "Waiting";
};

// ---- badges ----
async function badges() {
  const { badges: list, given, rules } = await call("/admin/badges");
  if (view !== "badges") return;
  put(
    list.map((badge) =>
      badgeCard(
        badge,
        given.filter((one) => one.badge === badge.id),
        rules.find((one) => one.badge === badge.id),
      ),
    ),
  );
}
function badgeCard(badge, given, rule) {
  const words = BADGES[badge.id] ?? { name: badge.id, about: "" },
    has = given.filter((one) => !one.taken),
    taken = given.filter((one) => one.taken);
  const wrong = bad(),
    person = input("", {
      maxlength: 16,
      spellcheck: "false",
      placeholder: "Minecraft name",
      "aria-label": `Give the ${words.name} badge to`,
    });
  const change = async (method, id) => {
    await call(`/admin/badges/${badge.id}/people/${id}`, { method });
    changed();
    await show();
  };
  // Staff is trust: whoever gives it sees who they are giving it to, not only a name that may have changed hands
  const sure = (one) =>
    !badge.byHand ||
    ask({
      title: `Is ${one.name} Portal staff?`,
      body: [
        h(
          "div",
          { class: "badge__person" },
          face(one, "s"),
          h(
            "div",
            {},
            h("strong", { class: "as-written" }, one.name),
            h("small", {}, `Joined ${day(one.created)}, last here ${ago(one.seen)}`),
            h("small", { class: "mono" }, one.id),
          ),
          one.suspended ? h("span", { class: "tag tag--bad" }, "Suspended") : null,
        ),
        written("Everybody who looks at their profile will see the badge and trust them for it."),
      ],
      yes: "Yes, give it",
    });
  const find = async (typed, same) => (await call(`/admin/users?q=${encodeURIComponent(typed)}`)).users.find(same);
  const give = async () => {
    const typed = person.value.trim();
    wrong.textContent = "";
    if (!typed) {
      wrong.textContent = "Type a Minecraft name first.";
      return person.focus();
    }
    try {
      const one = await find(typed, (u) => u.name.toLowerCase() === typed.toLowerCase());
      if (!one) return void (wrong.textContent = `Nobody called ${typed} has a Portal account.`);
      if (has.some((h) => h.id === one.id)) return void (wrong.textContent = `${one.name} has it already.`);
      if (!(await sure(one))) return;
      await change("PUT", one.id);
    } catch (e) {
      wrong.textContent = e.message;
    }
  };
  person.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      give();
    }
  });
  const back = async (one) => {
    if (
      !(await ask({
        title: `Take ${words.name} back from ${one.name || "somebody who left"}?`,
        body: written(
          badge.byHand ? "It goes from their profile at once." : "They stay without it, also if their account is old enough for it.",
        ),
        yes: "Take it back",
        danger: true,
      }))
    )
      return;
    await change("DELETE", one.id);
  };
  const again = async (one) => {
    const now = await find(one.id, (u) => u.id === one.id);
    if (!now) return void (wrong.textContent = "They have no Portal account any more.");
    if (await sure(now)) await change("PUT", one.id);
  };
  const row = (one, label, run) =>
    h(
      "div",
      { class: `pick__item${one.taken ? " is-off" : ""}` },
      h("div", {}, who(one.id, one.name)),
      h("span", { class: "num" }, `${one.taken ? "Taken back" : "Given"} ${ago(one.at)}`),
      button(
        label,
        async () => {
          wrong.textContent = "";
          try {
            await run(one);
          } catch (e) {
            wrong.textContent = e.message;
          }
        },
        { "aria-label": `${label}: ${one.name || "somebody who left"}` },
      ),
    );
  return h(
    "section",
    { class: "card badge" },
    h("img", { class: "badge__art", src: `/static/badges/${badge.id}.webp`, alt: "", width: 96, height: 96 }),
    h("div", { class: "badge__head" }, h("h2", {}, words.name), h("p", {}, words.about)),
    badge.byHand ? null : everybody(badge, words, rule),
    h("div", { class: "pick__form" }, field("Give it by hand", h("span", { class: "badge__give" }, person, button("Give", give))), wrong),
    has.length || taken.length
      ? h(
          "div",
          { class: "pick__list" },
          has.map((one) => row(one, "Take back", back)),
          taken.map((one) => row(one, "Give again", again)),
        )
      : h("p", { class: "empty" }, "Nobody was given it by hand."),
    badge.total > given.length ? h("p", { class: "muted fine" }, `The latest ${count(given.length)} of ${count(badge.total)}.`) : null,
  );
}
// Everybody whose account is older than a day. How many that is comes first, the change only after it was seen.
function everybody(badge, words, rule) {
  const day = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 10),
    pick = input(rule ? day(rule.before) : "", { type: "date", max: day(Date.now()) }),
    wrong = bad();
  const send = (before, look) =>
    call(`/admin/badges/${badge.id}/rule`, { method: "PUT", body: { before, ...(look ? { look: true } : {}) } });
  const set = async () => {
    wrong.textContent = "";
    if (!pick.value) return void (wrong.textContent = "Choose a day first.");
    const before = new Date(pick.value + "T00:00:00").getTime();
    try {
      const will = await send(before, true);
      if (!will.people) return void (wrong.textContent = "No account is older than that.");
      if (rule && !will.gain && !will.lose) return void (wrong.textContent = "That changes nothing: the same people have it.");
      const parts = [will.gain && `${people(will.gain)} will get it`, will.lose && `${people(will.lose)} will lose it`].filter(Boolean);
      if (
        !(await ask({
          title: will.lose ? `Take ${words.name} from ${people(will.lose)}?` : `Give ${words.name} to ${people(will.gain || will.people)}?`,
          body: [
            `Everybody whose account was made before ${day(before)} has it then: ${people(will.people)}.`,
            written(`${parts.length ? `${parts.join(" and ")}. ` : ""}Whoever you gave it to or took it from by hand stays as they are.`),
          ],
          yes: will.lose ? "Change it" : "Give it to them",
          danger: !!will.lose,
        }))
      )
        return;
      await send(before);
      changed();
      await show();
    } catch (e) {
      wrong.textContent = e.message;
    }
  };
  const end = async () => {
    if (
      !(await ask({
        title: "Take it back from everybody who has it for their account's age?",
        body: written(`${people(rule.people)} would lose it. Whoever was given it by hand keeps it.`),
        yes: "Take it back",
        danger: true,
      }))
    )
      return;
    try {
      await send(0);
      changed();
      await show();
    } catch (e) {
      wrong.textContent = e.message;
    }
  };
  return h(
    "div",
    { class: "pick__form" },
    field(
      rule ? `Accounts made before this day have it: ${people(rule.people)}` : "Everybody with an account made before",
      h("span", { class: "badge__give" }, pick, button(rule ? "Change" : "See how many", set), rule ? button("Take it back", end) : null),
    ),
    wrong,
  );
}

const VIEWS = { waiting: reports, decided: reports, badges };
// Shows the open part. What went wrong stands where it would have been, with a way to try again.
async function show() {
  const at = view;
  try {
    await VIEWS[at]();
    stamp();
  } catch (e) {
    if (view === at) put(failed(e, () => (wait(), show())));
  }
}
const wait = () => put(h("p", { class: "empty" }, "Loading."));
/**
 * The tab. `use` hands over the page's own way to ask the service, its time stamp, what to do when the log has more, and
 * how to open somebody's account.
 */
export function profiles(use) {
  ({ call, stamp, changed, open } = use);
  const shown = () => {
    for (const b of $$("[data-people-view] button")) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  };
  $("[data-people-view]").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.dataset.view === view) return;
    view = b.dataset.view;
    shown();
    wait();
    show();
  });
  shown();
  wait();
  return async () => {
    // how many reports wait is worth knowing whichever part is open
    if (view !== "waiting")
      call("/admin/reports").then(
        (got) => counted(got.total),
        () => {},
      );
    await show();
  };
}
