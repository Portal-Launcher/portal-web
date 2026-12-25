// Who may open the admin page: the owners, and the admins they add. Only an owner sees the way to change that, and the
// service holds everybody to it (src/team.ts in portal-api).
import { ask, h, hold } from "./_dom.js";
import { button, date, empty, flow, part, written } from "./_admin-kit.js";
import { face } from "./_face.js";
import { t } from "./_say.js";

/** The code a new admin adds their first passkey with. It is shown once: the service only keeps its fingerprint. */
function hand(name, code) {
  const said = h("span", { class: "sr", role: "status" }),
    copy = button(t("adm.team.copy"), async () => {
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = said.textContent = t("adm.copied");
      } catch {
        getSelection()?.selectAllChildren(copy.parentElement.querySelector("code"));
      }
    });
  return h(
    "div",
    { class: "card code" },
    h("h3", {}, t("adm.team.is", name)),
    h("p", {}, t("adm.team.send")),
    h("div", { class: "code__is" }, h("code", {}, code), copy, said),
    h("p", { class: "bit__about" }, t("adm.team.once")),
  );
}
/** Without passkeys there is no code: their sign-in is all it takes. */
const tell = (name) =>
  h(
    "div",
    { class: "card code" },
    h("h3", {}, t("adm.team.is", name)),
    h("p", {}, t("adm.team.tell")),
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
          h("a", { class: "as-written", href: `#person/${p.id}` }, p.name || t("adm.noNameYet")),
          h("span", {}, said),
        ),
        ...kids,
      );
    const drop = (p) =>
      tried(async () => {
        const sure = await ask({
          title: t("adm.team.remove.title", p.name),
          body: written(
            flow(
              t("adm.team.remove.body"),
              p.curator
                ? t("adm.team.remove.curator")
                : t("adm.team.remove.stays"),
            ),
          ),
          yes: t("adm.remove"),
          danger: true,
        });
        if (sure) await change("DELETE", p);
      });
    const field = h("input", {
        ...{ class: "field", maxlength: 16, autocomplete: "off", spellcheck: "false" },
        ...{ placeholder: t("adm.mcName"), "aria-label": t("adm.team.field") },
      }),
      b = h("button", { class: "btn" }, t("adm.team.make")),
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
            return void (wrong.textContent = t("adm.team.nobody", typed));
          if ([...now.owners, ...now.admins].some((one) => one.id === p.id))
            return void (wrong.textContent = t("adm.team.already", p.name));
          const sure = await ask({
            title: t("adm.team.make.title", p.name),
            body: [
              h(
                "div",
                { class: "sure" },
                face(p, "s"),
                h(
                  "div",
                  {},
                  h("strong", { class: "as-written" }, p.name),
                  h("small", {}, t("adm.joined", date(p.created))),
                  h("small", { class: "mono" }, p.id),
                ),
              ),
              t("adm.team.make.body"),
              written(t("adm.team.make.undo")),
            ],
            yes: t("adm.team.make"),
          });
          if (sure) await change("PUT", p);
        }),
      ),
    );
    out.replaceChildren(
      ...[
        given,
        part(
          t("adm.team.owners"),
          t("adm.team.owners.about"),
          h(
            "ul",
            { class: "team" },
            now.owners.map((p) => line(p, t("adm.team.everything"))),
          ),
        ),
        part(
          t("adm.team.admins"),
          owner
            ? t("adm.team.admins.owner")
            : t("adm.team.admins.about"),
          now.admins.length
            ? h(
                "ul",
                { class: "team" },
                now.admins.map((p) =>
                  line(
                    p,
                    p.key || !now.passkeys
                      ? t("adm.since", date(p.at))
                      : t("adm.team.sinceNoKey", date(p.at)),
                    owner && now.passkeys && !p.key
                      ? button(
                          t("adm.team.newCode"),
                          tried(() => change("PUT", p)),
                          "btn btn--sm btn--quiet",
                        )
                      : null,
                    owner ? button(t("adm.remove"), drop(p), "btn btn--sm btn--quiet") : null,
                  ),
                ),
              )
            : empty(t("adm.team.none")),
          owner && now.admins.length < now.most ? form : null,
          wrong,
        ),
      ].filter(Boolean),
    );
  };
