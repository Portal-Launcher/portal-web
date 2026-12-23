// The packs on a profile. The service knows them by their place on Modrinth or CurseForge and nothing else, so what they
// are called and what they look like is asked of Modrinth itself, by this browser. It learns which packs, not whose.
import { h } from "./_dom.js";
const MODRINTH = "https://api.modrinth.com/v2/projects?ids=";
const known = new Map();
/** Map of key -> {title, about, icon, picture, href, site}; one that could not be found has no title. */
export async function packs(keys) {
  const ask = keys.filter((k) => k.startsWith("modrinth:") && !known.has(k)).map((k) => k.slice(9));
  if (ask.length)
    try {
      const r = await fetch(MODRINTH + encodeURIComponent(JSON.stringify(ask)), {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok)
        for (const p of await r.json()) {
          const best = (p.gallery ?? []).find((g) => g.featured) ?? [...(p.gallery ?? [])].sort((a, b) => a.ordering - b.ordering)[0];
          known.set(`modrinth:${p.id}`, {
            title: String(p.title),
            about: String(p.description ?? ""),
            icon: p.icon_url || "",
            picture: best?.raw_url || best?.url || "",
            small: best?.url || "",
          });
        }
    } catch {
      // Modrinth is away: they are shown without a name, with the way to them
    }
  return new Map(
    keys.map((k) => {
      const [site, id] = [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)];
      return [
        k,
        site === "modrinth"
          ? { site: "Modrinth", href: `https://modrinth.com/project/${encodeURIComponent(id)}`, ...known.get(k) }
          : { site: "CurseForge", href: `https://www.curseforge.com/projects/${encodeURIComponent(id)}` },
      ];
    }),
  );
}

/** A picture from Modrinth: it comes in once it is there, and leaves no hole when it cannot. */
export function pic(src, cls = "", { gone = null, eager = false } = {}) {
  const i = h("img", {
    class: cls,
    src,
    alt: "",
    loading: eager ? "eager" : "lazy",
    decoding: "async",
    referrerpolicy: "no-referrer",
    draggable: "false",
  });
  i.addEventListener("load", () => i.classList.add("is-there"), { once: true });
  i.addEventListener("error", () => (gone ? gone(i) : i.remove()), { once: true });
  return i;
}
