// GET /api/status: whether the parts Portal needs are answering, for the status page.
//
// Each check is one small request from here, and the answer is kept for two minutes: by Vercel's cache, and here in
// memory, because that cache keeps an answer for each address and kind of request, and anybody can make up new ones.
// However it is asked, Portal's account service hears from each running copy of this at most once every two minutes,
// and nothing here touches anyone's account.
const SERVICE = (process.env.PORTAL_API || "https://api.portallauncher.com/v1").replace(/\/$/, "");
const AGENT = "portallauncher.com status page (https://portallauncher.com/status)";
const KEEP = 120;

async function probe(url, { method = "GET", follow = false, ok = (r) => r.ok } = {}) {
  const at = Date.now();
  try {
    const r = await fetch(url, {
      method,
      redirect: follow ? "follow" : "manual",
      signal: AbortSignal.timeout(8000),
      headers: { "user-agent": AGENT, accept: "application/json" },
    });
    const text = method === "HEAD" ? "" : await r.text().catch(() => "");
    let body = {};
    try {
      body = text ? JSON.parse(text) : {};
    } catch {}
    return { up: ok(r, body), status: r.status, body, ms: Date.now() - at };
  } catch {
    return { up: false, status: 0, body: {}, ms: Date.now() - at };
  }
}

// What Portal's service saw over the last 30 days: it checks the same things every 30 minutes and keeps each time one
// was down or slow (and still was when looked at again 20 seconds later). Without it the page shows how things are now and nothing about before.
const PARTS = new Set(["accounts", "friends", "signin", "mods", "downloads"]);
// The service adds to it only every 30 minutes, so it is asked for at most every 15, not with every look; when it
// cannot be had, the last one that came stays in use.
const HISTORY_EVERY = 15 * 60 * 1000;
let pastKept = { at: 0, body: null };
async function history() {
  if (pastKept.body && Date.now() - pastKept.at < HISTORY_EVERY) return pastKept.body;
  const body = await historyNow();
  if (body) pastKept = { at: Date.now(), body };
  return body ?? pastKept.body;
}
async function historyNow() {
  try {
    const r = await fetch(`${SERVICE}/status/history`, {
      signal: AbortSignal.timeout(5000),
      headers: { "user-agent": AGENT, accept: "application/json" },
    });
    if (!r.ok) return null;
    const b = await r.json();
    if (!Array.isArray(b?.problems) || !Number.isFinite(b.since)) return null;
    return {
      since: b.since,
      every: Number(b.every) || 300000,
      problems: b.problems
        .filter((p) => PARTS.has(p.part) && Number.isFinite(p.began))
        .slice(0, 200)
        .map((p) => ({
          part: p.part,
          began: p.began,
          ended: Number.isFinite(p.ended) ? p.ended : null,
          worst: p.worst === "slow" ? "slow" : "down",
        })),
    };
  } catch {
    return null;
  }
}

// up, slow (answers, but past the time a person notices), down (no answer, or the service's own error), or unknown:
// it answered, but not as this check expects (a redirect, a refusal). That says more about the check than the
// service, so it never reads as the service being down.
const state = (p) => (p.up ? (p.ms > 4000 ? "slow" : "up") : p.status >= 300 && p.status < 500 && p.status !== 429 ? "unknown" : "down");
// the worst of several checks that make up one part
const RANK = ["up", "slow", "unknown", "down"];
const worst = (...states) => states.reduce((a, b) => (RANK.indexOf(b) > RANK.indexOf(a) ? b : a), "up");

async function look() {
  const [portal, microsoft, mojang, modrinth, github, past] = await Promise.all([
    // 429: the service answered, and only asked this check to slow down
    probe(`${SERVICE}/status`, { ok: (r, b) => (r.ok && b.ok === true) || r.status === 429 }),
    probe("https://login.microsoftonline.com/consumers/v2.0/.well-known/openid-configuration"),
    probe("https://sessionserver.mojang.com/session/minecraft/profile/069a79f444e94726a5befca90e38aaf5"),
    // Modrinth's API answers its address with a redirect to its docs, so a small real answer is asked for instead.
    probe("https://api.modrinth.com/v2/statistics"),
    probe("https://github.com/Portal-Launcher/PortalLauncher/releases/latest/download/portal-latest.txt", {
      method: "HEAD",
      ok: (r) => r.status === 302 || r.status === 200,
    }),
    history(),
  ]);
  // Portal's service says which of its own parts did not answer: its database (accounts) or its live service (friends).
  const said = `${portal.body?.message ?? ""}`.toLowerCase();
  const own = state(portal);
  const accounts = own !== "down" ? own : said.includes("live service") ? "up" : "down";
  const friends = own;
  const signIn = worst(state(microsoft), state(mojang));
  return {
    checked: Date.now(),
    keep: KEEP,
    parts: [
      { key: "accounts", state: accounts },
      { key: "friends", state: friends },
      { key: "signin", state: signIn },
      { key: "mods", state: state(modrinth) },
      { key: "downloads", state: state(github) },
    ],
    history: past,
  };
}

// the last look, or the one under way: everybody who asks meanwhile waits for the same one
let last = { at: 0, body: null };
export async function GET() {
  if (!last.body || Date.now() - last.at > KEEP * 1000) last = { at: Date.now(), body: look() };
  const body = await last.body;
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": `public, max-age=30, s-maxage=${KEEP}, stale-while-revalidate=${KEEP}`,
    },
  });
}
