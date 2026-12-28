// Badges, for the admin page: who has which, which of them show, and giving one or removing it. Used by Profiles, by the lists
// of People and by one person's page.
// The staff badge comes with being on the team, and only an owner gives it to anybody else.
// The service says of each how it is had: "hand", from here alone; "rule", also with an account from before a day;
// "checked", when they ask and Modrinth says they made something; "day", for opening Portal on one day.
import { ago, ask, h } from "./_dom.js";
import { face } from "./_face.js";
import { LEFT, SUSPENDED, date, written } from "./_admin-kit.js";
import { badgeOf } from "./_life.js";
import { t } from "./_say.js";

// "early" is called what players see; a badge this page has no words for yet goes by the name the service gives it
export const nameOf = (id) => (badgeOf(id).known ? badgeOf(id).name : id);

const howOf = (all, id) => all.badges.find((b) => b.id === id)?.how ?? "hand";

export function badges({ call, changed, known }) {
  let got = null;
  // null when the service has no badges yet
  const read = () =>
    (got = call("/admin/badges", { quiet: [404] }).catch((e) => {
      got = null;
      if (e.status === 404) return null;
      throw e;
    }));
  const book = (fresh = false) => (fresh ? read() : (got ?? read()));

  /**
   * How `u` stands with one badge: {has, how, at}. `how` is "team", "hand", "asked", "day", "age", or "" without it; `at` the
   * moment they unlocked it, with `day` when only the day is known. Of "age", `before` is what the account is older than.
   */
  const standing = (all, id, u) => {
    const one = all.given.find((g) => g.badge === id && g.id === u.id);
    if (one?.taken) return { has: false, how: "" };
    if (one?.team) return { has: true, how: "team", at: one.at };
    if (one) return { has: true, how: { checked: "asked", day: "day" }[howOf(all, id)] ?? "hand", at: one.at, day: one.day };
    const rule = all.rules.find((r) => r.badge === id);
    return rule && u.created && u.created < rule.before
      ? { has: true, how: "age", at: u.created, before: rule.before }
      : { has: false, how: "" };
  };
  const of = (all, u) => (all ? all.badges.filter((b) => standing(all, b.id, u).has).map((b) => ({ id: b.id })) : []);
  /**
   * What shows beside a name: the badges they chose to show, and the staff one, as players see them. Which those are is the
   * service's to say; one that doesn't say it yet leaves all they have.
   */
  const shown = (all, u) => u.badges ?? of(all, u);

  async function put(method, id, u) {
    await call(`/admin/badges/${id}/people/${u.id}`, { method });
    // one that is removed no longer shows, and the staff one shows at once; any other waits until they put it on
    const p = known.get(u.id);
    if (p?.badges) {
      const rest = p.badges.filter((b) => b.id !== id);
      if (method === "DELETE") p.badges = rest;
      else if (id === "staff") p.badges = [{ id }, ...rest];
    }
    changed("log");
    await read();
  }
  /** Gives it, and says whether it did. Staff is trust: whoever gives it sees who gets it, not only a name. */
  async function give(badge, u) {
    if (
      badge.id === "staff" &&
      !(await ask({
        title: t("adm.staff.title", u.name),
        body: [
          h(
            "div",
            { class: "sure" },
            face(u, "s"),
            h(
              "div",
              {},
              h("strong", { class: "as-written" }, u.name),
              h("small", {}, t("adm.staff.about", date(u.created), ago(u.seen))),
              h("small", { class: "mono" }, u.id),
              u.suspended ? h("small", { class: "is-bad" }, SUSPENDED[0]) : null,
            ),
          ),
          written(t("adm.staff.trust")),
        ],
        yes: t("adm.staff.yes"),
      }))
    )
      return false;
    await put("PUT", badge.id, u);
    return true;
  }
  async function take(badge, u) {
    if (
      !(await ask({
        title: t("adm.badge.take.title", nameOf(badge.id), u.name || LEFT),
        body: written(
          {
            rule: t("adm.badge.take.rule"),
            checked: t("adm.badge.take.checked"),
          }[badge.how] ?? t("adm.badge.take.body"),
        ),
        yes: t("adm.badge.take"),
        danger: true,
      }))
    )
      return false;
    await put("DELETE", badge.id, u);
    return true;
  }
  return { book, shown, standing, give, take };
}
