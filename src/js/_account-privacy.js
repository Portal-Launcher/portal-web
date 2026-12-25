// Who sees your profile: one choice for all of it, and one for each part for who wants that. Saved as soon as it is chosen.
import { ask, h } from "./_dom.js";
import { api } from "./_api.js";
import { PARTS } from "./_life.js";
import { note } from "./_account-kit.js";

// what is not plain from its name
const ABOUT = {
  friends: "Who your friends are, and how many you have.",
  followers: "Who follows you. How many you have always shows.",
  following: "Whether people you follow show you in their list of followers. Your profile never says who you follow.",
  guests: "Friends can comment on your profile. Choose Only you to turn comments off.",
};
const WHO = { everyone: "Everyone", friends: "Friends only", nobody: "Only you" };

/** `me`: the account. `mine()`: what the service last said of the profile, `heard(it)`: something newer. */
export function privacy(box, { me, mine, heard }) {
  const said = h("p", { class: "note-line", role: "status" });
  // a service from before a part has nothing to choose for it, and comments are never open to people you don't know
  const parts = () => Object.entries(PARTS).filter(([key]) => mine().who[key]),
    // nobody asked them about these yet, so what they chose for the rest still says it
    told = ([key]) => !mine().ask?.includes(key) && !mine().askLists?.includes(key),
    fits = (key, to) => (key === "guests" && to === "everyone" ? "friends" : to);
  const chooser = (label, value, own, run, all = Object.entries(WHO)) => {
    const pick = h(
      "select",
      { class: "field", "aria-label": label },
      own ? h("option", { value: "", disabled: true }, "Custom") : null,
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
        title: "Show it to everyone?",
        body: `${about ?? "Your whole profile"}: everyone with a Portal account will be able to see it, including people you don't know. You can change it back later, but people may have seen it by then.`,
        yes: "Show to everyone",
        no: "Cancel",
      }));
    if (!sure) return draw();
    const from = document.activeElement?.getAttribute("aria-label");
    for (const f of box.querySelectorAll("select")) f.disabled = true;
    note(said, "Saving");
    let word = ["Saved.", "good"];
    try {
      heard(await api("/people/me", { method: "PATCH", body: { who } }));
    } catch (e) {
      word = [e.message, "bad"];
    }
    draw();
    if (from && document.activeElement === document.body) box.querySelector(`[aria-label="${from}"]`)?.focus();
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
      h("summary", {}, "Choose for each part"),
      parts().map(([key, label]) =>
        h(
          "div",
          { class: "opt" },
          h("div", {}, h("strong", {}, label), ABOUT[key] ? h("span", {}, ABOUT[key]) : null),
          chooser(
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
          h("strong", {}, "Your profile"),
          h(
            "span",
            {},
            {
              everyone: "Everyone with a Portal account can open it. People who aren't your friends see rounded numbers.",
              friends: "Your friends can open it.",
              nobody: "Only you can see it.",
              "": "Different for each part.",
            }[all],
            staff ? " Your staff badge always shows." : "",
          ),
          h(
            "span",
            {},
            "Your previous names, skins and capes are always public. You can hide a name in the wardrobe on your profile, here or in Portal, and a skin in Portal.",
          ),
        ),
        chooser("Your profile", all, !all, (to) => change(Object.fromEntries(parts().map(([k]) => [k, fits(k, to)])))),
      ),
      each,
      h(
        "p",
        { class: "sees" },
        "View it as ",
        h("a", { class: "link", href: "#as/friend" }, "a friend"),
        " or ",
        h("a", { class: "link", href: "#as/everyone" }, "everyone else"),
      ),
      said,
    );
  }
  draw();
}
