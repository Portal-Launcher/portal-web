// What stands behind somebody: a place they chose, a real picture from the pack they play most, and Portal's own valley for
// whoever shows none.
import { SCENES } from "./_life.js";
import { packs as lookUp, pic } from "./_packs.js";

/** One of the launcher's painted places, by its name. */
export const sceneAt = (name, small) => {
  const file = `${name}${small ? "-s" : ""}.avif`;
  return `/scenes/${file}?v=${FILES.scenes?.[file] ?? ""}`;
};
export const VALLEY = () => `/valley/dusk.avif?v=${FILES.valley?.["dusk.avif"] ?? ""}`;
/** The scene somebody chose, the pack they stand in, or "" for neither. */
export function keyOf(p) {
  const scene = p?.pins?.scene;
  if (SCENES.includes(scene)) return scene;
  return (p?.packs?.find((k) => k.key === p.pins?.pack) ?? p?.packs?.[0])?.key ?? "";
}
/** Fills `box` with it. `caption(pack)` hears which pack it is from, or null. */
export async function behind(box, key, caption) {
  const scene = SCENES.includes(key),
    one = key && !scene ? (await lookUp([key])).get(key) : null,
    paint = () => pic(scene ? sceneAt(key) : VALLEY(), "", { eager: true });
  // the small one is there at once, and the real one comes in over it
  if (one?.picture)
    box.replaceChildren(
      ...(one.small && one.small !== one.picture ? [pic(one.small, "is-small", { eager: true })] : []),
      pic(one.picture, "", { eager: true, gone: (i) => i.replaceWith(one.small ? "" : paint()) }),
    );
  else box.replaceChildren(paint());
  caption?.(one?.title ? one : null);
}
