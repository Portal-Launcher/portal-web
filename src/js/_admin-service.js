// Service: how much of Cloudflare's daily allowance is used, what failed on Portal's side, the switches, this page's
// passkeys, who is on the team, and the log.
import { shaped } from "./_api.js";
import { ask, clock, count, h, hold } from "./_dom.js";
import { team } from "./_admin-team.js";
import { addPasskey, canPasskey, showPasskey } from "./_passkey.js";
import { DAY, ago, words, bytes, empty, facts, many, part, parts, say, sheet } from "./_admin-kit.js";
import { gameName, losesCount, since } from "./_admin-hardware.js";

const SLOW = 60,
  HOLD = 85;
const USED = {
  workerRequests: "Requests to the service",
  doRequests: "Requests between its parts",
  doRowsRead: "Rows read, live service",
  doRowsWritten: "Rows written, live service",
  doDuration: "Working time, live service",
  d1RowsRead: "Rows read, database",
  d1RowsWritten: "Rows written, database",
};
const STEP = {
  expired: "Clearing out old sign-ins",
  tidy: "Tidying the live service",
  roll: "Adding up yesterday's statistics",
  stuck: "Finishing deleted accounts",
  members: "Checking accounts",
  index: "Making the database's indexes",
  trouble: "Clearing out old problems",
};
export const failure = (t) => STEP[t.what] ?? t.what;
// what a request was about, for somebody who does not know its address
const ABOUT = [
  [/ \/me\/later/, "statistics sent by launchers"],
  [/ \/stats/, "somebody's statistics"],
  [/ \/(friends|blocks)/, "friends"],
  [/ \/auth|\/me\/sessions/, "signing in"],
  [/ \/(sync|files)/, "synced files"],
  [/ \/links\/modrinth/, "Modrinth"],
  [/ \/admin/, "this page"],
  [/ \/live/, "live connections"],
  [/ \/relay/, "the relay"],
  [/ \/status/, "whether the service is up"],
  [/ \/go\b/, "the short links"],
  [/ \/community/, "what everybody plays"],
  [/ \/me\b/, "accounts"],
];
export const about = (what) => ABOUT.find(([is]) => is.test(what))?.[1] ?? what;
const fullest = (pace) =>
  Object.entries(pace?.usage ?? {})
    .filter(([, u]) => u)
    .map(([key, u]) => ({ key, name: USED[key] ?? key, ...u }))
    .sort((a, b) => b.percent - a.percent);
// what Today has to say about the allowance: nothing, while it is fine
export function limits(pace) {
  if (!pace) return [];
  const [top] = fullest(pace),
    out = [];
  if (pace.level === "slow")
    out.push(`${Math.round(top?.percent ?? SLOW)}% of a daily Cloudflare limit is used. Launchers are sending what can wait less often.`);
  if (pace.level === "hold")
    out.push(
      `${Math.round(top?.percent ?? HOLD)}% of a daily Cloudflare limit is used. Launchers hold back what can wait until ${clock(pace.until ?? Date.now())}.`,
    );
  if (pace.trouble) out.push("Cloudflare's usage could not be read, so the limits are not being watched.");
  return out;
}

