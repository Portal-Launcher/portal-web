// Where a site sends you back to after you signed in there to connect that account. It says whose profile the account goes
// on, and waits for a yes: the link to here could have been made by somebody else, for their own profile.
import { api, hinted, shaped } from "./_api.js";
import { $, $$, h, hold } from "./_dom.js";
import { listed, plural, t } from "./_say.js";
import { face } from "./_face.js";
import { siteName } from "./_life.js";
import { siteMark } from "./_site-marks.js";

// The ticket works once and for a few minutes. It is taken out of the address bar before anything else.
const said = location.hash.slice(1),
  ticket = new URLSearchParams(said).get("ticket");
if (location.hash) history.replaceState(null, "", location.pathname);
addEventListener("hashchange", () => location.reload());


const show = (name) => {
  for (const s of $$("[data-state]")) s.hidden = s.dataset.state !== name;
  const head = $(`[data-state="${name}"] h1`);
  head?.setAttribute("tabindex", "-1");
  head?.focus({ preventScroll: true });
};
const end = (title, body, profile = false) => {
  $("[data-end-title]").textContent = title;
  $("[data-end-body]").textContent = body;
  // only a browser that is signed in has a profile to show here
  $("[data-end-go]").hidden = !profile || !hinted();
  document.title = t("title.short", title);
  show("end");
};
const ENDS = {
  gone: [
    t("acc.con.gone"),
    t("acc.con.goneBody",
    ),
  ],
  no: [t("acc.con.nothing"), t("acc.con.cancelled")],
  nothing: [
    t("acc.con.none"),
    t("acc.con.noneBody"),
  ],
  down: [
    t("acc.con.down"),
    t("acc.con.downBody"),
  ],
};

async function pick() {
  let got;
  try {
    got = shaped(await api("/connect/callback/look", { method: "POST", body: { ticket } }), "found:list");
  } catch (e) {
    if (e.status === 410) return end(...ENDS.gone);
    return end(t("acc.c.away"), e.message);
  }
  $("[data-owner]").append(
    face(got.player, "s", { eager: true }),
    h("span", {}, h("strong", { class: "as-written" }, got.player.name), h("small", {}, t("acc.con.profile"))),
  );
  const boxes = got.found.map((one) => {
    // hidden on their profile there: it is found, and only goes on the page here if they want it
    const box = h("input", { type: "checkbox", value: one.site });
    box.checked = !one.quiet;
    return [
      box,
      h(
        "li",
        {},
        h(
          "label",
          {},
          box,
          h("i", { class: "found__site" }, siteMark(one.site)),
          h(
            "span",
            {},
            h("strong", {}, siteName(one.site)),
            h("span", { dir: "auto" }, one.name),
            one.quiet ? h("small", {}, t("acc.con.quiet", siteName(got.at))) : null,
          ),
        ),
      ),
    ];
  });
  $("[data-found]").append(...boxes.map(([, li]) => li));
  const yes = $("[data-yes]"),
    no = $("[data-not]"),
    wrong = $("[data-wrong]"),
    chosen = () => boxes.filter(([box]) => box.checked).map(([box]) => box.value),
    count = () => (yes.disabled = !chosen().length),
    finish = (sites) => api("/connect/callback/finish", { method: "POST", body: { ticket, sites } });
  $("[data-found]").addEventListener("change", count);
  count();
  const form = $("[data-form]");
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener(
    "submit",
    hold(yes, async () => {
      wrong.textContent = "";
      try {
        const { connected } = await finish(chosen());
        end(
          connected.length === 1
            ? t("acc.con.done")
            : t("acc.con.doneMany"),
          plural("acc.con.doneBody",
            connected.length,
            listed(connected.map(siteName)),
          ),
          true,
        );
      } catch (e) {
        if (e.status === 410) return end(...ENDS.gone);
        wrong.textContent = e.message;
      }
    }),
  );
  no.addEventListener(
    "click",
    hold(no, async () => {
      // the ticket ends either way: by itself in a few minutes, if this does not arrive
      await finish([]).catch(() => {});
      end(
        t("acc.con.nothing"),
        t("acc.con.notMe"),
      );
    }),
  );
  show("pick");
}
if (ticket) pick();
else if (Object.hasOwn(ENDS, said)) end(...ENDS[said]);
else
  end(
    t("acc.con.empty"),
    t("acc.con.emptyBody"),
    true,
  );
