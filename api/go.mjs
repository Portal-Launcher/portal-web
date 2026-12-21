// GET /ph, /reddit and the other short links (vercel.json sends them here): the visitor goes straight to the home page,
// and Portal's account service is told that the link was used. It keeps a count by link and day, and nothing about who
// clicked. The visitor never waits for that: the count is sent after the answer where Vercel allows it, and given at most
// a moment otherwise. A count that fails is only a count.
const SERVICE = (process.env.PORTAL_API || "https://api.portallauncher.com/v1").replace(/\/$/, "");
const LINKS = new Set(["ph", "reddit", "yt", "hn", "itch", "peerlist", "alt", "blog", "dc"]);

const tell = (link) => fetch(`${SERVICE}/go/${link}`, { method: "POST", signal: AbortSignal.timeout(3000) }).catch(() => null);

export async function GET(request) {
  const url = new URL(request.url);
  const link = url.searchParams.get("link") ?? "";
  const home = new URL("/", url.origin);
  // Link previews and crawlers fetch a link without anyone clicking it.
  const bot = /bot|crawl|spider|preview|facebookexternalhit|slurp|whatsapp/i.test(request.headers.get("user-agent") ?? "");
  if (LINKS.has(link) && !bot && request.headers.get("purpose") !== "prefetch") {
    const later = globalThis[Symbol.for("@vercel/request-context")]?.get?.()?.waitUntil;
    if (later) later(tell(link));
    else await Promise.race([tell(link), new Promise((r) => setTimeout(r, 400))]);
  }
  return new Response(null, { status: 302, headers: { location: home.href, "cache-control": "no-store" } });
}
