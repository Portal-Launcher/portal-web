// Service: how much of Cloudflare's daily allowance is used, what failed on Portal's side, the switches, this page's
// passkeys, who is on the team, and the log.
import { shaped } from "./_api.js";
import { ask, clock, count, h, hold } from "./_dom.js";
import { team } from "./_admin-team.js";
import { addPasskey, canPasskey, showPasskey } from "./_passkey.js";
import {
  DAY,
  TOO_FEW,
  ago,
  bytes,
  empty,
  facts,
  flow,
  fold,
  ofAll,
  part,
  parts,
  percent,
  say,
  sheet,
  times,
  written,
} from "./_admin-kit.js";
import { gameName, losesCount, since } from "./_admin-hardware.js";
import { plural, t } from "./_say.js";

const SLOW = 60,
  HOLD = 85;
const USED = {
  workerRequests: t("adm.used.requests"),
  doRequests: t("adm.used.between"),
  doRowsRead: t("adm.used.liveRead"),
  doRowsWritten: t("adm.used.liveWritten"),
  doDuration: t("adm.used.liveTime"),
  d1RowsRead: t("adm.used.read"),
  d1RowsWritten: t("adm.used.written"),
};
// the steps of the nightly run: as the start of a sentence, and in the list of what failed
const STEP = {
  expired: [t("adm.step.expired"), t("adm.step.expired.failed")],
  tidy: [t("adm.step.tidy"), t("adm.step.tidy.failed")],
  roll: [t("adm.step.roll"), t("adm.step.roll.failed")],
  stuck: [t("adm.step.stuck"), t("adm.step.stuck.failed")],
  members: [t("adm.step.members"), t("adm.step.members.failed")],
  index: [t("adm.step.index"), t("adm.step.index.failed")],
  trouble: [t("adm.step.trouble"), t("adm.step.trouble.failed")],
};
export const failure = (one) => STEP[one.what]?.[0] ?? one.what;
const nightly = (one) => STEP[one.what]?.[1] ?? t("adm.step.else", one.what);
const RELAY = t("adm.switch.relay"),
  COUNTING = t("adm.switch.counting"),
  ON = t("adm.on"),
  OFF = t("adm.off"),
  TURN_OFF = t("adm.turnOff"),
  PASSKEYS = t("adm.service.passkeys");
// what a request was about, for somebody who does not know its address
const ABOUT = [
  [/ \/me\/later/, t("adm.about.later")],
  [/ \/stats/, t("adm.about.stats")],
  [/ \/(friends|blocks)/, t("adm.about.friends")],
  [/ \/auth|\/me\/sessions/, t("adm.about.signIn")],
  [/ \/(sync|files)/, t("adm.about.files")],
  [/ \/links\/modrinth/, "Modrinth"],
  [/ \/admin/, t("adm.about.admin")],
  [/ \/live/, t("adm.about.live")],
  [/ \/relay/, t("adm.about.relay")],
  [/ \/status/, t("adm.about.status")],
  [/ \/go\b/, t("adm.about.go")],
  [/ \/community/, t("adm.about.community")],
  [/ \/me\b/, t("adm.about.me")],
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
  if (pace.level === "slow") out.push(t("adm.limit.slow", percent(top?.percent ?? SLOW)));
  if (pace.level === "hold") out.push(t("adm.limit.hold", percent(top?.percent ?? HOLD), clock(pace.until ?? Date.now())));
  if (pace.trouble) out.push(t("adm.limit.trouble"));
  return out;
}

