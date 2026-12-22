// The installer behind the Download button is the one site.config.mjs names. GitHub's own SHA-256 of the file has to be
// the same. A build that goes live does not go on when it is another file; one that cannot ask says so.
export async function installerSound({ repo, installer }, live, ask = fetch) {
  let digest;
  try {
    const r = await ask(`https://api.github.com/repos/${repo}/releases/tags/installer`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(r.status);
    digest = (await r.json()).assets?.find((a) => a.name === installer.name)?.digest ?? "none";
  } catch (e) {
    console.warn(`installer: GitHub could not be asked for its checksum (${e.message ?? e})`);
    return;
  }
  if (digest === "sha256:" + installer.sha256) return;
  const m = `The installer on GitHub (${digest}) is not the one in site.config.mjs (sha256:${installer.sha256}). If it was changed on purpose, change it there too; if not, somebody else did.`;
  if (live) throw new Error(m);
  console.warn(m);
}