export function service({ call, box, title, changed, person, log, waiting, figures, meet }) {
  const nav = h("div", { class: "bar-l" }),
    main = h("div", {});
  box.append(nav, main);
  let turn = 0;
  const crew = team({ call, meet, changed });

  async function health(t) {
    // each part on its own: the switches are needed most when something else can't be read
    const quiet = (p) => p.catch(() => null),
      [o, trouble, relay, agent, s] = await Promise.all([
        quiet(call("/admin/overview")),
        quiet(call("/admin/trouble").then((r) => shaped(r, "trouble:list"))),
        quiet(call("/admin/relay")),
        quiet(call("/admin/stats-agent")),
        quiet(figures.stats(7)),
      ]);
    if (t !== turn) return;
    const lost = (name) => part(name, null, empty("This could not be read just now."));
    main.replaceChildren(
      o ? allowance(o.pace) : lost("Today's allowance"),
      trouble ? failed(trouble) : lost("What failed"),
      switches(relay, agent, o),
      inGame(agent, s),
      o ? kept(o.storage) : lost("Storage"),
    );
  }
  function allowance(pace) {
    const rows = fullest(pace),
      top = rows[0];
    if (!top)
      return part(
        "Today's allowance",
        null,
        empty(pace?.trouble ? "Cloudflare's usage could not be read just now." : "Nothing measured yet today."),
      );
    const at = pace.measured ?? Date.now(),
      gone = (at % DAY) / DAY,
      // a guess from the day so far, once there is enough of it
      end = gone >= 0.25 ? Math.round(top.percent / gone) : null,
      state = {
        normal: `Launchers slow down at ${SLOW}% and hold back what can wait at ${HOLD}%.`,
        slow: "Launchers are sending what can wait less often.",
        hold: "Launchers are holding back what can wait until the day ends.",
      };
    const word = (p) => (p > HOLD ? "is-bad" : p > SLOW ? "is-warm" : "");
    return part(
      "Today's allowance",
      `Cloudflare's free plan, counted from midnight UTC. Read ${ago(at)}.${pace.trouble ? " The latest reading failed." : ""}`,
      h(
        "p",
        { class: "bit__say" },
        ...say`${top.name} is the fullest at ${`${Math.round(top.percent)}%`}${words(end ? ", heading for about " : "")}${end ? `${end}%` : words("")}${words(end ? " by the end of the day" : "")}. `,
        state[pace.level] ?? state.normal,
      ),
      h(
        "ul",
        { class: "limits" },
        rows.map((u) =>
          h(
            "li",
            {},
            h("span", {}, u.name),
            h(
              "span",
              { class: `limits__bar ${word(u.percent)}`, "aria-hidden": "true" },
              h("i", { style: `width:${Math.min(100, Math.max(0.4, u.percent))}%` }),
              h("s", { style: `left:${SLOW}%` }),
              h("s", { style: `left:${HOLD}%` }),
            ),
            h("strong", {}, `${u.percent && u.percent < 10 ? u.percent.toFixed(1) : Math.round(u.percent)}%`),
            h("small", {}, `${count(u.used)} of ${count(u.limit)}`),
          ),
        ),
      ),
    );
  }
  function failed(got) {
    let list = got.trouble,
      next = got.next;
    const out = h("div", {}),
      more = h("button", { class: "btn btn--sm", type: "button" }, "Show older");
    const draw = () => {
      out.replaceChildren(
        list.length
          ? h(
              "ul",
              { class: "fails" },
              list.map((t) =>
                h(
                  "li",
                  {},
                  h("time", { datetime: new Date(t.hour).toISOString() }, clock(t.last ?? t.hour)),
                  h(
                    "div",
                    {},
                    h("strong", {}, t.kind === "nightly" ? `Nightly run: ${failure(t).toLowerCase()}` : t.what),
                    h("p", {}, t.code),
                    h("p", { class: "mono" }, `Request ${t.request}`),
                  ),
                  h("span", {}, many(t.n, "time")),
                ),
              ),
            )
          : empty("Nothing failed in the last 7 days."),
      );
      more.hidden = !next;
    };
    more.addEventListener(
      "click",
      hold(more, async () => {
        const r = await call(`/admin/trouble?before=${next}`).catch(() => null);
        if (!r) return;
        list = [...list, ...r.trouble];
        next = r.next;
        draw();
      }),
    );
    draw();
    return part(
      "What failed",
      "On Portal's side, an hour of the same failure as one line. The request's ID finds it in Cloudflare's log. Kept for 90 days.",
      out,
      more,
    );
  }
  function switches(relay, agent, o) {
    const line = (name, about, on, state, path, off) => {
      const b = h("button", { class: "switch", type: "button", role: "switch", "aria-checked": String(on), "aria-label": name }),
        said = h("small", {}, state);
      b.addEventListener(
        "click",
        hold(b, async () => {
          const want = b.getAttribute("aria-checked") !== "true";
          if (
            !want &&
            !(await ask({
              title: `Turn ${name.toLowerCase()} off?`,
              body: [off, "This is written to the log."],
              yes: "Turn off",
              danger: true,
            }))
          )
            return;
          try {
            await call(path, { method: "PUT", body: { on: want } });
            b.setAttribute("aria-checked", String(want));
            said.textContent = want ? "On" : "Off";
            changed("log");
          } catch {}
        }),
      );
      return h("div", { class: "opt" }, h("div", {}, h("strong", {}, name), h("span", {}, about), said), b);
    };
    const all = h("button", { class: "btn btn--sm btn--quiet", type: "button" }, "Close them all");
    all.addEventListener(
      "click",
      hold(all, async () => {
        const sure = await ask({
          title: "Close every live connection?",
          body: [
            "Everybody drops offline for a moment and their launcher connects again by itself. It is meant for after signing everybody out. This is written to the log.",
          ],
          yes: "Close them all",
          danger: true,
          type: "close",
        });
        if (!sure) return;
        const r = await call("/admin/lines", { method: "DELETE" }).catch(() => null);
        if (r) all.replaceWith(h("span", { class: "muted" }, `Closed ${count(r.closed ?? 0)}`));
        changed("log");
      }),
    );
    const unread = (name) =>
      h("div", { class: "opt" }, h("div", {}, h("strong", {}, name), h("span", {}, "Whether it is on could not be read just now.")));
    return part(
      "Switches",
      null,
      !relay
        ? unread("The relay")
        : line(
            "The relay",
            "Carries a friend's game when their networks won't connect directly.",
            relay.on,
            relay.on
              ? `On. ${count(relay.live)} in use now, ${count(relay.today)} handed out today.`
              : `Off.${relay.cancelling ? ` ${count(relay.cancelling)} still being cancelled.` : ""}`,
            "/admin/relay",
            "Friends who are playing through it are cut off, and nobody new gets it.",
          ),
      !agent
        ? unread("Counting inside the game")
        : agent.env === false || agent.env === "off"
          ? h(
              "div",
              { class: "opt" },
              h(
                "div",
                {},
                h("strong", {}, "Counting inside the game"),
                h("span", {}, "Kept off in the service's settings (STATS_AGENT), so no switch here can turn it on."),
              ),
            )
          : line(
              "Counting inside the game",
              "Blocks mined, mobs defeated and the like, also on servers. Only for people who keep statistics.",
              agent.switch ?? agent.on,
              agent.on ? "On" : "Off",
              "/admin/stats-agent",
              "Launchers start games without the helper that counts, from the next game on.",
            ),
      h(
        "div",
        { class: "opt" },
        h(
          "div",
          {},
          h("strong", {}, "Live connections"),
          h("span", {}, "One for each launcher or page that is open."),
          h("small", {}, o ? `${count(o.lines ?? 0)} open` : "How many are open is not known just now."),
        ),
        all,
      ),
    );
  }
  /* The same for one version at a time, for when the helper does badly in one: how often a game on a server came back
     with its numbers, and a switch. A service from before that has only the switch for all of them. */
  function inGame(state, s) {
    if (!Array.isArray(state?.off)) return "";
    // the service names a game "forge 1.12.2", and its figures "1.12.2 forge"
    const flip = (key) => key.split(" ").reverse().join(" "),
      off = new Set(state.off),
      rows = s?.hardware?.server?.rows ?? [],
      list = [
        ...rows,
        ...state.off
          .map(flip)
          .filter((key) => !rows.some((r) => r.key === key))
          .map((key) => ({ key })),
      ],
      stopped = state.env === false || !(state.switch ?? state.on);
    const toggle = (r) => {
      const name = gameName(r.key),
        b = h("button", {
          ...{ class: "switch", type: "button", role: "switch", "aria-label": `Counting in ${name}` },
          ...{ "aria-checked": String(!off.has(flip(r.key))), disabled: stopped || null },
        });
      b.addEventListener(
        "click",
        hold(b, async () => {
          const want = off.has(flip(r.key));
          if (
            !want &&
            !(await ask({
              title: `Stop counting in ${name}?`,
              body: "Launchers start this version without the helper that counts, from the next game on. This is written to the log.",
              yes: "Turn off",
              danger: true,
            }))
          )
            return;
          const next = new Set(off);
          if (want) next.delete(flip(r.key));
          else next.add(flip(r.key));
          try {
            const said = await call("/admin/stats-agent", { method: "PUT", body: { off: [...next] } });
            // what the service holds now, which another admin may have changed too
            off.clear();
            for (const one of said?.off ?? next) off.add(one);
            b.setAttribute("aria-checked", String(!off.has(flip(r.key))));
            changed("log");
          } catch {}
        }),
      );
      return b;
    };
    return part(
      "Counting on servers, by version",
      stopped
        ? "Counting inside the game is off, so these switches do nothing until it is on again."
        : `Of the games on a server${rows.length ? ` ${since(s)}` : ""}, how many kept their count of blocks, mobs and the like. Turn a version off when it does badly.`,
      sheet({
        ...{ label: "Counting on servers, by version", nothing: "Nobody has played on a server with it yet.", rows: list, limit: 12 },
        cols: [
          { head: "Version", value: (r) => gameName(r.key) },
          {
            head: "Counted",
            value: (r) => r.rate ?? null,
            show: (r) =>
              r.rate == null ? "Too few to say" : losesCount(r) ? h("b", { class: "is-bad" }, `Only ${r.rate}%`) : `${r.rate}%`,
          },
          { head: "Games", value: (r) => r.starts ?? null, show: (r) => (r.starts == null ? "" : count(r.starts)) },
          { head: "People", value: (r) => r.people ?? null, show: (r) => (r.people == null ? "" : count(r.people)) },
          { head: "Switch", value: (r) => (off.has(flip(r.key)) ? 0 : 1), show: toggle },
        ],
      }),
    );
  }
  const kept = (s) =>
    s &&
    part(
      "Storage",
      null,
      facts([
        ["Players' own storage", bytes(s.vaults ?? 0)],
        ["Live service", bytes(s.hub ?? 0)],
        ["Database", s.d1 ? bytes(s.d1) : "Measured once an hour"],
      ]),
    );

  // ---- the passkeys that open this page ----
  async function passkeys(t) {
    const state = await call("/admin/door");
    if (t !== turn) return;
    const card = h("div", {});
    main.replaceChildren(card);
    draw(state);
    function draw(state) {
      if (!state.on)
        return card.replaceChildren(
          part("Passkeys", null, empty("Passkeys are switched off for this page (ADMIN_KEYS). Signing in is all it asks for.")),
        );
      const said = h("p", { class: "note-line is-bad", role: "alert" }),
        name = h("input", {
          class: "field",
          name: "name",
          maxlength: 40,
          placeholder: "Name, such as Phone",
          "aria-label": "Name for the new passkey",
          autocomplete: "off",
        }),
        b = h("button", { class: "btn" }, "Add a passkey"),
        form = h("form", { class: "find", autocomplete: "off" }, name, b);
      form.addEventListener("submit", (e) => e.preventDefault());
      form.addEventListener(
        "submit",
        hold(b, async () => {
          said.textContent = "";
          const add = () => addPasskey({ person: person(), name: name.value });
          try {
            const now = await add().catch(async (e) => {
              if (e.code !== "key_again") throw e;
              await showPasskey();
              return add();
            });
            changed("log");
            draw(now);
          } catch (e) {
            said.textContent = e.message;
          }
        }),
      );
      const drop = async (key) => {
        const sure = await ask({
          title: `Remove ${key.name}?`,
          body: "It no longer opens the admin page, and every other browser has to show a passkey again. This is written to the log.",
          yes: "Remove",
          danger: true,
        });
        if (!sure) return;
        try {
          const now = await call("/admin/door/keys", { method: "DELETE", body: { id: key.id } });
          changed("log");
          draw(now);
        } catch {}
      };
      card.replaceChildren(
        part(
          "Passkeys",
          "What opens this page, on top of signing in.",
          h(
            "ul",
            { class: "keys" },
            state.keys.map((key) =>
              h(
                "li",
                {},
                h("strong", { class: "as-written" }, key.name),
                h("span", { class: "muted" }, `Added ${ago(key.created)}${key.used ? `, last used ${ago(key.used)}` : ""}`),
                state.keys.length > 1
                  ? h(
                      "button",
                      { class: "btn btn--sm btn--quiet", type: "button", "aria-label": `Remove ${key.name}`, onclick: () => drop(key) },
                      "Remove",
                    )
                  : null,
              ),
            ),
          ),
          state.keys.length === 1
            ? h("p", { class: "bit__about" }, "Add a second one on another device, so a lost phone or PC does not lock you out.")
            : null,
          canPasskey() && state.keys.length < state.most ? form : null,
          said,
        ),
      );
    }
  }

  return {
    async open([view, target]) {
      const t = ++turn;
      title("Service");
      view = ["team", "passkeys", "log"].includes(view) ? view : "";
      nav.replaceChildren(
        parts(
          "Service",
          [
            ["#service", "Health"],
            ["#service/team", "Team"],
            ["#service/passkeys", "Passkeys"],
            ["#service/log", "Log"],
          ],
          view ? `#service/${view}` : "#service",
        ),
      );
      if (!view) return health(t);
      if (view === "passkeys") return passkeys(t);
      const out = h("div", {});
      if (view === "team") {
        await crew(out);
        return void (t === turn && main.replaceChildren(out));
      }
      main.replaceChildren(out);
      await log(out, target);
    },
    waiting,
  };
}
