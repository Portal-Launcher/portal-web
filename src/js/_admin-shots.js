// The screenshots over a board of the roadmap: how it looks right now, the newest first. Like the cards they come from the
// service, which gives them to the team alone, so an address of one opens nothing for anybody else.
import { $, $$, ask, count, h, icon } from "./_dom.js";
import { button, date } from "./_admin-kit.js";
import { t } from "./_say.js";
import right from "../icons/arrow-right.svg";
import image from "../icons/image.svg";
import pencil from "../icons/pencil.svg";
import x from "../icons/x.svg";

// how many show before a press shows the rest, how wide one is kept, and how large the service lets it be
const FEW = 4,
  WIDE = 1600,
  HIGH = 3200,
  MOST = 600 * 1024;

/** How large a picture is kept: as it is, or smaller in both directions alike. */
export const fitted = (width, height) => {
  const by = Math.min(1, WIDE / width, HIGH / height);
  return [Math.round(width * by), Math.round(height * by)];
};
/** A file as the service takes it: {canvas, picture}, `picture` a WebP file (a JPEG where the browser makes none) in base64. */
async function kept(file) {
  let from;
  try {
    from = await createImageBitmap(file);
  } catch {
    throw new Error(t("acc.cover.notOne"));
  }
  const [width, height] = fitted(from.width, from.height),
    canvas = h("canvas", { width, height });
  const pen = canvas.getContext("2d");
  pen.imageSmoothingQuality = "high";
  pen.drawImage(from, 0, 0, width, height);
  from.close();
  for (const q of [0.88, 0.76, 0.6, 0.4]) {
    let blob = await new Promise((ok) => canvas.toBlob(ok, "image/webp", q));
    if (blob?.type !== "image/webp") blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", q));
    if (blob && blob.size <= MOST) {
      const read = new FileReader();
      await new Promise((ok, no) => {
        read.onload = ok;
        read.onerror = () => no(new Error(t("acc.cover.notOne")));
        read.readAsDataURL(blob);
      });
      return { canvas, picture: read.result.slice(read.result.indexOf(",") + 1) };
    }
  }
  throw new Error(t("acc.cover.big"));
}
const pictureIn = (list) => [...(list ?? [])].find((file) => file.type.startsWith("image/"));

/**
 * `send(path, method, body, quiet)` changes something and draws the page again, `say(...)` says what was done, `named` puts
 * a title into a sentence, `open(id)` opens a card.
 */
