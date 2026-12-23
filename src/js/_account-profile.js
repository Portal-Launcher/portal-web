// A profile: who somebody is, standing beside their life in Minecraft. Yours, as you or as others see it, and other
// people's. What may be seen is decided by the service alone (src/people.ts in portal-api): what does not come is not
// there.
import { ask, count, failed, h, hold, icon } from "./_dom.js";
import back from "../icons/arrow-right.svg";
import more from "../icons/ellipsis.svg";
import boxed from "../icons/package.svg";
import pencil from "../icons/pencil.svg";
import pin from "../icons/map-pin.svg";
import since from "../icons/calendar.svg";
import { face } from "./_face.js";
import { CAPES, bust, stand } from "./_figure.js";
import { thing } from "./_badges.js";
import { editor } from "./_account-edit.js";
import { packs as lookUp, pic } from "./_packs.js";
import { FIRSTS, LIKES, dayAgo, dayOf, hoursLong, hoursOf, linksOf, monthOf, split, trait } from "./_life.js";

const part = (title, ...kids) => h("section", { class: "part" }, h("h2", {}, title), ...kids);
const list = (names) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

// ---- about them ----
/** Under the Minecraft name, never instead of it: the name they go by, and their pronouns. */
const goesBy = (p) =>
  p.as || p.pronouns
    ? h(
        "p",
        { class: "front__as" },
        p.as ? h("strong", { dir: "auto" }, p.as) : null,
        p.pronouns ? h("span", { dir: "auto" }, p.pronouns) : null,
      )
    : null;
/** Everything they typed themselves, for a report about it. */
const wrote = (p) =>
  [p.as, p.pronouns, p.words, p.place, ...linksOf(p.links).map((l) => `${l.site}: ${l.name}`)].filter(Boolean).join("\n");
function about(p, self) {
  const n = p.counts ?? {},
    one = (key, word, many, href) =>
      n[key] == null
        ? null
        : h(
            self ? "a" : "span",
            { class: "about__n", href: self ? href : null },
            h("b", {}, count(n[key])),
            ` ${n[key] === 1 ? word : many}`,
          ),
    likes = (p.likes ?? []).filter((k) => Object.hasOwn(LIKES, k)).map((k) => LIKES[k]),
    rows = [
      [
        one("friends", "friend", "friends", "#friends"),
        one("followers", "follower", "followers", "#friends"),
        one("following", "following", "following", "#friends"),
      ],
      [
        p.place
          ? h(
              "span",
              { class: "about__fact" },
              icon(pin),
              h("span", { class: "sr" }, "Where they are: "),
              h("span", { dir: "auto" }, p.place),
            )
          : null,
        p.joined ? h("span", { class: "about__fact" }, icon(since), `On Portal since ${monthOf(p.joined)}`) : null,
        likes.length ? h("span", { class: "about__fact" }, icon(boxed), `Into ${list(likes)}`) : null,
      ],
      linksOf(p.links).map((l) =>
        h(
          l.href ? "a" : "span",
          { class: "about__link", ...(l.href ? { href: l.href, ...away, rel: "noopener noreferrer nofollow ugc" } : {}) },
          h("small", {}, l.site),
          " ",
          l.name,
        ),
      ),
    ]
      .map((r) => r.filter(Boolean))
      .filter((r) => r.length);
  return rows.length
    ? h(
        "section",
        { class: "about", "aria-label": self ? "About you" : `About ${p.name}` },
        rows.map((r) => h("div", {}, r)),
      )
    : null;
}

