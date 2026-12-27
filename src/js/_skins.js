// What a player wears, as Portal's service last saw it signed by Mojang. The picture itself comes from Mojang's own host.
// Everybody a page shows at once is asked about in one question. Null for whoever the service has no skin of, and on a
// page nobody is signed in on: those are drawn by mc-heads.net, which sometimes gives a plain Steve for a real skin.
import { api, hinted } from "./_api.js";

export const TEXTURES = "https://textures.minecraft.net/texture/";
export const HASH = /^[0-9a-f]{16,64}$/;
const ID = /^[0-9a-f]{32}$/,
  MOST = 100;
/** A Minecraft ID as the service writes it, or "" for what is none. */
export const idOf = (id) => {
  const clean = String(id ?? "")
    .replaceAll("-", "")
    .toLowerCase();
  return ID.test(clean) ? clean : "";
};
/** A picture from somebody else's host. One that is not there after `most` milliseconds counts as one that cannot be had. */
export const pictureAt = (src, most = 7000) =>
  new Promise((ok, no) => {
    const img = new Image(),
      late = setTimeout(() => {
        img.onload = img.onerror = null;
        img.src = "";
        no(new Error("late"));
      }, most);
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    img.onload = () => (clearTimeout(late), ok(img));
    img.onerror = () => (clearTimeout(late), no(new Error("none")));
    img.src = src;
  });
const known = new Map();
let waiting = null;
function ask() {
  const all = [...waiting];
  waiting = null;
  for (let i = 0; i < all.length; i += MOST) {
    const some = all.slice(i, i + MOST);
    api(`/skins?ids=${some.map(([id]) => id).join(",")}`).then(
      (got) => {
        for (const [id, tell] of some) {
          const one = got.skins?.[id];
          tell(HASH.test(one?.hash) ? { hash: one.hash, slim: !!one.slim } : null);
        }
      },
      () => {
        for (const [id, tell] of some) (known.delete(id), tell(null));
      },
    );
  }
}
/** `person` is anything with a Minecraft ID; one that brings its `skin` along is not asked about. */
export function wornBy(person) {
  if (HASH.test(person?.skin)) return Promise.resolve({ hash: person.skin, slim: person.slim });
  const id = idOf(person?.id);
  if (!id || !hinted()) return Promise.resolve(null);
  if (!known.has(id))
    known.set(
      id,
      new Promise((tell) => {
        if (!waiting) {
          waiting = new Map();
          setTimeout(ask);
        }
        waiting.set(id, tell);
      }),
    );
  return known.get(id);
}
