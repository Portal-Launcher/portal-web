// GET /api/status: whether the parts Portal needs are answering, for the status page.
//
// Each check is one small request from here, and the answer is kept by Vercel's cache for two minutes. However many
// people have the status page open, Portal's account service is asked at most about once every two minutes from each
// of Vercel's regions, and nothing here touches anyone's account.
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
async function history() {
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

// up, slow (answers, but past the time a person notices) or down
const state = (p) => (!p.up ? "down" : p.ms > 4000 ? "slow" : "up");

export async function GET() {
  const [portal, microsoft, mojang, modrinth, github, past] = await Promise.all([
    // 429: the service answered, and only asked this check to slow down
    probe(`${SERVICE}/status`, { ok: (r, b) => (r.ok && b.ok === true) || r.status === 429 }),
    probe("https://login.microsoftonline.com/consumers/v2.0/.well-known/openid-configuration"),
    probe("https://sessionserver.mojang.com/session/minecraft/profile/069a79f444e94726a5befca90e38aaf5"),
    probe("https://api.modrinth.com/"),
    probe("https://github.com/Portal-Launcher/PortalLauncher/releases/latest/download/portal-latest.txt", {
      method: "HEAD",
      ok: (r) => r.status === 302 || r.status === 200,
    }),
    history(),
  ]);
  // Portal's service says which of its own parts did not answer: its database (accounts) or its live service (friends).
  const said = `${portal.body?.message ?? ""}`.toLowerCase();
  const accounts = portal.up ? state(portal) : said.includes("live service") ? "up" : "down";
  const friends = portal.up ? state(portal) : "down";
  const signIn = [microsoft, mojang].some((p) => !p.up) ? "down" : [microsoft, mojang].some((p) => state(p) === "slow") ? "slow" : "up";
  const body = {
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
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": `public, max-age=30, s-maxage=${KEEP}, stale-while-revalidate=${KEEP}`,
    },
  });
}
