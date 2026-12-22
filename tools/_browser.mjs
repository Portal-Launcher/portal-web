// Ends a browser that was started with a debugging port and a profile of its own. Edge starts itself again and the
// process that was spawned is gone at once, so killing that one closes nothing: the real browser is asked over its
// debugging connection, and what does not answer is found by its profile.
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { basename } from "node:path";
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)),
  ask = (port) =>
    fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(1500) })
      .then((r) => r.json())
      .catch(() => null);

export async function endBrowser({ browser, port, dir }) {
  // one that is still starting has no connection yet
  let at = await ask(port);
  for (let i = 0; i < 10 && !at; i++) {
    await wait(300);
    at = await ask(port);
  }
  if (at) {
    await new Promise((ok) => {
      const ws = new WebSocket(at.webSocketDebuggerUrl);
      ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Browser.close" }));
      ws.onclose = ws.onerror = ok;
      setTimeout(ok, 5000);
    });
    for (let i = 0; i < 30 && (await ask(port)); i++) await wait(300);
  }
  // its helpers go a moment after it does, and on a computer short of memory that can be most of a minute
  if (await remove(dir, 15)) return true;
  const name = basename(dir);
  if (process.platform === "win32")
    spawnSync("powershell", [
      "-NoProfile",
      "-Command",
      `Get-CimInstance Win32_Process | Where-Object { $_.Name -in 'msedge.exe','chrome.exe' -and $_.CommandLine -like '*${name}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`,
    ]);
  else spawnSync("pkill", ["-KILL", "-f", name]);
  browser.kill();
  return remove(dir, 60);
}

async function remove(dir, seconds) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end;) {
    await wait(300);
    try {
      rmSync(dir, { recursive: true, force: true });
      return true;
    } catch {} // a file in it is still in use
  }
  return false;
}
