// A Portal account for the pictures: the real service (portal-api) running on this PC, with Marlow signed in and
// the site's made-up friends online and playing. The launcher then draws its friends from real answers.
//   node tools/capture/friends.mjs <portal-api repo> <folder for lab-account.txt>
// Leave it running while the pictures are taken; the minutes friends have played are the minutes it has been up,
// so start it early. Commands, one a line, appended to <folder>/lab-cmd.txt: "world novaa open|ask|none",
// "play juniper Cherry Valley SMP", "idle wren", "online wren", "offline dusk".
// Nothing leaves this PC and nothing is kept.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { me, people } from "./cast.mjs";

const [api, folder] = process.argv.slice(2, 4).map((p) => resolve(p));
const { API, call, live, player, signIn, sql, start, stop } = await import(pathToFileURL(join(api, "test", "kit.mjs")).href);
const games = {
  "Cherry Valley SMP": { name: "Cherry Valley SMP", minecraft: "1.21.1", loader: "fabric", loaderVersion: "0.16.14", pack: "" },
  "Cogs & Copper": { name: "Cogs & Copper", minecraft: "1.21.1", loader: "neoforge", loaderVersion: "21.1.172", pack: "" },
  Winterhold: { name: "Winterhold", minecraft: "1.20.1", loader: "forge", loaderVersion: "47.4.0", pack: "" },
};
await start();
const as = (who, method, path, body) => call(method, path, { as: who.token, body });
const you = player(me.name, me.id);
await signIn(you);
await as(you, "PATCH", "/me", { told: true });
const all = {};
const send = (who, message) => who.line?.ws.send(JSON.stringify(message));
for (const { id, name } of people) {
  const who = (all[name.toLowerCase()] = player(name, id));
  await signIn(who);
  await as(who, "PATCH", "/me", { told: true });
  await as(who, "POST", "/friends/requests", { name: me.name });
  if (name !== "Pim") await as(you, "POST", `/friends/requests/${id}/accept`);
}
async function on(who) {
  if (who.line) return;
  who.line = await live(who);
  setInterval(() => who.line?.ws.readyState === 1 && who.line.ws.send("ping"), 50_000);
}
const play = async (name, game, world) => {
  const who = all[name];
  await on(who);
  send(who, { t: "state", state: "playing", game: games[game] });
  if (world) send(who, { t: "world.open", audience: world });
};
// The order they arrive in, a few minutes apart, so no two have played for the same time.
const minutes = (n) => new Promise((done) => setTimeout(done, n * 60_000));
await on(all.juniper);
await on(all.wren);
await play("novaa", "Cherry Valley SMP", "friends");
writeFileSync(join(folder, "lab-account.txt"), `${you.id} ${you.name} ${you.token}\n${API}\n`);
const commands = join(folder, "lab-cmd.txt");
writeFileSync(commands, "");
console.log("ready", API);
minutes(Number(process.env.APART ?? 3))
  .then(() => play("kelpforest", "Cherry Valley SMP"))
  .then(() => minutes(Number(process.env.APART ?? 3)))
  .then(() => play("brickmason_", "Cogs & Copper", "friends"))
  .then(() => console.log("everybody is there"));

let seen = 0;
setInterval(async () => {
  if (!existsSync(commands)) return;
  const lines = readFileSync(commands, "utf8")
    .split("\n")
    .filter((line) => line.trim());
  while (seen < lines.length) {
    const line = lines[seen++].trim();
    console.log(">", line);
    const [verb, name, ...rest] = line.split(" "),
      who = all[(name ?? "").toLowerCase()];
    if (!who) continue;
    await on(who);
    if (verb === "play") play(name.toLowerCase(), rest.join(" "));
    else if (verb === "world")
      send(who, rest[0] === "none" ? { t: "world.close" } : { t: "world.open", audience: rest[0] === "open" ? "friends" : "ask" });
    else if (verb === "idle") send(who, { t: "state", state: "idle" });
    else if (verb === "online") (send(who, { t: "world.close" }), send(who, { t: "state", state: "open" }));
    else if (verb === "offline") (who.line.ws.close(), (who.line = null));
  }
}, 700);
void sql;
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop().finally(() => process.exit(0)));
