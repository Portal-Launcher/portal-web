// GET /<number> and /<number>/<name> (vercel.json sends them here): somebody's profile, or the page that says there is
// nothing here when nobody has that number.
//
// A profile is shown by the account page itself, to whoever is signed in, and nobody else is told whose it is: from here a
// link says no more than /player/<id> does. Portal's account service is asked one thing, whether somebody has the number,
// so that an address that leads nowhere answers 404 to people and search engines alike. While the service does not answer
// the page is sent all the same, and asks for itself.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const SERVICE = (process.env.PORTAL_API || "https://api.portallauncher.com/v1").replace(/\/$/, "");
const AGENT = "portallauncher.com profile links (https://portallauncher.com)";
const SITE = "https://portallauncher.com";
// where the build put the pages: OUT is a second one beside it, on somebody's own PC (build.mjs)
const BUILT = join(process.cwd(), process.env.OUT ?? "dist");
const NUMBER = /^(0|[1-9]\d{0,8})$/;

/** false once the service says that nobody has it. A service from before numbers says that of every one. */
async function given(number) {
  try {
    const r = await fetch(`${SERVICE}/numbers/${number}`, {
      signal: AbortSignal.timeout(3000),
      headers: { "user-agent": AGENT, accept: "application/json" },
    });
    return r.status !== 404;
  } catch {
    return true;
  }
}

/** Where the visitor's language has its pages, "de" or "" for English, by the rules the other pages go by (tools/_i18n.mjs). */
async function folder(url, headers) {
  let all;
  try {
    all = JSON.parse(await readFile(join(process.cwd(), "i18n", "languages.json"), "utf8")).languages.filter((l) => l.web);
  } catch {
    return "";
  }
  const of = (code) => all.find((l) => l.code === code)?.path,
    chosen = of(url.searchParams.get("lang")) ?? of(/(?:^|;\s*)lang=(\w+)/.exec(headers.get("cookie") ?? "")?.[1]);
  if (chosen !== undefined) return chosen;
  // the first language the browser asks for, in the script it is written in: Traditional Chinese is not sent to Simplified
  const written = (tag) => {
    const { language, script } = new Intl.Locale(tag).maximize();
    return `${language}-${script}`;
  };
  try {
    const first = written((headers.get("accept-language") ?? "").split(/[,;]/)[0].trim());
    return all.find((l) => written(l.bcp47) === first)?.path ?? "";
  } catch {
    // none, or not a language's name
    return "";
  }
}

const page = (...at) => readFile(join(BUILT, ...at), "utf8").catch(() => null);

export async function GET(request) {
  const url = new URL(request.url),
    number = url.searchParams.get("number") ?? "",
    headers = {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
      vary: "Accept-Language, Cookie",
    };
  if (NUMBER.test(number)) {
    const [there, at] = await Promise.all([given(number), folder(url, request.headers)]),
      // a site built without accounts has no such page, and no profiles
      html = there ? ((await page(at, "account.html")) ?? (await page("account.html"))) : null;
    if (html) {
      const here = `${SITE}/${number}`;
      return new Response(
        html
          .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${here}"`)
          .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${here}"`),
        { headers },
      );
    }
  }
  return new Response((await page("404.html")) ?? "There is no page here.", { status: 404, headers });
}
