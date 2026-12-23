// Badges, for the admin page: who has which, and giving one or taking it back. Used by Profiles and by one person's page.
// The service says of each how it is had: "hand", from here alone; "rule", also with an account from before a day; "years",
// by itself, a year after joining; "checked", when they ask and Modrinth says they made something.
import { ago, ask, h } from "./_dom.js";
import { face } from "./_face.js";
import { date } from "./_admin-kit.js";
import { badgeOf } from "./_life.js";

const written = (text) => `${text} This is written to the log.`;
// "early" is called what players see; a badge this page has no words for yet goes by the name the service gives it
export const nameOf = (id) => (badgeOf(id).known ? badgeOf(id).name : id);

const howOf = (all, id) => all.badges.find((b) => b.id === id)?.how ?? "hand";
const yearsSince = (created) => {
  const [then, now] = [new Date(created), new Date()],
    n = now.getUTCFullYear() - then.getUTCFullYear();
  return Math.max(0, n - (Date.UTC(now.getUTCFullYear(), then.getUTCMonth(), then.getUTCDate()) > now.getTime() ? 1 : 0));
};

export function badges({ call, changed }) {
  let got = null;
  // null when the service has no badges yet
  const read = () =>
    (got = call("/admin/badges", { quiet: [404] }).catch((e) => {
      got = null;
      if (e.status === 404) return null;
      throw e;
    }));
  const book = (fresh = false) => (fresh ? read() : (got ?? read()));

  /** How `u` stands with one badge: {has, how, at}. `how` is "hand", "asked", "age", "years", "taken" or "". */
  const standing = (all, id, u) => {
    const one = all.given.find((g) => g.badge === id && g.id === u.id);
    if (one?.taken) return { has: false, how: "taken", at: one.at };
    if (id === "years") {
      const n = u.created ? yearsSince(u.created) : 0;
      return n ? { has: true, how: "years", at: u.created, n } : { has: false, how: "" };
    }
    if (one) return { has: true, how: howOf(all, id) === "checked" ? "asked" : "hand", at: one.at };
    const rule = all.rules.find((r) => r.badge === id);
    return rule && u.created && u.created < rule.before ? { has: true, how: "age", at: rule.before } : { has: false, how: "" };
  };
  const of = (all, u) =>
    all ? all.badges.filter((b) => standing(all, b.id, u).has).map((b) => ({ id: b.id, n: standing(all, b.id, u).n })) : [];

  async function put(method, id, u) {
    await call(`/admin/badges/${id}/people/${u.id}`, { method });
    changed("log");
    await read();
  }
  /** Gives it, and says whether it did. Staff is trust: whoever gives it sees who gets it, not only a name. */
  async function give(badge, u) {
    if (
      badge.id === "staff" &&
      !(await ask({
        title: `Is ${u.name} Portal staff?`,
        body: [
          h(
            "div",
            { class: "sure" },
            face(u, "s"),
            h(
              "div",
              {},
              h("strong", { class: "as-written" }, u.name),
              h("small", {}, `Joined ${date(u.created)}, last here ${ago(u.seen)}`),
              h("small", { class: "mono" }, u.id),
              u.suspended ? h("small", { class: "is-bad" }, "Suspended") : null,
            ),
          ),
          written("Everybody who looks at their profile will see the badge and trust them for it."),
        ],
        yes: "Yes, give it",
      }))
    )
      return false;
    await put("PUT", badge.id, u);
    return true;
  }
  async function take(badge, u) {
    if (
      !(await ask({
        title: `Take ${nameOf(badge.id)} back from ${u.name || "somebody who left"}?`,
        body: written(
          {
            rule: "They stay without it, also if their account is old enough for it.",
            years: "They stay without it, however long they are here.",
            checked: "They can't get it back by asking again.",
          }[badge.how] ?? "It goes from their profile at once.",
        ),
        yes: "Take it back",
        danger: true,
      }))
    )
      return false;
    await put("DELETE", badge.id, u);
    return true;
  }
  return { book, of, standing, give, take };
}