// ---- hours ----
function years(byYear) {
  const all = Object.keys(byYear).map(Number);
  if (all.length < 2) return null;
  const from = Math.min(...all),
    to = Math.max(...all),
    most = Math.max(...Object.values(byYear)),
    best = all.find((y) => byYear[y] === most),
    span = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return h(
    "ol",
    { class: `years${span.length > 9 ? " is-many" : ""}`, "aria-label": "Hours by year" },
    span.map((y) => {
      const s = byYear[y] ?? 0;
      return h(
        "li",
        {
          class: y === best ? "is-best" : null,
          style: `--k:${s ? Math.max(0.02, s / most) : 0}`,
          tabindex: 0,
          "aria-label": `${y}: ${s ? hoursLong(s) : "nothing"}`,
        },
        h("span", { class: "years__n", "aria-hidden": "true" }, s ? hoursLong(s) : "Nothing"),
        h("i", { "aria-hidden": "true" }),
        h("span", { class: "years__y", "aria-hidden": "true" }, h("b", {}, String(y).slice(0, 2)), String(y).slice(2)),
      );
    }),
  );
}
function life(p, { self, go }) {
  const hours = p.hours;
  if (!hours && !p.firsts?.length) return null;
  const parts = hours && split(hours, !self && p.relation === "none"),
    dated = Object.keys(hours?.years ?? {});
  return part(
    "A life in Minecraft",
    h(
      "div",
      { class: "lives" },
      h(
        "div",
        {},
        hours &&
          h(
            "p",
            { class: "life" },
            h("b", {}, hoursOf(hours.total)),
            ` ${hoursOf(hours.total) === "1" ? "hour" : "hours"}${hours.since ? ` since ${monthOf(hours.since)}` : dated.length === 1 ? ` in ${dated[0]}` : ""}`,
          ),
        parts && h("p", { class: "life__of" }, `${count(parts.dated)} timed by Portal, ${count(parts.before)} from before or elsewhere`),
        hours && years(hours.years ?? {}),
        go,
      ),
      p.firsts?.length
        ? h(
            "ul",
            { class: "firsts" },
            p.firsts
              .filter((f) => Object.hasOwn(FIRSTS, f.key))
              .map((f) =>
                h(
                  "li",
                  {},
                  h("img", { src: `/static/firsts/${f.key}.webp`, alt: "", width: 56, height: 56, loading: "lazy" }),
                  h("span", {}, h("strong", {}, FIRSTS[f.key]), h("small", {}, p.relation === "none" ? monthOf(f.at) : dayOf(f.at))),
                ),
              ),
          )
        : null,
    ),
  );
}

// ---- packs ----
const away = { target: "_blank", rel: "noopener noreferrer", referrerpolicy: "no-referrer" };
const nameOf = (one) => one.title ?? `A pack from ${one.site}`;
function played(p, { self }) {
  if (!p.packs?.length) return null;
  const box = h(
    "ul",
    { class: `packs packs--${Math.min(4, p.packs.length)}`, "aria-busy": "true" },
    p.packs.map(() => h("li", {}, h("span", { class: "pack" }, h("span", { class: "pack__pic" })))),
  );
  lookUp(p.packs.map((k) => k.key)).then((found) => {
    box.removeAttribute("aria-busy");
    box.replaceChildren(
      ...p.packs.map((k) => {
        const one = found.get(k.key);
        return h(
          "li",
          {},
          h(
            "a",
            { class: "pack", href: one.href, ...away },
            h(
              "span",
              { class: `pack__pic${one.small ? "" : " is-bare"}` },
              one.small ? pic(one.small) : one.icon ? pic(one.icon) : h("b", { "aria-hidden": "true" }, one.title ?? one.site),
            ),
            h("strong", {}, nameOf(one)),
            h(
              "small",
              {},
              [k.seconds ? hoursLong(k.seconds) : "", k.key === p.pins?.pack ? (self ? "your pick" : "their pick") : ""]
                .filter(Boolean)
                .join(", ") || one.site,
            ),
          ),
        );
      }),
    );
  });
  return part(self ? "What you play" : "What they play", box);
}

// ---- known for ----
function known(p, { self }) {
  const used = {},
    all = (p.best ?? []).map((b) => trait(b.key, b.n, used)).filter(Boolean);
  if (!all.length) return null;
  return part(
    self ? "What you are known for" : "What they are known for",
    h(
      "ul",
      { class: "known" },
      all.map((t) =>
        h(
          "li",
          {},
          h("p", {}, h("b", {}, t.number, t.unit ? ` ${t.unit}` : ""), " ", h("span", {}, t.label)),
          t.like ? h("small", {}, t.like) : null,
        ),
      ),
    ),
  );
}

