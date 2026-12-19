// A player's face: the front of their Minecraft head, hat layer on, drawn pixel for pixel like the launcher draws it.
// Until the picture arrives, and for good if it cannot, the first letter of their name, as they write it.
// The picture comes from mc-heads.net, which reads the skin from Mojang; it is told the player's Minecraft ID and nothing else.
import { h } from "./_dom.js";

export const HEADS = "https://mc-heads.net/avatar/";
const ID = /^[0-9a-f]{32}$/;
// heads already shown on this page: drawn again (a list that refreshes), they go straight in, with no letter between
const shown = new Set();

// `person` is anything with a name and, where known, a Minecraft ID. `size`: "" (72), "s" (40), "xs" (24) or "bar" (16).
export function face(person, size = "", { eager = false } = {}) {
  const name = person?.name || "",
    box = h(
      "span",
      { class: `face${size ? ` face--${size}` : ""}`, "aria-hidden": "true" },
      h("span", { class: "face__letter" }, name[0] ?? "?"),
    ),
    id = String(person?.id ?? "")
      .replaceAll("-", "")
      .toLowerCase();
  if (!ID.test(id)) return box;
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
  return box;
}
