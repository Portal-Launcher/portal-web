// Who may open the admin page: the owners, and the admins they add. Only an owner sees the way to change that, and the
// service holds everybody to it (src/team.ts in portal-api).
import { ask, h, hold } from "./_dom.js";
import { button, date, empty, part } from "./_admin-kit.js";
import { face } from "./_face.js";

const written = (text) => `${text} This is written to the log.`;

/** The code a new admin adds their first passkey with. It is shown once: the service only keeps its fingerprint. */
function hand(name, code) {
  const said = h("span", { class: "sr", role: "status" }),
    copy = button("Copy the code", async () => {
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = said.textContent = "Copied";
      } catch {
        getSelection()?.selectAllChildren(copy.parentElement.querySelector("code"));
      }
    });
  return h(
    "div",
    { class: "card code" },
    h("h3", {}, `${name} is an admin`),
    h("p", {}, `Send them this code in private. They sign in on portallauncher.com, open /admin and add their own passkey with it.`),
    h("div", { class: "code__is" }, h("code", {}, code), copy, said),
    h("p", { class: "bit__about" }, "It works once, for a week, and isn't shown again. You can make a new one here."),
  );
}
/** Without passkeys there is no code: their sign-in is all it takes. */
const tell = (name) =>
  h(
    "div",
    { class: "card code" },
    h("h3", {}, `${name} is an admin`),
    h("p", {}, "Tell them. They sign in on portallauncher.com and open /admin."),
  );

export const team = ({ call, meet, changed }) =>
  async function draw(out, now, given) {
    now ??= await call("/admin/team");
    meet(now.owners);
    meet(now.admins);
    const owner = now.you === "owner",
      wrong = h("p", { class: "note-line is-bad", role: "alert" });
    const change = async (method, p) => {
      const next = await call(`/admin/team/${p.id}`, { method });
      changed("log");
      await draw(out, next, next.code ? hand(p.name, next.code) : method === "PUT" ? tell(p.name) : null);
    };
    const tried = (run) => async () => {
      wrong.textContent = "";
      try {
        await run();
      } catch (e) {
        wrong.textContent = e.message;
      }
    };
    const line = (p, said, ...kids) =>
      h(
        "li",
        {},
        face(p, "s"),
        h(
          "div",
          { class: "team__who" },
          h("a", { class: "as-written", href: `#person/${p.id}` }, p.name || "No name yet"),
          h("span", {}, said),
        ),
        ...kids,
      );
    const drop = (p) =>
      tried(async () => {
        const sure = await ask({
          title: `Remove ${p.name} as an admin?`,
          body: written(
            `They lose access to the admin page right away, and their passkeys for it and their staff badge are removed. ${p.curator ? "They also have the Curator badge and can still make collections. Remove it on their page if they shouldn't." : "Their Portal account stays as it is."}`,
          ),
          yes: "Remove",
          danger: true,
        });
        if (sure) await change("DELETE", p);
      });
    const field = h("input", {
        ...{ class: "field", maxlength: 16, autocomplete: "off", spellcheck: "false" },
        ...{ placeholder: "Minecraft name", "aria-label": "Minecraft name of the new admin" },
      }),
      b = h("button", { class: "btn" }, "Make admin"),
      form = h("form", { class: "find" }, field, b);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener(
      "submit",
      hold(
        b,
        tried(async () => {
          const typed = field.value.trim();
          if (!typed) return void field.focus();
          const near = (await call(`/admin/users?q=${encodeURIComponent(typed)}`)).users ?? [],
            p = near.find((u) => u.name.toLowerCase() === typed.toLowerCase());
          if (!p)
            return void (wrong.textContent = `Nobody called ${typed} has a Portal account. They sign in to Portal once, then you can add them.`);
          if ([...now.owners, ...now.admins].some((one) => one.id === p.id))
            return void (wrong.textContent = `${p.name} is on the team already.`);
          const sure = await ask({
            title: `Make ${p.name} an admin?`,
            body: [
              h(
                "div",
                { class: "sure" },
                face(p, "s"),
                h(
                  "div",
                  {},
                  h("strong", { class: "as-written" }, p.name),
                  h("small", {}, `Joined ${date(p.created)}`),
                  h("small", { class: "mono" }, p.id),
                ),
              ),
              "They can open this page, see every player, give badges, make collections, decide reports and turn switches. They can't add or remove admins, suspend somebody on the team, or close everybody's connections.",
              written("You can remove them again at any time."),
            ],
            yes: "Make admin",
          });
          if (sure) await change("PUT", p);
        }),
      ),
    );
    out.replaceChildren(
      ...[
        given,
        part(
          "Owners",
          "Set in the service itself (ADMINS), so nobody can change this from here.",
          h(
            "ul",
            { class: "team" },
            now.owners.map((p) => line(p, "Can do everything")),
          ),
        ),
        part(
          "Admins",
          owner ? "They help run Portal. Only an owner can add or remove one." : "Only an owner can add or remove one.",
          now.admins.length
            ? h(
                "ul",
                { class: "team" },
                now.admins.map((p) =>
                  line(
                    p,
                    `Since ${date(p.at)}${p.key || !now.passkeys ? "" : ", no passkey yet"}`,
                    owner && now.passkeys && !p.key
                      ? button(
                          "New code",
                          tried(() => change("PUT", p)),
                          "btn btn--sm btn--quiet",
                        )
                      : null,
                    owner ? button("Remove", drop(p), "btn btn--sm btn--quiet") : null,
                  ),
                ),
              )
            : empty("There are no admins yet."),
          owner && now.admins.length < now.most ? form : null,
          wrong,
        ),
      ].filter(Boolean),
    );
  };