// ---- capes and names ----
function capes(p, { self, figure }) {
  if (!p.capes?.length) return null;
  const said = h("p", { class: "capes__say", role: "status" });
  const all = p.capes.map((c) => {
    const b = h(
      "button",
      { class: "cape", type: "button", "aria-pressed": "false", "aria-label": `${c.name || "A cape"}: put it on` },
      h("span", { class: "cape__cloth", style: `background-image:url("${CAPES}${encodeURIComponent(c.hash)}")` }),
      h("span", {}, c.name || "A cape"),
    );
    b.addEventListener("click", () => {
      const on = b.getAttribute("aria-pressed") !== "true";
      for (const o of all) o.setAttribute("aria-pressed", String(o === b && on));
      figure()?.cape(on ? c.hash : "");
      said.textContent = on
        ? `${self ? "You are" : `${p.name} is`} wearing ${c.name || "it"} in the picture. In the game nothing changes.`
        : "";
    });
    return b;
  });
  return part(self ? "Your capes" : "Their capes", h("div", { class: "capes" }, all), said);
}
function names(p, { self }) {
  if (!p.names?.length) return null;
  return part(
    self ? "Names you had" : "Names they had",
    h(
      "ul",
      { class: "names" },
      p.names.map((n) =>
        h(
          "li",
          {},
          h("strong", { class: "as-written" }, n.name),
          h("small", {}, `until ${p.relation === "none" ? monthOf(n.until) : dayOf(n.until)}`),
        ),
      ),
    ),
  );
}

// ---- side by side ----
const FAR = new Set(["walked", "flown", "sailed", "ridden", "swum"]);
const even = (a, b) => Math.max(a, b) < Math.min(a, b) * 1.05;
function ahead(a, b, key, them) {
  const who = a > b ? "You" : them,
    [most, least] = [Math.max(a, b), Math.min(a, b)];
  if (!least) return `Only ${a > b ? "you" : them}`;
  const r = most / least;
  if (even(a, b)) return "Neck and neck";
  if (r < 1.95) return `${who}, by ${Math.round((r - 1) * 100)}%`;
  return `${who}, ${r < 10 ? (Math.round(r * 10) / 10).toLocaleString() : count(r)} times as ${FAR.has(key) ? "far" : key === "hours" ? "long" : "many"}`;
}
/** Who was there first, and by how long. `ms` is above nothing where it was you. */
function sooner(ms, same, them) {
  if (same) return "On the very same day";
  const days = Math.max(1, Math.round(Math.abs(ms) / 864e5)),
    [n, what] = days < 60 ? [days, "day"] : days < 730 ? [Math.round(days / 30.4), "month"] : [Math.round(days / 365.25), "year"];
  return `${ms > 0 ? "You" : them}, ${n} ${what}${n === 1 ? "" : "s"} earlier`;
}
function tiles({ me, them }, pack) {
  const of = (side) => (pack ? { ...side.packs?.find((k) => k.key === pack) } : { seconds: side.hours?.total, stats: side.stats }),
    [a, b] = [of(me), of(them)],
    rows = [];
  if (a.seconds && b.seconds)
    rows.push(["hours", pack ? "Hours in this pack" : "Hours in Minecraft", a.seconds, b.seconds, hoursOf(a.seconds), hoursOf(b.seconds)]);
  for (const key of new Set([...Object.keys(a.stats ?? {}), ...Object.keys(b.stats ?? {})])) {
    const [x, y] = [a.stats?.[key] ?? 0, b.stats?.[key] ?? 0],
      say = (n) => {
        const t = trait(key, n);
        return t ? `${t.number}${t.unit ? ` ${t.unit}` : ""}` : "0";
      },
      label = trait(key, 1)?.label;
    if (label && a.stats && b.stats && (x || y)) rows.push([key, label[0].toUpperCase() + label.slice(1), x, y, say(x), say(y)]);
  }
  // the first times are only known for all of Minecraft, not for a pack
  if (!pack)
    for (const { key, at } of me.firsts ?? []) {
      const other = them.firsts?.find((f) => f.key === key)?.at;
      if (other && Object.hasOwn(FIRSTS, key)) rows.push([key, FIRSTS[key], other, at, dayOf(at), dayOf(other), true]);
    }
  // nobody is ahead in how often they died, and a hair's breadth is nobody's either
  const open = rows.filter((r) => r[0] !== "deaths" && (r[6] ? r[4] !== r[5] : !even(r[2], r[3])));
  return { rows, mine: open.filter((r) => r[2] > r[3]).length, theirs: open.filter((r) => r[3] > r[2]).length };
}
const tile =
  ({ me, them }) =>
  ([key, label, a, b, sayA, sayB, first]) =>
    h(
      "li",
      { class: `vs${key === "hours" ? " vs--lead" : first ? " vs--first" : ""}` },
      first ? h("img", { src: `/static/firsts/${key}.webp`, alt: "", width: 44, height: 44, loading: "lazy" }) : null,
      h("h3", {}, label),
      h(
        "p",
        { class: a >= b || key === "deaths" || (!first && even(a, b)) ? "is-more" : null },
        face(me, "s"),
        h("span", { class: "sr" }, "You: "),
        h("b", {}, sayA),
      ),
      h(
        "p",
        { class: b >= a || key === "deaths" || (!first && even(a, b)) ? "is-more" : null },
        face(them, "s"),
        h("span", { class: "sr" }, `${them.name}: `),
        h("b", {}, sayB),
      ),
      first ? null : h("i", { style: `--a:${a / (a + b)}`, "aria-hidden": "true" }),
      h("small", {}, first ? sooner(a - b, sayA === sayB, them.name) : ahead(a, b, key, them.name)),
    );

