// Who sees your profile: one choice for all of it, and one for each part for who wants that. Saved as soon as it is chosen.
import { ask, h } from "./_dom.js";
import { api } from "./_api.js";
import { PARTS } from "./_life.js";
import { note } from "./_account-kit.js";

const WHO = { everyone: "Everyone", friends: "Friends only", nobody: "Only you" };

/** `me`: the account. `mine()`: what the service last said of the profile, `heard(it)`: something newer. */
export function privacy(box, { me, mine, heard }) {
  const said = h("p", { class: "note-line", role: "status" });
  const chooser = (label, value, own, run) => {
    const pick = h(
      "select",
      { class: "field", "aria-label": label },
      own ? h("option", { value: "", disabled: true }, "Custom") : null,
      Object.entries(WHO).map(([key, name]) => h("option", { value: key }, name)),
    );
    pick.value = value;
    pick.addEventListener("change", () => run(pick.value));
    return pick;
  };
  /** What anybody else sees now: nothing at all until somebody chose. */
  const whoNow = () => (me.prefs.told === false ? Object.fromEntries(Object.keys(PARTS).map((k) => [k, "nobody"])) : mine().who);
  let open = false;
  async function change(who, about) {
    // the one choice that opens it to people you don't know is asked for once more
    const sure =
      !Object.values(who).includes("everyone") ||
      (await ask({
        title: "Show it to everyone?",
        body: `${about ?? "Your whole profile"}: everybody with a Portal account can see it then, also people you don't know. You can change it back any time; what somebody already saw, they saw.`,
        yes: "Show to everyone",
        no: "Keep it as it is",
      }));
    if (!sure) return draw();
    const from = document.activeElement?.getAttribute("aria-label");
    for (const f of box.querySelectorAll("select")) f.disabled = true;
    note(said, "Saving");
    let word = ["Saved.", "good"];
    try {
      // before the first choice everything counts as closed, so what is not named stays so
      heard(await api("/people/me", { method: "PATCH", body: { who: me.prefs.told === false ? { ...whoNow(), ...who } : who } }));
      if (me.prefs.told === false)
        Object.assign(me.prefs, (await api("/me", { method: "PATCH", body: { told: true } }))?.prefs, { told: true });
    } catch (e) {
      word = [e.message, "bad"];
    }
    draw();
    if (from && document.activeElement === document.body) box.querySelector(`[aria-label="${from}"]`)?.focus();
    note(said, ...word);
  }
  function draw() {
    const who = whoNow(),
      kinds = new Set(Object.keys(PARTS).map((k) => who[k])),
      all = kinds.size === 1 ? [...kinds][0] : "",
      staff = mine().profile.badges?.some((b) => b.id === "staff");
    const each = h(
      "details",
      { class: "held", open: open || !all },
      h("summary", {}, "Choose for each part"),
      Object.entries(PARTS).map(([key, label]) =>
        h(
          "div",
          { class: "opt" },
          h("div", {}, h("strong", {}, label)),
          chooser(label, who[key], false, (to) => change({ [key]: to }, label)),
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
              everyone: "Everybody with a Portal account can open it. People who aren't your friends see rounded numbers.",
              friends: "Your friends can open it.",
              nobody: "Nobody else sees anything on it.",
              "": "You chose for each part.",
              untold: "Nobody else has seen it yet. It opens to whoever you choose here.",
            }[me.prefs.told === false ? "untold" : all],
            staff ? " Your staff badge always shows." : "",
          ),
        ),
        chooser("Your profile", all, !all, (to) => change(Object.fromEntries(Object.keys(PARTS).map((k) => [k, to])))),
      ),
      each,
      h(
        "p",
        { class: "sees" },
        "See it as ",
        h("a", { class: "link", href: "#as/friend" }, "a friend"),
        " or ",
        h("a", { class: "link", href: "#as/everyone" }, "anybody else"),
      ),
      said,
    );
  }
  draw();
}
