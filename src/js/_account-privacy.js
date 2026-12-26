// Who sees your profile: one choice for all of it, and one for each part for who wants that. Saved as soon as it is chosen.
import { ask, h } from "./_dom.js";
import { api } from "./_api.js";
import { PARTS } from "./_life.js";
import { note } from "./_account-kit.js";
import { mixed, t } from "./_say.js";

// what is not plain from its name
const ABOUT = {
  friends: t("acc.see.friends"),
  followers: t("acc.see.followers"),
  following: t("acc.see.following"),
  guests: t("acc.see.guests"),
};
const WHO = {
  everyone: t("acc.c.everyone"),
  friends: t("acc.see.friendsOnly"),
  nobody: t("acc.see.onlyYou"),
};

/** `me`: the account. `mine()`: what the service last said of the profile, `heard(it)`: something newer. */
export function privacy(box, { me, mine, heard }) {
  const said = h("p", { class: "note-line", role: "status" });
  // a service from before a part has nothing to choose for it, and comments are never open to people you don't know.
  // Badges are for everybody: whoever wants one unseen takes it off
  const parts = () => Object.entries(PARTS).filter(([key]) => key !== "badges" && mine().who[key]),
    // nobody asked them about these yet, so what they chose for the rest still says it
    told = ([key]) => !mine().ask?.includes(key) && !mine().askLists?.includes(key),
    fits = (key, to) => (key === "guests" && to === "everyone" ? "friends" : to);
  const chooser = (part, label, value, own, run, all = Object.entries(WHO)) => {
    const pick = h(
      "select",
      { class: "field", "aria-label": label, "data-part": part },
      own ? h("option", { value: "", disabled: true }, t("acc.see.custom")) : null,
      all.map(([key, name]) => h("option", { value: key }, name)),
    );
    pick.value = value;
    pick.addEventListener("change", () => run(pick.value));
    return pick;
  };
  let open = false;
  async function change(who, about) {
    // The three lists open together: whoever chooses for one has the others said as they stand, which is shut.
    if (["friends", "followers", "following"].some((key) => key in who))
      for (const key of mine().askLists ?? []) who = { [key]: "nobody", ...who };
    // the one choice that opens it to people you don't know is asked for once more
    const sure =
      !Object.values(who).includes("everyone") ||
      (await ask({
        title: t("acc.see.ask"),
        body: t("acc.see.askBody", about ?? t("acc.see.whole")),
        yes: t("acc.see.askYes"),
      }));
    if (!sure) return draw();
    const from = document.activeElement?.dataset?.part;
    for (const f of box.querySelectorAll("select")) f.disabled = true;
    note(said, t("acc.c.saving"));
    let word = [t("acc.c.saved"), "good"];
    try {
      heard(await api("/people/me", { method: "PATCH", body: { who } }));
    } catch (e) {
      word = [e.message, "bad"];
    }
    draw();
    if (from && document.activeElement === document.body) box.querySelector(`[data-part="${from}"]`)?.focus();
    note(said, ...word);
  }
  function draw() {
    const who = mine().who,
      kinds = new Set(
        parts()
          .filter(told)
          .map(([k]) => who[k]),
      ),
      whole = parts()
        .filter(told)
        .every(([k]) => who[k] === fits(k, "everyone")),
      all = whole ? "everyone" : kinds.size === 1 ? [...kinds][0] : "",
      staff = mine().profile.badges?.some((b) => b.id === "staff");
    const each = h(
      "details",
      { class: "held", open: open || !all },
      h("summary", {}, t("acc.see.each")),
      parts().map(([key, label]) =>
        h(
          "div",
          { class: "opt" },
          h("div", {}, h("strong", {}, label), ABOUT[key] ? h("span", {}, ABOUT[key]) : null),
          chooser(
            key,
            label,
            who[key],
            false,
            (to) => change({ [key]: to }, label),
            Object.entries(WHO).filter(([to]) => fits(key, to) === to),
          ),
        ),
      ),
    );
    each.addEventListener("toggle", () => (open = each.open));
    box.replaceChildren(
      h(
        "div",
        { class: "opt" },
        h(
          "div",
          {},
          h("strong", {}, t("acc.c.yourProfile")),
          h(
            "span",
            {},
            {
              everyone: t("acc.see.isEveryone"),
              friends: t("acc.see.isFriends"),
              nobody: t("acc.see.isNobody"),
              "": t("acc.see.isCustom"),
            }[all],
            staff ? ` ${t("acc.see.staff")}` : "",
          ),
          h("span", {}, t("acc.see.public")),
        ),
        chooser("all", t("acc.c.yourProfile"), all, !all, (to) => change(Object.fromEntries(parts().map(([k]) => [k, fits(k, to)])))),
      ),
      each,
      h(
        "p",
        { class: "sees" },
        ...mixed(
          t("acc.see.viewAs"),
          h("a", { class: "link", href: "#as/friend" }, t("acc.see.asFriend")),
          h("a", { class: "link", href: "#as/everyone" }, t("acc.see.asEveryone")),
        ),
      ),
      said,
    );
  }
  draw();
}