const pairOf = (...two) => {
  const there = two.filter(Boolean);
  return there.length > 1 ? h("div", { class: "two" }, ...there) : there[0];
};
const WHY = [
  ["rude", "It is rude or hateful"],
  ["sexual", "It is sexual"],
  ["private", "It gives away somebody's private details"],
  ["pretending", "They pretend to be somebody else"],
  ["other", "Something else"],
];

// What stands behind somebody: a real picture from the pack they play most, and Portal's own valley for whoever shows none.
async function behind(box, key, caption) {
  const one = key ? (await lookUp([key])).get(key) : null,
    paint = () => pic(`/valley/dusk.avif?v=${FILES.valley?.["dusk.avif"] ?? ""}`, "", { eager: true });
  // the small one is there at once, and the real one comes in over it
  if (one?.picture)
    box.replaceChildren(
      ...(one.small && one.small !== one.picture ? [pic(one.small, "is-small", { eager: true })] : []),
      pic(one.picture, "", { eager: true, gone: (i) => i.replaceWith(one.small ? "" : paint()) }),
    );
  else box.replaceChildren(paint());
  caption?.(one?.title ? one : null);
}

/**
 * The profile pages in `box`. `use`: {api, me, social(): the friends lists, on(run): called when they change, say(friend), remove(p),
 * block(p), changed(), title(text), year(): this year for somebody whose profile has no hours yet}.
 */
