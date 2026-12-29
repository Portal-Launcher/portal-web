// The settings of an account: privacy, Modrinth, where you are signed in, your data, and deleting it all.
import { api, hint, shaped } from "./_api.js";
import { $, $$, ago, ask, facts, failed, h, hold, icon } from "./_dom.js";
import { at, mixed, plural, t } from "./_say.js";
import x from "../icons/x.svg";
import laptop from "../icons/laptop.svg";
import globe from "../icons/globe.svg";
import unlink from "../icons/unlink.svg";
import copy from "../icons/copy.svg";
import { face } from "./_face.js";
import { act, note, told } from "./_account-kit.js";
import { copyId } from "./_account-share.js";

/** `lists`: makes the friends lists the service sends fit to show. */
export function settings(who, lists) {
  // ---- who you are here: your Portal ID stands beside your name, and nowhere on your profile ----
  // a service from before numbers has none to say
  if (Number.isInteger(who.number)) {
    const box = $("[data-myid]");
    box.hidden = false;
    box.replaceChildren(
      h("strong", { class: "as-written" }, who.name),
      h("span", {}, t("acc.pro.number", who.number)),
      act(t("acc.pro.copyId"), copy, () => copyId(who, told)),
    );
  }

  // ---- privacy ----
  // Help make Portal better has a switch of its own wherever the service knows it: true, false, or null while nobody
  // has answered, which is off.
  const asksHelp = who.prefs.help !== undefined;
  $("[data-help]").hidden = !asksHelp;
  /** Every switch as the service last said it, except one that is being changed. */
  const showPrefs = () => {
    // names are a part of a yes to helping, so there is nothing to switch without one
    $("[data-names]").hidden = who.prefs.names === undefined || who.prefs.help !== true;
    for (const s of $$("[data-pref]"))
      if (!s.dataset.busy) s.setAttribute("aria-checked", who.prefs[s.dataset.pref] === (s.dataset.on ?? true));
  };
  showPrefs();
  /** Who may write to you, as the line says it: "friends", "nobody", "muted", or "" while there are no messages. */
  let chat = "";
  function messages(now) {
    if (chat === now) return;
    chat = now;
    $("[data-chat-pref]").hidden = !now;
    if (now === "friends" || now === "nobody") who.prefs.chat = now;
    showPrefs();
  }
  for (const s of $$("[data-pref]")) {
    const key = s.dataset.pref,
      on = s.dataset.on ?? true,
      off = s.dataset.off ?? false;
    const set = (v) => s.setAttribute("aria-checked", v === on);
    s.addEventListener("click", async () => {
      const next = s.getAttribute("aria-checked") === "true" ? off : on;
      if (
        key === "stats" &&
        next === false &&
        !(await ask({
          title: t("acc.set.statsAsk"),
          body: t("acc.set.statsAskBody"),
          yes: t("acc.set.turnOff"),
        }))
      )
        return;
      if (
        key === "help" &&
        next === false &&
        !(await ask({
          title: t("acc.set.helpAsk"),
          body: t("acc.set.helpAskBody"),
          yes: t("acc.set.helpYes"),
        }))
      )
        return;
      if (s.dataset.busy) return;
      set(next);
      s.dataset.busy = "1";
      s.setAttribute("aria-disabled", "true");
      try {
        // `stats` alone means both, as pages and launchers from before the second switch send it. `null` leaves the
        // other as it stands at the service: what this page remembers of it may have been changed elsewhere since.
        const along = key === "stats" && asksHelp ? { help: null } : {};
        const said = await api("/me", { method: "PATCH", body: { [key]: next, ...along } });
        Object.assign(who.prefs, said?.prefs ?? { [key]: next });
        delete s.dataset.busy;
        showPrefs();
        note($("[data-pref-note]"), t("acc.c.saved"), "good");
      } catch (e) {
        set(who.prefs[key]);
        note($("[data-pref-note]"), e.message, "bad");
      }
      delete s.dataset.busy;
      s.removeAttribute("aria-disabled");
    });
  }

  // ---- Modrinth ----
  function links() {
    const m = who.links.find((l) => l.provider === "modrinth"),
      box = $("[data-links]");
    if (!m) return box.replaceChildren(h("p", { class: "empty" }, t("acc.set.modrinthNone")));
    box.replaceChildren(
      h(
        "div",
        { class: "rows" },
        h(
          "div",
          { class: "row" },
          h("div", { class: "row__main" }, h("strong", {}, t("acc.set.connected", ago(m.created)))),
          act(t("acc.links.disconnect"), unlink, async () => {
            if (
              !(await ask({
                title: t("acc.links.disconnectAsk", "Modrinth"),
                body: t("acc.set.modrinthOff"),
                yes: t("acc.links.disconnect"),
              }))
            )
              return;
            try {
              await api("/links/modrinth", { method: "DELETE" });
              who.links = who.links.filter((l) => l !== m);
              links();
            } catch (e) {
              box.append(h("p", { class: "note-line is-bad" }, e.message));
            }
          }),
        ),
      ),
    );
  }
  links();
  // it stands with the other accounts when it is on your profile's list, and is disconnected there
  document.addEventListener("modrinth-off", () => ((who.links = who.links.filter((l) => l.provider !== "modrinth")), links()));

  // ---- devices ----
  async function sessions() {
    let got;
    try {
      got = shaped(await api("/me/sessions"), "sessions:list");
    } catch (e) {
      $("[data-sessions]").replaceChildren(failed(e, () => sessions().catch(() => {})));
      throw e;
    }
    const list = got.sessions,
      others = list.filter((s) => !s.current);
    const all = $("[data-everywhere]");
    all.hidden = !others.length;
    all.onclick = async () => {
      if (
        !(await ask({
          title: t("acc.set.outElseAsk"),
          body: others.length === 1 ? t("acc.set.outOne") : plural("acc.set.outAll", others.length),
          yes: t("acc.set.outElseYes"),
          danger: true,
        }))
      )
        return;
      const failed = (
        await Promise.allSettled(others.map((s) => api(`/me/sessions/${encodeURIComponent(s.id)}`, { method: "DELETE" })))
      ).filter((r) => r.status === "rejected").length;
      note($("[data-sessions-note]"), failed ? plural("acc.set.outFailed", failed) : t("acc.set.outDone"), failed ? "bad" : "");
      sessions().catch(() => {});
    };
    $("[data-sessions]").replaceChildren(
      ...list
        .sort((a, b) => b.current - a.current || b.used - a.used)
        .map((s) =>
          h(
            "div",
            { class: "row" },
            h("div", { class: "face face--s", "aria-hidden": "true" }, icon(s.kind === "web" ? globe : laptop)),
            h(
              "div",
              { class: "row__main" },
              h(
                "strong",
                {},
                s.current ? t("acc.set.thisBrowser") : s.device || (s.kind === "web" ? t("acc.set.aBrowser") : t("acc.set.aPc")),
              ),
              h("span", {}, s.kind === "web" ? t("acc.set.usedWeb", ago(s.used)) : t("acc.set.usedPc", ago(s.used))),
            ),
            h(
              "div",
              { class: "row__go" },
              s.current
                ? h("span", { class: "tag" }, t("acc.set.here"))
                : act(
                    t("acc.nav.out"),
                    x,
                    async () => {
                      try {
                        await api(`/me/sessions/${encodeURIComponent(s.id)}`, { method: "DELETE" });
                        note($("[data-sessions-note]"), "");
                      } catch (e) {
                        note($("[data-sessions-note]"), e.message, "bad");
                      }
                      sessions().catch(() => {});
                    },
                    undefined,
                    s.device ? t("acc.set.outIt", s.device) : s.kind === "web" ? t("acc.set.outBrowser") : t("acc.set.outPc"),
                  ),
            ),
          ),
        ),
    );
  }

  // ---- what Portal has ----
  // Asked for when somebody opens it, and again each time, so it is never an old answer.
  const some = (n, say) => (n ? say(n) : "");
  const SYNCED = {
    settings: t("acc.held.settings"),
    look: t("acc.held.look"),
    favorites: t("acc.held.favorites"),
    people: t("acc.held.people"),
    packs: t("acc.held.packs"),
    hosting: t("acc.held.hosting"),
  };
  async function whatIsHeld() {
    const box = $("[data-held-list]");
    box.replaceChildren(h("p", { class: "empty" }, t("acc.held.looking")));
    let social, devices, sync, year;
    try {
      [social, devices, sync, year] = await Promise.all([
        api("/friends").then(lists),
        api("/me/sessions").then((all) => shaped(all, "sessions:list").sessions),
        api("/sync").then((all) => shaped(all, "documents:list", "files")),
        api("/stats").then((all) => shaped(all, "years:list", "used")),
      ]);
    } catch (e) {
      box.replaceChildren(failed(e, whatIsHeld));
      return;
    }
    const names = sync.documents.map((doc) => SYNCED[doc.key] ?? doc.key);
    const kinds = [
      [t("acc.held.name"), who.name],
      [t("acc.held.choices"), t("acc.held.choicesAre")],
      [
        t("acc.held.peopleRow"),
        facts(
          some(social.friends.length, (n) => plural("acc.pro.nFriends", n)),
          some(social.incoming.length + social.outgoing.length, (n) => plural("acc.held.requests", n)),
          some(social.imported.length, (n) => plural("acc.held.imported", n)),
          some(social.blocked.length, (n) => plural("acc.held.blocked", n)),
          some(social.turnedDown?.length, (n) => plural("acc.held.turnedDown", n)),
        ),
      ],
      // with messages switched off there may still be some that wait
      ...(chat || social.messagesWaiting
        ? [[t("acc.held.messages"), some(social.messagesWaiting, (n) => plural("acc.held.nMessages", n))]]
        : []),
      [t("acc.held.signIns"), some(devices.length, (n) => plural("acc.held.devices", n))],
      ["Modrinth", facts(who.links.map((l) => t("acc.held.modrinth", l.name)))],
      [
        t("acc.held.lists"),
        names.length ? t("acc.held.listsAre", facts(names), ago(Math.max(...sync.documents.map((doc) => doc.updated)))) : "",
      ],
      [t("acc.held.files"), some(sync.files.files, (n) => plural("acc.held.nFiles", n))],
      [
        t("acc.set.stats"),
        facts(
          some(year.used.plays, (n) => plural("acc.c.sessions", n)),
          some(year.used.worlds, (n) => plural("acc.held.worlds", n)),
          some(year.used.instances, (n) => plural("acc.held.instances", n)),
          !asksHelp && year.used.pc ? t("acc.held.pcPlay") : "",
          year.years.length ? t("acc.held.from", Math.min(...year.years)) : "",
        ) || (who.prefs.stats ? "" : t("acc.held.statsOff")),
      ],
      ...(asksHelp
        ? [
            [
              t("acc.set.help"),
              facts(
                year.used.pc ? (who.prefs.names === true ? t("acc.held.pcNames") : t("acc.held.pc")) : "",
                who.prefs.help && year.used.plays ? t("acc.held.ended") : "",
                some(year.used.uses, (n) => plural("acc.held.uses", n)),
                some(year.used.starts, (n) => plural("acc.held.starts", n)),
                some(year.used.crashes, (n) => plural("acc.held.crashes", n)),
              ) || (who.prefs.help ? "" : t("acc.held.helpOff")),
            ],
          ]
        : []),
    ];
    box.replaceChildren(
      h(
        "dl",
        { class: "held__list" },
        ...kinds.map(([kind, what]) => h("div", {}, h("dt", {}, kind), h("dd", {}, what || t("acc.c.nothing")))),
      ),
      h(
        "p",
        { class: "note-line" },
        ...mixed(t("acc.held.foot"), h("a", { class: "link", href: at("/privacy") }, t("acc.held.privacyPage"))),
      ),
    );
  }
  $("[data-export]").href = API + "/me/export";
  const wipe = $("[data-wipe]");
  wipe.addEventListener(
    "click",
    hold(wipe, async () => {
      const sure = await ask({
        title: t("acc.set.wipeAsk"),
        body: who.prefs.stats ? t("acc.set.wipeBodyOn") : t("acc.set.wipeBody"),
        yes: t("acc.c.delete"),
        danger: true,
      });
      if (!sure) return;
      try {
        await api("/stats", { method: "DELETE" });
        note($("[data-wipe-note]"), t("acc.set.wiped"));
        if ($("[data-held]").open) await whatIsHeld();
      } catch (e) {
        note($("[data-wipe-note]"), e.message, "bad");
      }
    }),
  );
  $("[data-held]").addEventListener("toggle", (e) => e.currentTarget.open && whatIsHeld());

  // ---- delete ----
  // Quiet on the page, and slow on purpose: the dialog says what goes, and the button wakes only once the
  // player has typed their own Minecraft name. The dialog stays open until the service says it is done.
  const del = $("[data-delete]");
  del.addEventListener(
    "click",
    hold(del, () =>
      ask({
        title: t("acc.set.deleteAsk"),
        body: [
          t("acc.set.deletes"),
          h(
            "ul",
            { class: "ask__list" },
            h("li", {}, t("acc.set.deletes1")),
            h("li", {}, t("acc.set.deletes2")),
            h("li", {}, t("acc.set.deletes3")),
            chat ? h("li", {}, t("acc.set.deletes5")) : null,
            h("li", {}, t("acc.set.deletes4")),
          ),
          h("p", {}, ...mixed(t("acc.set.deleteStays"), h("strong", {}, t("acc.set.noUndo")))),
        ],
        type: who.name,
        yes: t("acc.set.deleteMine"),
        busy: t("acc.set.deleting"),
        danger: true,
        back: del,
        act: () => api("/me", { method: "DELETE", body: { name: who.name } }),
      }).then((gone) => {
        if (!gone) return;
        hint(false);
        location.replace(at("/"));
      }),
    ),
  );
  return { open: sessions, messages };
}
