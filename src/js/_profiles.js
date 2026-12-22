// The admin page's Profiles tab: what somebody wrote about themselves and others reported, and who has which badge.
// Badges are given here and nowhere else; the staff badge only one person at a time.
import { $, $$, ago, ask, clock, count, h } from "./_dom.js";
import { face } from "./_face.js";
import { button, field, input } from "./_shelf.js";

const WHYS = {
  rude: "Rude or hateful",
  sexual: "Sexual",
  private: "Somebody's private details",
  pretending: "Pretends to be somebody else",
  other: "Something else",
};
const DONE = { kept: "Kept", cleared: "Text removed", muted: "Writer stopped" };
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

let call, stamp, changed;
let view = "reports",
  decided = false;

const who = (id, name) =>
  h("span", { class: "who" }, face({ id, name: name || "?" }, "xs"), h("span", { class: "as-written" }, name || "Somebody who left"));
const put = (...cards) => $("[data-people]").replaceChildren(...cards.flat().filter(Boolean));
const written = (text) => `${text} This is written to the log.`;

// ---- what was reported ----
async function reports() {
  const { people } = await call(`/admin/reports${decided ? "?done=1" : ""}`);
  if (view !== "reports") return;
  if (!decided) counted(people.length);
  const which = h("div", { class: "yeartabs", role: "group", "aria-label": "Which reports" });
  for (const [key, label] of [
    [false, "Waiting"],
    [true, "Decided"],
  ]) {
    const b = h("button", { type: "button", "aria-pressed": String(decided === key) }, label);
    b.addEventListener("click", () => {
      decided = key;
      reports().then(stamp, () => {});
    });
    which.append(b);
  }
  put(
    h("div", { class: "card__bar" }, which),
    h(
      "p",
      { class: "muted fine" },
      "A text that three different people report is hidden until you decide. Only the text goes. The rest of the profile stays as its owner set it.",
    ),
    people.map(reported),
    people.length ? null : h("p", { class: "empty" }, decided ? "Nothing here yet." : "Nothing is waiting for you."),
  );
}
function reported(one) {
  const name = one.name || "Somebody who left";
  const decide = (choice, sure) => async () => {
    if (sure && !(await ask({ ...sure, danger: true }))) return;
    try {
      await call(`/admin/reports/${one.id}`, { method: "PATCH", body: { what: choice } });
      changed();
      await reports();
    } catch {}
  };
  // the same words reported by several people are shown once, with everybody under them
  const said = new Map();
  for (const r of one.reports) said.set(r.words, [...(said.get(r.words) ?? []), r]);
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
    ),
    ...[...said]
      .map(([words, list]) => [
        // what the reporter saw is what counts, so an edit since then is pointed out and hides nothing
        h(
          "blockquote",
          { class: "pick__words" },
          words === one.now ? null : h("small", {}, one.now ? "It said then" : "It said this, and is gone now"),
          words || "No words.",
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
              r.done ? h("span", { class: "tag" }, DONE[r.done] ?? r.done) : null,
            ),
          ),
        ),
      ])
      .flat(),
    one.now && !said.has(one.now) ? h("blockquote", { class: "pick__words" }, h("small", {}, "It says now"), one.now) : null,
    h(
      "div",
      { class: "card__go" },
      decided ? null : button("Keep it", decide("keep"), { class: "btn btn--sm btn--primary" }),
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
      one.muted
        ? button("Let them write again", decide("unmute"))
        : button(
            "Stop them from writing",
            decide("mute", {
              title: `Stop ${name} from writing?`,
              body: written("Their text goes, and they can't write another on their profile until you let them."),
              yes: "Stop them",
            }),
          ),
    ),
  );
}
const counted = (n) => {
  const e = $("[data-people-waiting]");
  e.textContent = n ? `Reports (${n})` : "Reports";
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
  const wrong = h("p", { class: "note-line is-bad", role: "alert" }),
    person = input("", {
      maxlength: 16,
      spellcheck: "false",
      placeholder: "Minecraft name",
      "aria-label": `Give the ${words.name} badge to`,
    });
  const change = async (method, id) => {
    await call(`/admin/badges/${badge.id}/people/${id}`, { method });
    changed();
    await badges();
  };
  const give = async () => {
    const typed = person.value.trim();
    wrong.textContent = "";
    if (!typed) {
      wrong.textContent = "Type a Minecraft name first.";
      return person.focus();
    }
    try {
      const { users } = await call(`/admin/users?q=${encodeURIComponent(typed)}`),
        one = users.find((u) => u.name.toLowerCase() === typed.toLowerCase());
      if (!one) return void (wrong.textContent = `Nobody called ${typed} has a Portal account.`);
      if (has.some((h) => h.id === one.id)) return void (wrong.textContent = `${one.name} has it already.`);
      if (
        badge.byHand &&
        !(await ask({
          title: `Is ${one.name} Portal staff?`,
          body: written(
            "Everybody who looks at their profile will see the badge and trust them for it. Check that this is the right account.",
          ),
          yes: "Yes, give it",
        }))
      )
        return;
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
  const row = (one, label, method) =>
    h(
      "div",
      { class: `pick__item${one.taken ? " is-off" : ""}` },
      h("div", {}, who(one.id, one.name)),
      h("span", { class: "num" }, `${one.taken ? "Taken back" : "Given"} ${ago(one.at)}`),
      button(label, () => change(method, one.id).catch(() => {}), { "aria-label": `${label}: ${one.name || "somebody who left"}` }),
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
          has.map((one) => row(one, "Take back", "DELETE")),
          taken.map((one) => row(one, "Give again", "PUT")),
        )
      : h("p", { class: "empty" }, "Nobody was given it by hand."),
  );
}
// Everybody whose account is older than a day. How many that is comes first, the change only after it was seen.
function everybody(badge, words, rule) {
  const day = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 10),
    pick = input(rule ? day(rule.before) : "", { type: "date", max: day(Date.now()) }),
    wrong = h("p", { class: "note-line is-bad", role: "alert" });
  const say = (n) => `${count(n)} ${n === 1 ? "person" : "people"}`;
  const send = (before, look) =>
    call(`/admin/badges/${badge.id}/rule`, { method: "PUT", body: { before, ...(look ? { look: true } : {}) } });
  const set = async () => {
    wrong.textContent = "";
    if (!pick.value) return void (wrong.textContent = "Choose a day first.");
    const before = new Date(pick.value + "T00:00:00").getTime();
    try {
      const { people } = await send(before, true);
      if (!people) return void (wrong.textContent = "No account is older than that.");
      const nice = new Date(before).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
      if (
        !(await ask({
          title: `Give ${say(people)} the ${words.name} badge?`,
          body: written(`Everybody whose account was made before ${nice}. Anybody you took it from by hand stays without it.`),
          yes: "Give it to them",
        }))
      )
        return;
      await send(before);
      changed();
      await badges();
    } catch (e) {
      wrong.textContent = e.message;
    }
  };
  const end = async () => {
    if (
      !(await ask({
        title: "Take it back from everybody who has it for their account's age?",
        body: written(`${say(rule.people)} would lose it. Whoever was given it by hand keeps it.`),
        yes: "Take it back",
        danger: true,
      }))
    )
      return;
    try {
      await send(0);
      changed();
      await badges();
    } catch {}
  };
  return h(
    "div",
    { class: "pick__form" },
    field(
      rule ? `Accounts made before this day have it: ${say(rule.people)}` : "Everybody with an account made before",
      h("span", { class: "badge__give" }, pick, button(rule ? "Change" : "See how many", set), rule ? button("Take it back", end) : null),
    ),
    wrong,
  );
}

const VIEWS = { reports, badges };
/** The tab. `use` hands over the page's own way to ask the service, its time stamp, and what to do when the log has more. */
export function profiles(use) {
  ({ call, stamp, changed } = use);
  const shown = () => {
    for (const b of $$("[data-people-view] button")) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  };
  $("[data-people-view]").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.dataset.view === view) return;
    view = b.dataset.view;
    shown();
    put(h("p", { class: "empty" }, "Loading."));
    VIEWS[view]().then(stamp, () => {});
  });
  shown();
  return async () => {
    // how many reports wait is worth knowing whichever part is open
    if (view !== "reports")
      call("/admin/reports").then(
        (got) => counted(got.people.length),
        () => {},
      );
    await VIEWS[view]();
  };
}
