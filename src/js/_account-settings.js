// The settings of an account: privacy, Modrinth, where you are signed in, your data, and deleting it all.
import { api, hint, shaped } from "./_api.js";
import { $, $$, ago, ask, failed, h, hold, icon } from "./_dom.js";
import x from "../icons/x.svg";
import laptop from "../icons/laptop.svg";
import globe from "../icons/globe.svg";
import unlink from "../icons/unlink.svg";
import { face } from "./_face.js";
import { act, note } from "./_account-kit.js";

/** `lists`: makes the friends lists the service sends fit to show. */
export function settings(who, lists) {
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
          title: "Turn statistics off?",
          body: "Portal stops recording when and what you play. What was gathered so far is kept until you delete it on the statistics page.",
          yes: "Turn off",
        }))
      )
        return;
      if (
        key === "help" &&
        next === false &&
        !(await ask({
          title: "Stop helping?",
          body: "Portal deletes right away what it holds about your PC, the features you used and how your games started and ended. Your play statistics stay, but no longer know which sessions crashed.",
          yes: "Stop and delete",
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
        note($("[data-pref-note]"), "Saved.", "good");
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
    if (!m)
      return box.replaceChildren(h("p", { class: "empty" }, "Not connected. Portal works without it. You connect it in the launcher."));
    box.replaceChildren(
      h(
        "div",
        { class: "rows" },
        h(
          "div",
          { class: "row" },
          face({ name: m.name }, "s"),
          h("div", { class: "row__main" }, h("strong", { class: "as-written" }, m.name), h("span", {}, `Connected ${ago(m.created)}`)),
          act("Disconnect", unlink, async () => {
            if (
              !(await ask({
                title: "Disconnect Modrinth?",
                body: "Portal forgets your Modrinth ID and name. Your friends here stay. Nothing changes on Modrinth itself.",
                yes: "Disconnect",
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
          title: "Sign out everywhere else?",
          body: `This ends ${others.length === 1 ? "the one other sign-in" : `all ${others.length} other sign-ins`}: launchers and browsers. This browser stays signed in.`,
          yes: "Sign out the others",
          danger: true,
        }))
      )
        return;
      const failed = (
        await Promise.allSettled(others.map((s) => api(`/me/sessions/${encodeURIComponent(s.id)}`, { method: "DELETE" })))
      ).filter((r) => r.status === "rejected").length;
      note(
        $("[data-sessions-note]"),
        failed ? `${failed} could not be signed out. Try again.` : "Signed out everywhere else.",
        failed ? "bad" : "",
      );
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
              h("strong", {}, s.current ? "This browser" : s.device || (s.kind === "web" ? "A browser" : "A PC")),
              h("span", {}, `${s.kind === "web" ? "Website" : "Launcher"} · used ${ago(s.used)}`),
            ),
            h(
              "div",
              { class: "row__go" },
              s.current
                ? h("span", { class: "tag" }, "Here")
                : act(
                    "Sign out",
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
                    s.device || (s.kind === "web" ? "a browser" : "a PC"),
                  ),
            ),
          ),
        ),
    );
  }

  // ---- what Portal has ----
  // Asked for when somebody opens it, and again each time, so it is never an old answer.
  const several = (n, one, more = one + "s") => (n ? `${n.toLocaleString()} ${n === 1 ? one : more}` : "");
  const SYNCED = { settings: "settings", look: "look", favorites: "favorites", people: "people", packs: "packs", hosting: "hosting" };
  async function whatIsHeld() {
    const box = $("[data-held-list]");
    box.replaceChildren(h("p", { class: "empty" }, "Looking it up…"));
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
    const some = (...parts) => parts.filter(Boolean).join(", ");
    const names = sync.documents.map((doc) => SYNCED[doc.key] ?? doc.key);
    const kinds = [
      ["Your Minecraft name and ID", who.name],
      ["Your privacy choices", "The switches on this page"],
      [
        "People",
        some(
          several(social.friends.length, "friend"),
          several(social.incoming.length + social.outgoing.length, "waiting request"),
          several(social.imported.length, "Modrinth friend not on Portal", "Modrinth friends not on Portal"),
          several(social.blocked.length, "blocked player"),
          several(social.turnedDown?.length ?? 0, "player you turned down before", "players you turned down before"),
        ),
      ],
      ["Sign-ins", several(devices.length, "PC or browser", "PCs and browsers")],
      ["Modrinth", some(...who.links.map((l) => `Your ID and name there, ${l.name}`))],
      [
        "Lists you sync",
        names.length ? `${names.join(", ")}; last saved ${ago(Math.max(...sync.documents.map((doc) => doc.updated)))}` : "",
      ],
      ["Synced config files", several(sync.files.files ?? 0, "file")],
      [
        "Play statistics",
        some(
          several(year.used.plays ?? 0, "session"),
          several(year.used.worlds ?? 0, "world"),
          several(year.used.instances ?? 0, "instance"),
          !asksHelp && year.used.pc ? "what kind of PC you play on" : "",
          year.years.length ? `from ${Math.min(...year.years)}` : "",
        ) || (who.prefs.stats ? "" : "Nothing, and they are turned off"),
      ],
      ...(asksHelp
        ? [
            [
              "Help make Portal better",
              some(
                year.used.pc
                  ? who.prefs.names === true
                    ? "what kind of PC you have, with its processor and graphics card, the country you connect from and how far you got"
                    : "what kind of PC you have, the country you connect from and how far you got"
                  : "",
                who.prefs.help && year.used.plays ? "how your sessions ended" : "",
                several(year.used.uses ?? 0, "day of which features you used", "days of which features you used"),
                several(year.used.starts ?? 0, "start of the game", "starts of the game"),
                several(year.used.crashes ?? 0, "crash that was counted", "crashes that were counted"),
              ) || (who.prefs.help ? "" : "Nothing, and it is not turned on"),
            ],
          ]
        : []),
    ];
    box.replaceChildren(
      h("dl", { class: "held__list" }, ...kinds.map(([kind, what]) => h("div", {}, h("dt", {}, kind), h("dd", {}, what || "Nothing")))),
      h(
        "p",
        { class: "note-line" },
        "Friends, sign-ins, Modrinth and statistics can be changed on this page, and what you sync in the launcher's settings. When an admin looks at one account, that look is written down. Deleting the account removes all of this; ",
        h("a", { class: "link", href: "/privacy" }, "the privacy page"),
        " names the few traces that stay with others.",
      ),
    );
  }
  $("[data-export]").href = API + "/me/export";
  const wipe = $("[data-wipe]");
  wipe.addEventListener(
    "click",
    hold(wipe, async () => {
      const sure = await ask({
        title: "Delete your statistics?",
        body: `Everything gathered about your play is removed, for every year. It can't be undone.${who.prefs.stats ? " Statistics stay on and start again from nothing. To stop them, turn off Play statistics above." : ""}`,
        yes: "Delete",
        danger: true,
      });
      if (!sure) return;
      try {
        await api("/stats", { method: "DELETE" });
        note($("[data-wipe-note]"), "Your statistics are deleted.");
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
        title: "Delete your Portal account?",
        body: [
          "This removes, on every PC:",
          h(
            "ul",
            { class: "ask__list" },
            h("li", {}, "Your friends, friend requests and blocks"),
            h("li", {}, "Your play statistics, for every year"),
            h("li", {}, "Everything you sync between PCs"),
            h("li", {}, "Where you're signed in, and the account itself"),
          ),
          h("p", {}, h("strong", {}, "It can't be undone."), " Your Minecraft account, your worlds and your instances stay as they are."),
        ],
        type: who.name,
        yes: "Delete my account",
        busy: "Deleting",
        danger: true,
        back: del,
        act: () => api("/me", { method: "DELETE", body: { name: who.name } }),
      }).then((gone) => {
        if (!gone) return;
        hint(false);
        location.replace("/");
      }),
    ),
  );
  return { open: sessions };
}