export function service({ call, box, title, changed, person, log, waiting, figures, meet }) {
  const nav = h("div", { class: "bar-l" }),
    main = h("div", {});
  box.append(nav, main);
  let turn = 0;
  const crew = team({ call, meet, changed });

  async function health(mine) {
    // each part on its own: the switches are needed most when something else can't be read
    const quiet = (p) => p.catch(() => null),
      [o, trouble, relay, agent, chat, s] = await Promise.all([
        quiet(call("/admin/overview")),
        quiet(call("/admin/trouble").then((r) => shaped(r, "trouble:list"))),
        quiet(call("/admin/relay")),
        quiet(call("/admin/stats-agent")),
        // a service from before messages has no switch for them
        quiet(call("/admin/chat", { quiet: [404] })),
        quiet(figures.stats(7)),
      ]);
    if (mine !== turn) return;
    const lost = (name) => part(name, null, empty(t("adm.unread")));
    const full = !!o && (fullest(o.pace)[0]?.percent ?? 0) >= SLOW;
    main.replaceChildren(
      // what is running out comes before everything else
      full ? allowance(o.pace) : "",
      trouble ? failed(trouble) : lost(t("adm.fails.title")),
      switches(relay, agent, o, chat),
      full ? "" : o ? allowance(o.pace) : lost(t("adm.limits.title")),
      inGame(agent, s),
      o ? kept(o.storage) : lost(t("adm.storage")),
    );
  }
  function allowance(pace) {
    const rows = fullest(pace),
      top = rows[0];
    if (!top) return part(t("adm.limits.title"), null, empty(pace?.trouble ? t("adm.limits.unread") : t("adm.limits.none")));
    const at = pace.measured ?? Date.now(),
      gone = (at % DAY) / DAY,
      // a guess from the day so far, once there is enough of it
      end = gone >= 0.25 ? Math.round(top.percent / gone) : null,
      state = {
        normal: t("adm.limits.normal", percent(SLOW), percent(HOLD)),
        slow: t("adm.limits.slow"),
        hold: t("adm.limits.hold"),
      };
    const word = (p) => (p > HOLD ? "is-bad" : p >= SLOW ? "is-bad is-warm" : "");
    return part(
      t("adm.limits.title"),
      flow(t("adm.limits.about", ago(at)), pace.trouble && t("adm.limits.stale")),
      h(
        "p",
        { class: "bit__say" },
        flow(
          end
            ? say(t("adm.limits.heading"), top.name, percent(top.percent), percent(end))
            : say(t("adm.limits.fullest"), top.name, percent(top.percent)),
          state[pace.level] ?? state.normal,
        ),
      ),
      (top.percent < SLOW ? (list) => fold(t("adm.limits.each"), list) : (list) => list)(
        h(
          "ul",
          { class: "limits" },
          rows.map((u) =>
            h(
              "li",
              { class: u.percent >= SLOW ? "is-over" : null },
              h("span", {}, u.name),
              h(
                "span",
                { class: `limits__bar ${word(u.percent)}`, "aria-hidden": "true" },
                h("i", { style: `width:${Math.min(100, Math.max(0.4, u.percent))}%` }),
                h("s", { style: `left:${SLOW}%` }),
                h("s", { style: `left:${HOLD}%` }),
              ),
              h("strong", {}, percent(u.percent, u.percent && u.percent < 10 ? 1 : 0)),
              h("small", {}, ofAll(u.used, u.limit)),
            ),
          ),
        ),
      ),
    );
  }
  function failed(got) {
    let list = got.trouble,
      next = got.next;
    const out = h("div", {}),
      more = h("button", { class: "btn btn--sm", type: "button" }, t("adm.older"));
    const draw = () => {
      out.replaceChildren(
        list.length
          ? h(
              "ul",
              { class: "fails" },
              list.map((one) =>
                h(
                  "li",
                  {},
                  h("time", { datetime: new Date(one.hour).toISOString() }, clock(one.last ?? one.hour)),
                  h(
                    "div",
                    {},
                    h("strong", {}, one.kind === "nightly" ? nightly(one) : one.what),
                    h("p", {}, one.code),
                    h("p", { class: "mono" }, t("adm.fails.request", one.request)),
                  ),
                  h("span", {}, times(one.n)),
                ),
              ),
            )
          : empty(t("adm.fails.none")),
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
    return part(t("adm.fails.title"), t("adm.fails.about"), out, more);
  }
  function switches(relay, agent, o, chat) {
    const line = (name, about, on, state, path, title, off) => {
      const b = h("button", { class: "switch", type: "button", role: "switch", "aria-checked": String(on), "aria-label": name }),
        said = h("small", {}, state);
      b.addEventListener(
        "click",
        hold(b, async () => {
          const want = b.getAttribute("aria-checked") !== "true";
          if (!want && !(await ask({ title, body: [off, t("adm.logged")], yes: TURN_OFF, danger: true }))) return;
          try {
            await call(path, { method: "PUT", body: { on: want } });
            b.setAttribute("aria-checked", String(want));
            said.textContent = want ? ON : OFF;
            changed("log");
          } catch {}
        }),
      );
      return h("div", { class: "opt" }, h("div", {}, h("strong", {}, name), h("span", {}, about), said), b);
    };
    const all = h("button", { class: "btn btn--sm btn--quiet", type: "button" }, t("adm.lines.close"));
    all.addEventListener(
      "click",
      hold(all, async () => {
        const sure = await ask({
          title: t("adm.lines.title"),
          body: [written(t("adm.lines.body"))],
          yes: t("adm.lines.close"),
          danger: true,
          type: "close",
        });
        if (!sure) return;
        const r = await call("/admin/lines", { method: "DELETE" }).catch(() => null);
        if (r) all.replaceWith(h("span", { class: "muted" }, t("adm.lines.closed", count(r.closed ?? 0))));
        changed("log");
      }),
    );
    const unread = (name) => h("div", { class: "opt" }, h("div", {}, h("strong", {}, name), h("span", {}, t("adm.switch.unread"))));
    return part(
      t("adm.todo.switches"),
      null,
      !relay
        ? unread(RELAY)
        : line(
            RELAY,
            t("adm.switch.relay.about"),
            relay.on,
            relay.on
              ? t("adm.switch.relay.on", count(relay.live), count(relay.today))
              : relay.cancelling
                ? plural("adm.switch.relay.ending", relay.cancelling)
                : t("adm.switch.relay.off"),
            "/admin/relay",
            t("adm.switch.relay.ask"),
            t("adm.switch.relay.warn"),
          ),
      !agent
        ? unread(COUNTING)
        : agent.env === false || agent.env === "off"
          ? h("div", { class: "opt" }, h("div", {}, h("strong", {}, COUNTING), h("span", {}, t("adm.switch.counting.fixed"))))
          : line(
              COUNTING,
              t("adm.switch.counting.about"),
              agent.switch ?? agent.on,
              agent.on ? ON : OFF,
              "/admin/stats-agent",
              t("adm.switch.counting.ask"),
              t("adm.switch.counting.warn"),
            ),
      chat &&
        line(
          t("adm.switch.chat"),
          t("adm.switch.chat.about"),
          chat.on,
          chat.on ? t("adm.switch.chat.on", count(chat.waiting ?? 0)) : OFF,
          "/admin/chat",
          t("adm.switch.chat.ask"),
          t("adm.switch.chat.warn"),
        ),
      h(
        "div",
        { class: "opt" },
        h(
          "div",
          {},
          h("strong", {}, t("adm.lines.name")),
          h("span", {}, t("adm.lines.about")),
          h("small", {}, o ? plural("adm.lines.open", o.lines ?? 0) : t("adm.lines.unread")),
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
          ...{ class: "switch", type: "button", role: "switch", "aria-label": t("adm.byVersion.switch", name) },
          ...{ "aria-checked": String(!off.has(flip(r.key))), disabled: stopped || null },
        });
      b.addEventListener(
        "click",
        hold(b, async () => {
          const want = off.has(flip(r.key));
          if (
            !want &&
            !(await ask({
              title: t("adm.byVersion.ask", name),
              body: written(t("adm.byVersion.warn")),
              yes: TURN_OFF,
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
    const title = t("adm.byVersion.title"),
      rate = (r) => percent(r.rate, 0, 1);
    return part(
      title,
      stopped ? t("adm.byVersion.stopped") : rows.length ? t("adm.byVersion.since", since(s)) : t("adm.byVersion.about"),
      sheet({
        ...{ label: title, nothing: t("adm.byVersion.none"), rows: list, limit: 12 },
        cols: [
          { head: t("adm.col.version"), value: (r) => gameName(r.key) },
          {
            head: t("adm.col.counted"),
            value: (r) => r.rate ?? null,
            show: (r) => (r.rate == null ? TOO_FEW : losesCount(r) ? h("b", { class: "is-bad" }, t("adm.only", rate(r))) : rate(r)),
          },
          { head: t("adm.col.games"), value: (r) => r.starts ?? null, show: (r) => (r.starts == null ? "" : count(r.starts)) },
          { head: t("adm.col.people"), value: (r) => r.people ?? null, show: (r) => (r.people == null ? "" : count(r.people)) },
          { head: t("adm.col.switch"), value: (r) => (off.has(flip(r.key)) ? 0 : 1), show: toggle, quiet: true },
        ],
      }),
    );
  }
  const kept = (s) =>
    s &&
    part(
      t("adm.storage"),
      null,
      facts([
        [t("adm.storage.players"), bytes(s.vaults ?? 0)],
        [t("adm.storage.live"), bytes(s.hub ?? 0)],
        [t("adm.storage.database"), s.d1 ? bytes(s.d1) : t("adm.storage.hourly")],
      ]),
    );

  // ---- the passkeys that open this page ----
  async function passkeys(mine) {
    const state = await call("/admin/door");
    if (mine !== turn) return;
    const card = h("div", {});
    main.replaceChildren(card);
    draw(state);
    function draw(state) {
      if (!state.on) return card.replaceChildren(part(PASSKEYS, null, empty(t("adm.key.unused"))));
      const said = h("p", { class: "note-line is-bad", role: "alert" }),
        name = h("input", {
          class: "field",
          name: "name",
          maxlength: 40,
          placeholder: t("adm.key.hint"),
          "aria-label": t("adm.key.field"),
          autocomplete: "off",
        }),
        b = h("button", { class: "btn" }, t("adm.key.add")),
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
          title: t("adm.key.ask", key.name),
          body: written(t("adm.key.warn")),
          yes: t("adm.remove"),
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
          PASSKEYS,
          t("adm.key.about"),
          h(
            "ul",
            { class: "keys" },
            state.keys.map((key) =>
              h(
                "li",
                {},
                h("strong", { class: "as-written" }, key.name),
                h(
                  "span",
                  { class: "muted" },
                  key.used ? t("adm.key.used", ago(key.created), ago(key.used)) : t("adm.key.added", ago(key.created)),
                ),
                state.keys.length > 1
                  ? h(
                      "button",
                      {
                        ...{ class: "btn btn--sm btn--quiet", type: "button", "aria-label": t("adm.removeOne", key.name) },
                        onclick: () => drop(key),
                      },
                      t("adm.remove"),
                    )
                  : null,
              ),
            ),
          ),
          state.keys.length === 1 ? h("p", { class: "bit__about" }, t("adm.key.second")) : null,
          canPasskey() && state.keys.length < state.most ? form : null,
          said,
        ),
      );
    }
  }

  return {
    async open([view, target]) {
      const mine = ++turn;
      title(t("adm.tab.service"));
      view = ["team", "passkeys", "log"].includes(view) ? view : "";
      nav.replaceChildren(
        parts(
          t("adm.tab.service"),
          [
            ["#service", t("adm.service.health")],
            ["#service/team", t("adm.service.team")],
            ["#service/passkeys", PASSKEYS],
            ["#service/log", t("adm.service.log")],
          ],
          view ? `#service/${view}` : "#service",
        ),
      );
      if (!view) return health(mine);
      if (view === "passkeys") return passkeys(mine);
      const out = h("div", {});
      if (view === "team") {
        await crew(out);
        return void (mine === turn && main.replaceChildren(out));
      }
      main.replaceChildren(out);
      await log(out, target);
    },
    waiting,
  };
}