export function profiles(box, use) {
  const { api, me } = use;
  let figures = [],
    turn = 0,
    mine = null,
    supported = null,
    here = null;
  const clear = () => {
    for (const f of figures) f.stop();
    figures = [];
  };
  const figure = (person, side = -1) => {
    const out = h("div", { class: "fig" });
    figures.push(stand(out, person, side));
    return out;
  };

  /** The picture at the top: them, in what they play. What is said over it can change while they stand there. */
  function banner(person) {
    const back = h("div", { class: "front__back" }),
      above = h("p", { class: "front__in" }),
      say = h("div", { class: "front__more" }),
      things = h("div", { class: "things" }),
      name = h("h1", { class: "as-written", tabindex: -1, style: `--n:${Math.max(7, [...person.name].length)}` }, person.name);
    let at;
    return {
      el: h(
        "header",
        { class: "front night" },
        back,
        figure(person),
        h("div", { class: "front__say" }, above, h("div", { class: "front__name" }, name, things), say),
      ),
      show(p, ...more) {
        const pack = p?.packs?.find((k) => k.key === p.pins?.pack) ?? p?.packs?.[0],
          key = pack?.key ?? "";
        things.replaceChildren(...(p?.badges ?? []).map(thing));
        say.replaceChildren(...more.flat().filter(Boolean));
        if (at === key) return;
        at = key;
        above.replaceChildren();
        behind(back, key, (one) => {
          if (one && at === key)
            above.replaceChildren(
              "In ",
              h("a", { href: one.href, ...away }, one.title),
              pack.seconds ? `, ${hoursLong(pack.seconds)}` : "",
            );
        });
      },
    };
  }

  // what friends are doing: who plays first, and nothing at all when nobody is there
  const nowLine = h("div", { class: "nows" });
  function now() {
    const on = (use.social()?.friends ?? []).filter((f) => f.state && f.state !== "offline"),
      playing = on.filter((f) => f.state === "playing"),
      shown = (playing.length ? playing : on).slice(0, 4),
      others = on.length - shown.length;
    nowLine.hidden = !shown.length;
    if (!shown.length || nowLine.contains(document.activeElement)) return;
    nowLine.replaceChildren(
      h(
        "span",
        { class: "nows__faces" },
        shown.map((f) => face(f, "s")),
      ),
      h(
        "p",
        {},
        h(
          "strong",
          {},
          playing.length === 1
            ? `${playing[0].name} is playing ${playing[0].game?.name || "Minecraft"}`
            : `${list(shown.map((f) => f.name))} ${shown.length === 1 ? "is" : "are"} ${playing.length ? "playing" : "in Portal"}`,
        ),
        others ? ` and ${count(others)} more ${others === 1 ? "friend is" : "friends are"} in Portal` : "",
      ),
      h("a", { class: "link", href: "#friends" }, "See your friends"),
    );
  }
  use.on(() => here === "self" && now());

  // ---- yours ----
  // A service from before profiles has none to give: the page is about this year then.
  let asking = null,
    told;
  const settled = new Promise((ok) => (told = ok));
  const ready = () =>
    (asking ??= api("/people/me").then(
      (got) => ((mine = got), (supported = true), told()),
      (e) => {
        if (e.status !== 404) {
          asking = null;
          throw e;
        }
        supported = false;
        told();
      },
    ));
  /** Your page as others see it, one press from the settings that decide it. */
  const views = { friend: "A friend", everyone: "Anybody else" };
  const seenAs = (as) =>
    h(
      "div",
      { class: "seeas" },
      h("a", { class: "pro__back", href: "#visibility" }, icon(back), "Settings"),
      h("span", {}, "Your profile, seen by"),
      h(
        "nav",
        { class: "yeartabs", "aria-label": "Seen by" },
        Object.entries(views).map(([k, label]) => h("a", { href: `#as/${k}`, "aria-current": k === as ? "page" : null }, label)),
      ),
    );
  const nothing = (title, ...about) => h("div", { class: "nothing" }, h("h2", {}, title), about.length ? h("p", {}, ...about) : null);
  const plain = "Your Portal account is your Minecraft account.";
  const wordsIn = (p) => (p.words ? h("p", { class: "front__words", dir: "auto" }, p.words) : null);
  /** Your own page. `as`: what a friend, or anybody else, sees of it. */
  async function self(as = "") {
    here = as ? "as" : "self";
    const again = () => self(as);
    const t = ++turn;
    clear();
    const top = banner(me),
      body = h("div", { class: "pro__body" });
    if (!mine) {
      box.replaceChildren(top.el, body);
      try {
        await ready();
      } catch (e) {
        if (t !== turn) return;
        top.show(null, h("p", { class: "front__sub" }, plain));
        return body.replaceChildren(failed(e, again));
      }
      if (t !== turn) return;
    }
    if (!supported) {
      now();
      top.show(null, h("p", { class: "front__sub" }, plain));
      box.replaceChildren(top.el, body);
      const y = await year();
      if (t === turn) body.replaceChildren(nowLine, y);
      return;
    }
    let p = mine.profile;
    if (as) {
      box.replaceChildren(seenAs(as), top.el, body);
      try {
        p = (await api(`/people/me?as=${as}`)).profile;
      } catch (e) {
        return void (t === turn && body.replaceChildren(failed(e, again)));
      }
      if (t !== turn) return;
    }
    const you = !as,
      shut = p.shown === false;
    top.show(
      shut ? null : p,
      goesBy(p),
      wordsIn(p),
      you && !wrote(p) && !mine.muted
        ? h("p", { class: "front__sub" }, "Say who you are: a name, a few lines, where people find you.")
        : null,
      you ? h("div", { class: "front__acts" }, h("a", { class: "btn btn--lg", href: "#edit" }, icon(pencil), "Edit profile")) : null,
      you && mine.wordsHidden
        ? h(
            "p",
            { class: "front__note" },
            "What you wrote about yourself is hidden from everybody else: several people reported it, and Portal has not looked at it yet.",
          )
        : null,
      you && mine.muted ? h("p", { class: "front__note" }, "You can't write on your profile at the moment.") : null,
    );
    if (shut)
      return body.replaceChildren(
        nothing(
          as === "friend" ? "Your friends see nothing here" : "Anybody else sees nothing here",
          "Not even that you have a profile. Your name and your skin are public in Minecraft itself.",
        ),
      );
    const u = { self: true, figure: () => figures[0] },
      got = [
        life(p, {
          ...u,
          go: you && me.prefs.stats && p.hours ? h("a", { class: "link part__go", href: "/stats" }, "See your year") : null,
        }),
        played(p, u),
        known(p, u),
        pairOf(capes(p, u), names(p, u)),
      ].filter(Boolean),
      start = you && !p.hours ? await year() : null;
    if (t !== turn) return;
    if (you) now();
    body.replaceChildren(
      ...[about(p, true)].filter(Boolean),
      ...(you && me.prefs.told === false
        ? [
            h(
              "p",
              { class: "pro__shut" },
              "Only you see this page so far. ",
              h("a", { class: "link", href: "#visibility" }, "Choose who else may"),
            ),
          ]
        : []),
      ...(you ? [nowLine] : []),
      ...got,
      ...(start ? [start] : []),
      ...(you || got.length
        ? []
        : [
            nothing(
              `${as === "friend" ? "A friend" : "Anybody else"} sees your name${p.badges?.length ? " and your badges" : ""}, and nothing more`,
            ),
          ]),
    );
    if (you) box.replaceChildren(top.el, body);
  }
  async function edit() {
    here = "edit";
    const t = ++turn;
    clear();
    const top = banner(me),
      body = h("div", { class: "pro__body" }, h("p", { class: "empty" }, "Getting your profile"));
    top.el.classList.add("front--edit");
    box.replaceChildren(top.el, body);
    // asked anew: the launcher, or this page on another PC, may have saved something since
    const again = async () => ((asking = null), await ready(), mine);
    try {
      await again();
    } catch (e) {
      return void (t === turn && body.replaceChildren(failed(e, edit)));
    }
    if (t !== turn) return;
    if (!supported) return void (location.hash = "profile");
    body.replaceChildren(
      editor({
        mine,
        again,
        show: (d) =>
          top.show(
            { ...mine.profile, pins: { ...mine.profile.pins, pack: d.pack || undefined } },
            goesBy(d),
            wordsIn(d) ?? h("p", { class: "front__sub" }, "Your description stands here."),
          ),
        save: async (change) => (mine = await api("/people/me", { method: "PATCH", body: change })),
        done: () => (location.hash = "profile"),
      }),
    );
  }
  // Somebody whose launcher has not sent anything yet: this year from their statistics, if they keep any
  async function year() {
    const y = await use.year().catch(() => null),
      n = y && hoursOf(y.seconds);
    if (y?.seconds)
      return part(
        `${y.year} so far`,
        h(
          "p",
          { class: "life" },
          h("b", {}, n),
          ` ${n === "1" ? "hour" : "hours"} in ${count(y.plays)} ${y.plays === 1 ? "session" : "sessions"}`,
        ),
        h("a", { class: "link part__go", href: "/stats" }, "See your year"),
      );
    return me.prefs.stats
      ? nothing(
          "Your life in Minecraft starts here",
          "Play something from Portal. Your hours, your packs and your first times show up on this page.",
        )
      : nothing(
          "Play statistics are off",
          "Your hours, your first times and what you are known for come from them. ",
          h("a", { class: "link", href: "#settings" }, "Turn them on in Settings"),
        );
  }
  // ---- somebody else's ----
  const home = (href, words) => h("a", { class: "pro__back", href }, icon(back), words);
  const nearOf = (id) => {
    const s = use.social() ?? {};
    return [...(s.friends ?? []), ...(s.incoming ?? []), ...(s.outgoing ?? [])].find((f) => f.id === id);
  };
  async function person(id) {
    here = id;
    const t = ++turn,
      near = nearOf(id),
      up = home("#friends", "Friends");
    clear();
    box.replaceChildren(up, h("p", { class: "empty" }, "Getting their profile"));
    let p;
    try {
      p = (await api(`/people/${id}`)).profile;
    } catch (e) {
      if (t === turn)
        box.replaceChildren(
          up,
          failed(e, () => person(id)),
        );
      return;
    }
    if (t !== turn) return;
    const one = { id, name: p.name ?? near?.name ?? "Minecraft player" },
      top = banner(one),
      body = h("div", { class: "pro__body" }),
      friend = p.relation === "friend" || (p.shown === false && near?.friendsSince != null),
      wrong = h("p", { class: "front__note", role: "alert" });
    use.title(one.name);
    box.replaceChildren(up, top.el, body);
    if (p.shown === false) {
      top.show(null, h("div", { class: "front__acts" }, menu(one, friend, null)));
      return void body.replaceChildren(nothing("There is nothing to see here", "They keep their profile to themselves, or have none."));
    }
    const doing = friend && near?.state && near.state !== "offline" ? use.say(near) : null;
    const act = (label, run, cls = "btn btn--lg") => {
      const b = h("button", { class: cls, type: "button" }, label);
      b.addEventListener(
        "click",
        hold(b, async () => {
          wrong.textContent = "";
          try {
            await run();
            await person(id);
          } catch (e) {
            wrong.textContent = e.message;
          }
        }),
      );
      return b;
    };
    const facts = [
      p.friendsSince ? `Friends since ${monthOf(p.friendsSince)}` : "",
      p.at && friend ? `last brought up to date ${dayAgo(p.at)}` : "",
      p.friends?.length ? `${count(p.friends.length)} ${p.friends.length === 1 ? "friend" : "friends"} in common` : "",
    ].filter(Boolean);
    top.show(
      p,
      goesBy(p),
      p.words ? h("p", { class: "front__words", dir: "auto" }, p.words) : null,
      doing || facts.length
        ? h(
            "p",
            { class: "front__sub" },
            doing ? [h("strong", {}, doing[0]), doing[1] ? `, ${doing[1]}` : "", ". "] : null,
            facts.length ? `${facts.join(", ")}.` : "",
          )
        : null,
      h(
        "div",
        { class: "front__acts" },
        p.comparing === "on" ? h("a", { class: "btn btn--primary btn--lg", href: `#compare/${id}` }, "Compare with you") : null,
        !friend && (p.follows || p.mayFollow)
          ? p.follows
            ? act("Stop following", () => api(`/follows/${id}`, { method: "DELETE" }))
            : act("Follow", () => api(`/follows/${id}`, { method: "PUT" }), "btn btn--primary btn--lg")
          : null,
        !friend && !use.social()?.outgoing?.some((o) => o.id === id)
          ? act("Ask to be friends", async () => {
              await api("/friends/requests", { method: "POST", body: { name: one.name } });
              await use.changed();
            })
          : null,
        menu(one, friend, p),
      ),
      wrong,
    );
    const u = { self: false, figure: () => figures[0] },
      got = [life(p, u), played(p, u), known(p, u), pairOf(capes(p, u), names(p, u))].filter(Boolean);
    body.replaceChildren(
      ...[about({ ...p, name: one.name }, false)].filter(Boolean),
      ...(got.length ? got : [nothing(`${one.name} shows nothing more`)]),
      ...(p.friends?.length
        ? [
            part(
              "Friends in common",
              h(
                "ul",
                { class: "commons" },
                p.friends.map((f) => h("li", {}, h("a", { href: `#person/${f.id}` }, bust(f), h("span", { class: "as-written" }, f.name)))),
              ),
            ),
          ]
        : []),
    );
  }

  async function compare(id) {
    here = "compare";
    const t = ++turn,
      up = home(`#person/${id}`, nearOf(id)?.name ?? "Back");
    clear();
    box.replaceChildren(up, h("p", { class: "empty" }, "Putting you side by side"));
    let two;
    try {
      two = await api(`/compares/${id}`);
    } catch (e) {
      if (t === turn)
        box.replaceChildren(
          up,
          e.status === 404
            ? nothing(
                "You don't compare with them",
                "Ask them in Portal: open their profile there and press Compare. Both of you have to say yes.",
              )
            : failed(e, () => compare(id)),
        );
      return;
    }
    if (t !== turn) return;
    const { me: a, them: b } = two;
    up.lastChild.textContent = b.name;
    use.title(`You and ${b.name}`);
    const left = h("div", { class: "front__back" }),
      right = h("div", { class: "front__back front__back--b" }),
      own = a.packs?.[0]?.key,
      other = b.packs?.[0]?.key;
    behind(left, own ?? other);
    if (own !== other) behind(right, other ?? own);
    const side = (p, cls) =>
      h(
        "div",
        { class: `duo__one ${cls}` },
        h("h2", { class: "as-written", style: `--n:${Math.max(7, [...p.name].length)}` }, p.name),
        p.hours
          ? h("p", {}, `${hoursLong(p.hours.total)}${p.hours.since && !split(p.hours) ? ` since ${monthOf(p.hours.since)}` : ""}`)
          : null,
      );
    const said = h("p", { class: "duo__say" }),
      out = h("ul", { class: "tiles" }),
      show = (pack) => {
        const got = tiles(two, pack);
        said.replaceChildren(
          ...(got.rows.length
            ? [h("b", {}, `You are ahead in ${count(got.mine)}, ${b.name} in ${count(got.theirs)}.`)]
            : ["There is nothing both of you show each other yet."]),
        );
        out.replaceChildren(...got.rows.map(tile(two)));
      };
    const both = (a.packs ?? []).filter((k) => b.packs?.some((o) => o.key === k.key)),
      pick = h("select", { class: "field duo__pick", "aria-label": "What to compare" }, h("option", { value: "" }, "Everything"));
    pick.addEventListener("change", () => show(pick.value));
    if (both.length)
      lookUp(both.map((k) => k.key)).then((found) =>
        pick.append(...both.map((k) => h("option", { value: k.key }, nameOf(found.get(k.key))))),
      );
    const stop = h("button", { class: "quiet", type: "button" }, "Stop comparing");
    stop.addEventListener(
      "click",
      hold(stop, () =>
        ask({
          title: `Stop comparing with ${b.name}?`,
          body: "It ends for both of you at once. You can ask again in Portal after three days.",
          yes: "Stop",
          act: () => api(`/compares/${id}`, { method: "DELETE" }),
        }).then((done) => done && (location.hash = `#person/${id}`)),
      ),
    );
    box.replaceChildren(
      up,
      h(
        "header",
        { class: "front duo night" },
        left,
        own !== other ? right : "",
        h("h1", { class: "sr", tabindex: -1 }, `You and ${b.name}`),
        h("div", { class: "duo__figs" }, figure(a, 1), figure(b, -1)),
        side(a, ""),
        side(b, "duo__one--b"),
      ),
      h("div", { class: "duo__bar" }, said, both.length ? pick : null),
      out,
      h("p", { class: "duo__end" }, "What either of you hides from friends is not here. ", stop),
    );
    show("");
  }

  function menu(one, friend, p) {
    const top = h("summary", { class: "btn btn--lg btn--icon", "aria-label": `More for ${one.name}` }, icon(more)),
      item = (label, run) => {
        const b = h("button", { type: "button" }, label);
        b.addEventListener("click", hold(b, run));
        return b;
      };
    return h(
      "details",
      { class: "more more--up" },
      top,
      h(
        "div",
        { class: "more__menu" },
        friend ? item("Remove friend", async () => (await use.remove(one, top)) && person(one.id)) : null,
        p && wrote(p) ? item("Report what they wrote", () => report(one, p, top)) : null,
        item("Block", async () => (await use.block(one, top)) && (location.hash = "#friends")),
      ),
    );
  }
  async function report(one, p, top) {
    const why = WHY.map(([k, label], i) =>
      h("label", { class: "pickone" }, h("input", { type: "radio", name: "why", value: k, checked: i === 0 }), h("span", {}, label)),
    );
    const sent = await ask({
      title: `Report what ${one.name} wrote?`,
      body: [
        h("blockquote", { class: "reported", dir: "auto" }, wrote(p)),
        h("div", { role: "radiogroup", "aria-label": "What is wrong with it" }, why),
        `The owner of Portal reads every report. ${p.name} is not told about it.`,
      ],
      yes: "Report",
      busy: "Sending",
      back: top,
      act: () =>
        api(`/people/${one.id}/report`, {
          method: "POST",
          body: { why: why.map((l) => l.firstChild).find((i) => i.checked).value, version: p.version, words: p.words ?? "" },
        }),
    });
    if (sent) use.note("Thank you. The report is with Portal.");
  }
  return {
    self,
    edit,
    mine: () => mine,
    /** the service said something newer of you, on another part of the page */
    heard: (it) => (mine = it),
    person,
    compare,
    /** nothing is shown any more: whoever stood there goes */
    leave() {
      here = null;
      turn++;
      clear();
      box.replaceChildren();
    },
    supported: () => supported,
    /** settles once it is known whether the service has profiles */
    known: settled,
    ready,
  };
}
