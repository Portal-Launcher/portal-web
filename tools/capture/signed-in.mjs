// Marlow signed in, without the whole service: the few answers the launcher waits for when it opens, from made-up data.
// For a PC with no memory to spare; friends.mjs is the real service. Use it with the driver's recorded friends (steps.mjs).
//   node tools/capture/signed-in.mjs <folder for lab-account.txt> [port]
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { me, people } from "./cast.mjs";

const folder = resolve(process.argv[2]),
  port = Number(process.argv[3] ?? 8894),
  day = 86400_000;
const account = {
  id: me.id,
  name: me.name,
  session: "capture",
  prefs: { requests: "everyone", presence: "friends", stats: true, statsChosen: true, help: true, names: true, told: true },
  links: [],
  card: Date.now(),
  badgeNews: false,
  admin: false,
  pc: "",
  reads: 0,
};
const list = {
  friends: people
    .filter((p) => p.name !== "Pim")
    .map((p, i) => ({ id: p.id, name: p.name, friendsSince: Date.now() - (200 + i * 9) * day, confirmed: true, state: "offline" })),
  incoming: [],
  incomingNext: null,
  outgoing: [],
  blocked: [],
  imported: [],
  turnedDown: [],
  compares: [],
  invites: [],
};
const answers = {
  "/me": account,
  "/friends": list,
  "/friends/requests": { incoming: [], next: null },
  "/me/sessions": { sessions: [] },
  "/status": { ok: true },
};
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://127.0.0.1").pathname.replace(/^\/v1/, "");
  const body = request.method === "GET" ? answers[path] : path === "/me" ? { prefs: account.prefs } : null;
  if (process.env.TALK) console.log(request.method, path, body ? "" : "404");
  request.resume();
  response.writeHead(body ? 200 : 404, { "content-type": "application/json" });
  response.end(JSON.stringify(body ?? { error: { code: "not_found", message: "Not here." } }));
});
// The live line: hello, then a pong for each ping.
server.on("upgrade", (request, socket) => {
  const key = createHash("sha1")
    .update(request.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\n\r\n`);
  const say = (text) => {
    const body = Buffer.from(text),
      head = body.length < 126 ? Buffer.from([0x81, body.length]) : Buffer.from([0x81, 126, body.length >> 8, body.length & 255]);
    socket.write(Buffer.concat([head, body]));
  };
  say(JSON.stringify({ t: "hello", min: null, me: account, statsAgent: false, keeps: true, packs: true, social: true, ...list }));
  socket.on("data", () => say("pong"));
  socket.on("error", () => {});
});
server.listen(port, "127.0.0.1", () => {
  writeFileSync(join(folder, "lab-account.txt"), `${me.id} ${me.name} capture-only\nhttp://127.0.0.1:${port}/v1\n`);
  console.log("signed in at", port);
});