export function shots({ send, say, named, open }) {
  let now = { board: "", list: [], cards: [] },
    all = false;
  // a picture that is there already is not asked for again when the row is drawn anew
  const drawn = new Map();
  const row = h("ul", { class: "shots" }),
    many = h("small", {}),
    more = h("span", {}),
    add = button(t("adm.shot.add"), () => edit(null));
  const box = h(
    "section",
    { class: "shots__box", "aria-label": t("adm.shot.title") },
    h("header", {}, h("div", {}, h("h2", {}, t("adm.shot.title"), many), h("p", {}, t("adm.shot.about"))), h("div", {}, more, add)),
    row,
  );
  const cardOf = (shot) => now.cards.find((card) => card.id === shot.card);
  const picture = (shot, lazy) => {
    const key = `${shot.id} ${shot.at}`;
    if (!drawn.has(key))
      drawn.set(
        key,
        h("img", {
          src: `${API}/admin/roadmap/shots/${shot.id}?at=${shot.at}`,
          alt: "",
          width: shot.width,
          height: shot.height,
          loading: lazy,
          decoding: "async",
        }),
      );
    return drawn.get(key);
  };
  const under = (shot) => {
    const card = cardOf(shot);
    return [
      h("time", { datetime: new Date(shot.at).toISOString() }, date(shot.at)),
      card && h("a", { class: "link as-written", href: `#roadmap/${card.id}` }, card.title),
    ];
  };

  function draw(board, list, cards) {
    if (board !== now.board) all = false;
    now = { board, list, cards };
    const few = all ? list : list.slice(0, FEW);
    many.textContent = list.length ? count(list.length) : "";
    row.replaceChildren(
      ...few.map((shot) =>
        h(
          "li",
          { "data-shot": shot.id },
          h(
            "button",
            { type: "button", class: "shots__pic", "aria-label": t("adm.shot.open", shot.title), onclick: () => look(shot.id) },
            picture(shot, "lazy"),
          ),
          h("strong", { class: "as-written" }, shot.title),
          h("p", {}, under(shot)[0]),
        ),
      ),
      ...(list.length ? [] : [h("li", { class: "shots__none" }, icon(image), t("adm.shot.none"))]),
    );
    more.replaceChildren(
      ...(list.length > few.length
        ? [
            button(t("adm.showAll", count(list.length)), () => {
              all = true;
              draw(now.board, now.list, now.cards);
              $$(".shots__pic", row)[FEW]?.focus({ preventScroll: true });
            }),
          ]
        : []),
    );
  }

  // ---- one, as large as the window ----
  function look(id) {
    let at = now.list.findIndex((shot) => shot.id === id);
    const act = (svg, words, run, cls = "") => {
      const b = h("button", { type: "button", class: `btn btn--icon ${cls}`, "aria-label": words, title: words }, icon(svg));
      b.addEventListener("click", run);
      return b;
    };
    const stage = h("div", { class: "shotbox__pic" }),
      words = h("div", { class: "shotbox__say", role: "status" }),
      shut = () => dialog.close(),
      step = (by) => {
        const to = at + by;
        if (to < 0 || to >= now.list.length) return;
        at = to;
        show();
      };
    const back = act(right, t("adm.shot.prev"), () => step(-1), "is-back"),
      on = act(right, t("adm.shot.next"), () => step(1));
    const dialog = h(
      "dialog",
      { class: "ask shotbox", "aria-label": t("adm.shot.title") },
      stage,
      h(
        "footer",
        {},
        words,
        h(
          "div",
          {},
          back,
          on,
          act(pencil, t("adm.shot.edit"), () => {
            const shot = now.list[at];
            shut();
            edit(shot);
          }),
          act(x, t("acc.c.close"), shut),
        ),
      ),
    );
    function show() {
      const shot = now.list[at];
      // the row keeps its own picture; this one is large
      stage.replaceChildren(h("img", { src: picture(shot).src, alt: shot.title, width: shot.width, height: shot.height }));
      words.replaceChildren(h("strong", { class: "as-written" }, shot.title), h("p", {}, ...under(shot).filter(Boolean)));
      back.disabled = at === 0;
      on.disabled = at === now.list.length - 1;
    }
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target === stage) shut();
      const card = e.target.closest("a.link");
      if (!card) return;
      e.preventDefault();
      shut();
      open(now.list[at].card);
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (!$("dialog[open]")) $(`[data-shot="${now.list[at]?.id}"] button`, row)?.focus({ preventScroll: true });
    });
    show();
    document.body.append(dialog);
    dialog.showModal();
    [on, back].find((b) => !b.disabled)?.focus();
  }

  // ---- putting one up, or another one in its place ----
  async function edit(shot, file) {
    const id = `shot-${Date.now()}`,
      QUIET = [400, 404, 409, 413];
    let ready = null;
    const input = h("input", { type: "file", accept: "image/*", hidden: true }),
      name = h("input", { class: "field", id: `${id}-t`, maxlength: 80, autocomplete: "off", value: shot?.title ?? "" }),
      card = h(
        "select",
        { class: "field", id: `${id}-c` },
        h("option", { value: 0 }, t("adm.shot.noCard")),
        now.cards.map((one) => h("option", { value: one.id, selected: one.id === shot?.card }, one.title)),
      ),
      view = h("div", { class: "shots__new" }),
      choose = button(shot ? t("adm.shot.another") : t("adm.shot.choose"), () => input.click(), "btn"),
      wrong = h("p", { class: "note-line is-bad ask__note", role: "alert" });
    const take = async (file) => {
      if (!file) return;
      wrong.textContent = "";
      try {
        ready = await kept(file);
      } catch (e) {
        wrong.textContent = e.message;
        return;
      }
      view.replaceChildren(ready.canvas);
      choose.textContent = t("adm.shot.another");
      if (!name.value) name.focus();
    };
    input.addEventListener("change", () => {
      take(input.files[0]);
      input.value = "";
    });
    if (shot) view.append(h("img", { src: picture(shot).src, alt: "", width: shot.width, height: shot.height }));
    const body = h(
      "div",
      { class: "shots__form" },
      view,
      h("div", { class: "shots__choose" }, choose, input, h("p", {}, t("adm.shot.hint"))),
      wrong,
      h("div", { class: "road__f" }, h("label", { for: name.id }, t("adm.road.f.title")), name),
      h("div", { class: "road__f" }, h("label", { for: card.id }, t("adm.shot.card")), card),
    );
    const off =
      shot &&
      button(
        t("adm.remove"),
        async () => {
          try {
            await send(`/shots/${shot.id}`, "DELETE", undefined, QUIET);
          } catch (e) {
            wrong.textContent = e.message;
            return;
          }
          off.closest("dialog").close("no");
          say(
            ...named(t("adm.shot.removed"), shot.title),
            " ",
            button(t("adm.road.undo"), async () => {
              await send(`/shots/${shot.id}`, "PATCH", { back: true });
              say(...named(t("adm.shot.saved"), shot.title));
            }),
          );
        },
        "btn btn--danger",
      );
    const paste = (e) => {
      const file = pictureIn(e.clipboardData?.files);
      if (!file) return;
      e.preventDefault();
      take(file);
    };
    document.addEventListener("paste", paste);
    const answer = ask({
      title: shot ? t("adm.shot.edit") : t("adm.shot.add"),
      body,
      yes: shot ? t("adm.save") : t("adm.shot.add"),
      busy: t("acc.cover.uploading"),
      cls: "ask--card",
      aside: off,
      back: add,
      act: async () => {
        if (!ready && !shot) throw new Error(t("adm.shot.need"));
        const words = { title: name.value, card: +card.value, ...(ready ? { picture: ready.picture } : {}) };
        if (shot) await send(`/shots/${shot.id}`, "PATCH", words, QUIET);
        else await send("/shots", "POST", { board: now.board, ...words }, QUIET);
        say(...named(t("adm.shot.saved"), name.value.trim()));
      },
    });
    dropped(body.closest("dialog"), take);
    if (file) take(file);
    await answer;
    document.removeEventListener("paste", paste);
  }
  // a picture from the desktop, put on the row or on the open question
  function dropped(on, run) {
    const file = (e) => e.dataTransfer?.types.includes("Files");
    on.addEventListener("dragover", (e) => {
      if (!file(e)) return;
      e.preventDefault();
      on.classList.add("is-over");
    });
    on.addEventListener("dragleave", (e) => on.contains(e.relatedTarget) || on.classList.remove("is-over"));
    on.addEventListener("drop", (e) => {
      on.classList.remove("is-over");
      if (!file(e)) return;
      e.preventDefault();
      run(pictureIn(e.dataTransfer.files));
    });
  }
  dropped(box, (file) => file && edit(null, file));
  return { box, draw };
}
