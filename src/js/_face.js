// A player's face: the front of their Minecraft head, hat layer on, drawn pixel for pixel like the launcher draws it.
// Until the picture arrives, and for good if it cannot, the first letter of their name, as they write it.
// It is cut out of the skin the service knows (_skins.js). For anybody else the picture comes from mc-heads.net, which is
// told the player's Minecraft ID and nothing else.
import { h } from "./_dom.js";
import { idOf, TEXTURES, wornBy } from "./_skins.js";

export const HEADS = "https://mc-heads.net/avatar/";
// heads already shown on this page: drawn again (a list that refreshes), they go straight in, with no letter between
const shown = new Set();
const drawn = new Map();

/** The head of a skin, 8 by 8. */
async function cut(hash) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.referrerPolicy = "no-referrer";
  img.src = TEXTURES + hash;
  await img.decode();
  const c = document.createElement("canvas"),
    g = c.getContext("2d", { willReadFrequently: true });
  c.width = c.height = 8;
  // a hat with no hole in it is how a picture from before 2014 says there is none
  let hat = true;
  if (img.naturalHeight === 32) {
    const all = document.createElement("canvas"),
      a = all.getContext("2d", { willReadFrequently: true });
    ((all.width = 32), (all.height = 16));
    a.drawImage(img, 32, 0, 32, 16, 0, 0, 32, 16);
    hat = a.getImageData(0, 0, 32, 16).data.some((x, i) => i % 4 === 3 && x < 128);
  }
  g.drawImage(img, 8, 8, 8, 8, 0, 0, 8, 8);
  if (hat) g.drawImage(img, 40, 8, 8, 8, 0, 0, 8, 8);
  return c;
}
const copy = (head) => {
  const c = document.createElement("canvas");
  c.width = c.height = 8;
  c.getContext("2d").drawImage(head, 0, 0);
  return c;
};

// `person` is anything with a name and, where known, a Minecraft ID. `size`: "" (72), "s" (40), "xs" (24) or "bar" (16).
export function face(person, size = "", { eager = false } = {}) {
  const name = person?.name || "",
    box = h(
      "span",
      { class: `face${size ? ` face--${size}` : ""}`, "aria-hidden": "true" },
      h("span", { class: "face__letter" }, name[0] ?? "?"),
    ),
    id = idOf(person?.id);
  if (!id) return box;
  const wear = (head) => {
    box.append(copy(head));
    box.classList.add("is-head");
  };
  if (drawn.has(id)) {
    wear(drawn.get(id));
    return box;
  }
  if (shown.has(id)) {
    other();
    return box;
  }
  wornBy(person)
    .then((skin) => (skin ? cut(skin.hash) : Promise.reject()))
    .then((head) => {
      drawn.set(id, head);
      wear(head);
    })
    .catch(other);
  return box;

  function other() {
    const img = h("img", {
      alt: "",
      width: 64,
      height: 64,
      decoding: "async",
      loading: eager ? "eager" : "lazy",
      referrerpolicy: "no-referrer",
      draggable: "false",
    });
    if (shown.has(id)) box.classList.add("is-head");
    img.addEventListener(
      "load",
      () => {
        shown.add(id);
        box.classList.add("is-head");
      },
      { once: true },
    );
    img.addEventListener(
      "error",
      () => {
        shown.delete(id);
        box.classList.remove("is-head");
        img.remove();
      },
      { once: true },
    );
    img.src = `${HEADS}${id}/64`;
    box.append(img);
  }
}
