import { createHash } from "node:crypto";

// The installer behind the Download button is the one site.config.mjs names: the file people get is fetched from the
// address they get it from, and its SHA-256 has to be that one. A build that goes live stops when it is another file,
// and also when it cannot be fetched, because then nobody knows. The site that is up stays up meanwhile.
export async function installerSound({ repo, installer }, live, ask = fetch, pause = 3000) {
  const url = `https://github.com/${repo}/releases/download/installer/${installer.name}`;
  let found,
    why = "";
  for (let i = 0; i < 3 && !found; i++) {
    if (i) await new Promise((go) => setTimeout(go, pause * i));
    try {
      const r = await ask(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`GitHub answers ${r.status}`);
      found = createHash("sha256")
        .update(Buffer.from(await r.arrayBuffer()))
        .digest("hex");
    } catch (e) {
      why = e.message ?? String(e);
    }
  }
  if (found === installer.sha256) return;
  const m = found
    ? `The installer on GitHub (sha256:${found}) is not the one in site.config.mjs (sha256:${installer.sha256}). If it was changed on purpose, change it there too; if not, somebody else did.`
    : `The installer could not be fetched from ${url} to check it (${why}). Build again once GitHub answers.`;
  if (live) throw new Error(m);
  console.warn(m);
}
