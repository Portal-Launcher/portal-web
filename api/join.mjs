// GET /join/<invite> (vercel.json sends it here): the invite page, with the pack's name in it.
//
// The name is put in on the server so that the link shows it wherever it is pasted: Discord, a text message and the
// browser tab all say "Join Cherry Valley SMP", not only the page once its script has run. The page itself is the
// site's own /join; this only fills it in. One look at Modrinth's invite per invite every five minutes at most, through
// Vercel's cache.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const CODE = /^[0-9A-Za-z]{1,64}$/;
const AGENT = "portallauncher.com invite page (https://portallauncher.com)";

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// A pack's name is whatever its owner typed: one line, no control characters, and short enough for a heading.
function tidy(name) {
  const plain = `${name ?? ""}`
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return [...plain].length > 60 ? `${[...plain].slice(0, 59).join("")}…` : plain;
}

// found (with the name), gone (the invite ran out or never was) or unknown (Modrinth could not be asked)
async function look(code) {
  try {
    const r = await fetch(`https://shared-instances.modrinth.com/v1/invites/${code}`, {
      signal: AbortSignal.timeout(5000),
      headers: { "user-agent": AGENT, accept: "application/json" },
    });
    if (r.status === 404 || r.status === 410 || r.status === 400) return { state: "gone" };
    if (!r.ok) return { state: "unknown" };
    const body = await r.json().catch(() => ({}));
    return { state: "found", name: tidy(body.instance_name) };
  } catch {
    return { state: "unknown" };
  }
}

// The built page travels with this function (vercel.json includeFiles). Asking the site for it is the way back, for a
// copy run without it; a preview behind Vercel's sign-in turns that away, and the visitor lands on the home page instead.
async function template(origin) {
  try {
    return await readFile(join(process.cwd(), "dist", "join.html"), "utf8");
  } catch {}
  const page = await fetch(new URL("/join", origin), { signal: AbortSignal.timeout(5000) }).catch(() => null);
  return page?.ok ? page.text() : null;
}

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  let html = await template(url.origin);
  if (!html) return Response.redirect(new URL("/", url.origin), 302);
  if (!CODE.test(code)) return new Response(html, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });

  const invite = await look(code);
  const name = invite.state === "found" && invite.name ? invite.name : "";
  const here = `${url.origin}/join/${code}`;
  if (name) {
    const title = esc(`Join ${name} in Portal Launcher`);
    const said = esc(`A friend shared the modpack ${name} with you. Open it in Portal Launcher, or get Portal first. It's free.`);
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${title}"`)
      .replace(/(<meta name="description" content=")[^"]*"/, `$1${said}"`)
      .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${said}"`)
      .replace(/(<span data-pack>)[^<]*(<\/span>)/, `$1${esc(name)}$2`);
  }
  if (invite.state === "gone") html = html.replace('data-state="open"', 'data-state="gone"');
  html = html
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${here}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${here}"`)
    .replace('href="portal://pack/"', `href="portal://pack/${code}"`)
    .replace('href="https://modrinth.com/share/"', `href="https://modrinth.com/share/${code}"`);
  return new Response(html, {
    status: invite.state === "gone" ? 410 : 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": `public, max-age=0, s-maxage=${invite.state === "found" ? 300 : 60}, stale-while-revalidate=60`,
    },
  });
}
