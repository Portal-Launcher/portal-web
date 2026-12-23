// Badges, for the admin page: who has which, and giving one or taking it back. Used by Profiles and by one person's page.
// The service gives the staff badge to one person at a time; the others also to everybody with an account from before a day.
import { ago, ask, h } from "./_dom.js";
import { face } from "./_face.js";
import { date } from "./_admin-kit.js";
import { badgeOf } from "./_life.js";

const written = (text) => `${text} This is written to the log.`;
// "early" is called what players see; a badge this page has no words for yet goes by the name the service gives it
export const nameOf = (id) => (badgeOf(id).known ? badgeOf(id).name : id);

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

  /** How `u` stands with one badge: {has, how, at}. `how` is "hand", "age", "taken" or "". */
  const standing = (all, id, u) => {
    const one = all.given.find((g) => g.badge === id && g.id === u.id);
    if (one) return one.taken ? { has: false, how: "taken", at: one.at } : { has: true, how: "hand", at: one.at };
    const rule = all.rules.find((r) => r.badge === id);
    return rule && u.created && u.created < rule.before ? { has: true, how: "age", at: rule.before } : { has: false, how: "" };
  };
  const of = (all, u) => (all ? all.badges.filter((b) => standing(all, b.id, u).has).map((b) => ({ id: b.id })) : []);

  async function put(method, id, u) {
    await call(`/admin/badges/${id}/people/${u.id}`, { method });
    changed("log");
    await read();
  }
  /** Gives it, and says whether it did. Staff is trust: whoever gives it sees who gets it, not only a name. */
  async function give(badge, u) {
    if (
      badge.byHand &&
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
          badge.byHand ? "It goes from their profile at once." : "They stay without it, also if their account is old enough for it.",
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
