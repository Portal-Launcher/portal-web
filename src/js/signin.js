import { api, hint, hinted, me, shaped, signOut } from "./_api.js";
import { $, $$ } from "./_dom.js";

// A link from the launcher carries a one-use ticket after the #. Take it out of the address bar
// before anything else, so it is not left in the address bar or copied by accident. The browser's history may still
// keep the first address; a ticket works once and for one minute, so that copy is worthless.
const ticket = new URLSearchParams(location.hash.slice(1)).get("ticket");
// Where to go once signed in. Only this site's own signed-in pages, so the address cannot send anybody elsewhere.
const PLACES = ["/account", "/admin", "/stats"];
const asked = new URLSearchParams(location.search).get("next");
const next = PLACES.includes(asked) ? asked : "/account";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);

const show = (name) => {
  for (const s of $$("[data-state]")) s.hidden = s.dataset.state !== name;
  $(`[data-state="${name}"] h1`)?.setAttribute("tabindex", "-1");
  if (name !== "wait") $(`[data-state="${name}"] h1`)?.focus({ preventScroll: true });
};
const done = () => {
  hint("new");
  location.replace(next);
};
const down = (e) => {
  $("[data-down-title]").textContent = e.status === 429 ? "Too many tries" : "Couldn't reach Portal";
  $("[data-down-body]").textContent = e.message;
  show("down");
};
// a link from the launcher that arrives while this page is already open
addEventListener("hashchange", () => {
  if (new URLSearchParams(location.hash.slice(1)).has("ticket")) location.reload();
});
let poll = 0,
  tick = 0,
  nudge = null,
  round = 0,
  again = () => withCode();

function late(title, body) {
  $("[data-late-title]").textContent = title;
  $("[data-late-body]").textContent = body;
  show("late");
}
const stop = () => {
  clearTimeout(poll);
  clearInterval(tick);
  poll = 0;
  nudge = null;
};
// A phone puts this page to sleep while the person types the code somewhere else: ask the moment it is looked at again.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && nudge) nudge();
});

// A code that somebody types somewhere else, while this page asks every few seconds whether they have.
// `from` is the service's prefix for it: /auth/web for the launcher, /auth/web/microsoft for Microsoft.
async function waitFor({ from, state, code, left, who, ranOut }) {
  stop();
  // each code has its own round: an answer that arrives for an earlier code, after a switch, is dropped
  const mine = ++round;
  show("wait");
  let start;
  try {
    start = shaped(await api(`${from}/start`, { method: "POST" }), "code:text", "key:text", "expires:number");
  } catch (e) {
    if (mine === round) down(e);
    return;
  }
  if (mine !== round) return;
  // the key stays in this variable and nowhere else
  const { key, expires } = start;
  $(code).textContent = start.code;
  show(state);
  const line = $(left);
  const say = () => {
    const s = Math.max(0, Math.round((expires - Date.now()) / 1000));
    line.textContent =
      s > 60
        ? `Waiting for ${who}. The code works for ${Math.ceil(s / 60)} more minutes.`
        : `Waiting for ${who}. The code works for ${s} more seconds.`;
  };
  say();
  tick = setInterval(say, 1000);
  // the service may ask for a slower pace: Microsoft sets its own for its codes
  const pace = Math.min(10, Math.max(2, Number(start.interval) || 2)) * 1000;
  let asking = false;
  const ask = async () => {
    if (asking) return;
    asking = true;
    clearTimeout(poll);
    try {
      const r = await api(`${from}/finish`, { method: "POST", body: { key } });
      if (mine !== round) return;
      if (!r.waiting) {
        stop();
        return done();
      }
    } catch (e) {
      if (mine !== round) return;
      const passing = (e.status === 0 || e.status === 429 || e.status >= 500) && Date.now() < expires;
      if (!passing) {
        stop();
        if (e.status === 410 || Date.now() >= expires) return late("That code ran out", ranOut);
        return down(e);
      }
    } finally {
      asking = false;
    }
    if (mine === round) poll = setTimeout(ask, pace);
  };
  nudge = ask;
  poll = setTimeout(ask, pace);
}

function withCode() {
  again = withCode;
  return waitFor({
    from: "/auth/web",
    state: "code",
    code: "[data-code]",
    left: "[data-left]",
    who: "the launcher",
    ranOut: "A code works for five minutes. Get a new one and try again.",
  });
}
// Microsoft's own sign-in, done the way the launcher can do it without a browser: the service asks Microsoft for a
// code, the person types it at microsoft.com/link and signs in there, and the service hears from Microsoft which
// Minecraft player that is. Nothing from Microsoft passes through this page but the code itself.
function withMicrosoft() {
  again = withMicrosoft;
  return waitFor({
    from: "/auth/web/microsoft",
    state: "microsoft",
    code: "[data-ms-code]",
    left: "[data-ms-left]",
    who: "Microsoft",
    ranOut: "A Microsoft code works for fifteen minutes. Get a new one and try again.",
  });
}
const begin = () => (MICROSOFT ? show("choose") : withCode());

for (const b of $$("[data-again]")) b.addEventListener("click", () => again());
if (MICROSOFT) {
  for (const b of $$("[data-microsoft]")) b.addEventListener("click", withMicrosoft);
  for (const b of $$("[data-launcher]")) b.addEventListener("click", withCode);
  const copy = $("[data-ms-copy]");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("[data-ms-code]").textContent);
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = "Copy the code"), 2000);
    } catch {
      // no clipboard here: the code is selected, ready to copy by hand
      getSelection()?.selectAllChildren($("[data-ms-code]"));
    }
  });
}

if (ticket) {
  show("ticket");
  // somebody is signed in here already: say who, because a link changes whose account this browser is on
  let before = null;
  if (hinted())
    me().then(
      (who) => {
        if (!who) return;
        before = who;
        const p = $("[data-now]");
        p.textContent = `This browser is signed in as ${who.name}. Signing in with this link ends that sign-in and replaces it.`;
        p.hidden = false;
      },
      () => {},
    );
  $("[data-yes]").addEventListener(
    "click",
    async (e) => {
      e.currentTarget.disabled = true;
      // the sign-in being replaced is ended, not left alive behind the new one
      if (before) await signOut();
      try {
        await api("/auth/web/finish", { method: "POST", body: { ticket } });
        done();
      } catch (err) {
        if (err.status === 410)
          late("That link ran out", "A sign-in link works once, for one minute. You can sign in with a code instead.");
        else down(err);
      }
    },
    { once: true },
  );
} else {
  // already signed in? then there is nothing to do here
  // only a browser that has signed in before is asked who it is; any other goes straight to signing in
  if (hinted())
    me().then(
      (who) => (who ? done() : begin()),
      () => begin(),
    );
  else begin();
}
