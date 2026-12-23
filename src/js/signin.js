import { Problem, api, hint, hinted, me, shaped, signOut } from "./_api.js";
import { $, $$ } from "./_dom.js";
import { microsoftSignIn, titleOf } from "./_microsoft.js";

// A link from the launcher carries a one-use ticket after the #. Take it out of the address bar
// before anything else, so it is not left in the address bar or copied by accident. The browser's history may still
// keep the first address; a ticket works once and for one minute, so that copy is worthless.
const ticket = new URLSearchParams(location.hash.slice(1)).get("ticket");
// Where to go once signed in. Only this site's own signed-in pages, so the address cannot send anybody elsewhere.
const PLACES = ["/account", "/admin", ...(YEAR ? ["/stats"] : [])];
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
  let after = "";
  try {
    after = sessionStorage.getItem("portal-after") ?? "";
    sessionStorage.removeItem("portal-after");
  } catch {}
  location.replace(next === "/account" && /^#(person\/[0-9a-f]{32}(\/[a-z]+)?|collection\/[\w-]{1,40})$/.test(after) ? next + after : next);
};
const down = (e) => {
  $("[data-down-title]").textContent = titleOf(e);
  $("[data-down-body]").textContent = e.message;
  // a page from before the site changed cannot do it, however often it tries
  const old = e.code === "old_page";
  $("[data-down-again]").textContent = old ? "Reload the page" : "Try again";
  if (old) again = () => location.reload();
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
  // the service may ask for a slower pace: Microsoft sets its own for its codes. Every 3 seconds while the page is
  // in front, every 10 while it is not: the code is typed in the launcher, and coming back asks at once.
  const pace = Math.min(10, Math.max(3, Number(start.interval) || 3)) * 1000;
  const next = () => (document.hidden ? Math.max(pace, 10_000) : pace);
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
    if (mine === round) poll = setTimeout(ask, next());
  };
  nudge = ask;
  poll = setTimeout(ask, next());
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
// This site's own server, for the Microsoft sign-in (api/ in this repository). Answers as Portal's service does.
async function here(path, body) {
  let r;
  try {
    r = await fetch(path, {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
  } catch {
    throw new Problem(0, "offline", "Portal can't be reached right now. Check your connection and try again.");
  }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Problem(r.status, data?.error ?? "error", data?.message ?? "Something went wrong. Try again.");
  return Object.assign(data ?? {}, { waiting: r.status === 202 });
}

// Signing in with Microsoft, the way the launcher does. The person types Microsoft's code at microsoft.com/link and
// signs in there. This site's server then proves to Portal whose Minecraft account it is, by signing the challenge this
// page asked Portal for, and this page trades that proof for its sign-in (_microsoft.js). Nothing from Microsoft reaches
// this page but the code itself.
async function withMicrosoft() {
  again = withMicrosoft;
  stop();
  const mine = ++round;
  show("wait");
  const signIn = microsoftSignIn({ api, here });
  let ms;
  try {
    ms = await signIn.start();
  } catch (e) {
    if (mine === round) down(e);
    return;
  }
  if (mine !== round) return;
  $("[data-ms-code]").textContent = ms.code;
  show("microsoft");
  const line = $("[data-ms-left]");
  let on = "microsoft",
    signing = false;
  const say = () => {
    const s = Math.max(0, Math.round((ms.expires - Date.now()) / 1000));
    line.textContent = signing
      ? on === "portal"
        ? "Microsoft signed you in. Portal isn't answering yet, so this page keeps trying."
        : "Signing you in"
      : on === "portal"
        ? "Portal isn't answering right now. This page keeps trying, and your code stays good."
        : `Waiting for Microsoft. The code works for ${s > 60 ? `${Math.ceil(s / 60)} more minutes` : `${s} more seconds`}.`;
  };
  say();
  tick = setInterval(say, 1000);
  const pace = Math.min(15, Math.max(3, Number(ms.interval) || 5)) * 1000;
  let asking = false;
  const ask = async () => {
    if (asking) return;
    asking = true;
    clearTimeout(poll);
    try {
      on = await signIn.step({ current: () => mine === round, signing: () => ((signing = true), (on = ""), say()) });
      if (mine !== round) return;
      if (on === "done") {
        stop();
        return done();
      }
      say();
    } catch (e) {
      if (mine !== round) return;
      stop();
      if (e.code === "code_gone")
        return late("That code ran out", "A Microsoft code works for fifteen minutes. Get a new one and try again.");
      if (e.code === "code_used") return late("That code was already used", "Get a new one and try again.");
      if (e.code === "proof_late") return late("Portal didn't answer in time", e.message);
      return down(e);
    } finally {
      asking = false;
    }
    poll = setTimeout(ask, pace);
  };
  nudge = ask;
  poll = setTimeout(ask, pace);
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

// Whose account a ticket signs in to: its fourth part, signed with the rest of it by Portal, so a link cannot say
// one name and sign in to another. "" for a link from before links said so.
function owner(t) {
  const parts = t.split(".");
  if (parts.length !== 5) return "";
  try {
    const bytes = Uint8Array.from(atob(parts[3].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const name = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return /^\w{1,16}$/.test(name) ? name : "";
  } catch {
    return "";
  }
}

if (ticket) {
  const name = owner(ticket);
  // Somebody is signed in here already: a link changes whose account this browser is on, so that is known before the
  // question is asked. An answer that takes longer than two seconds is not waited for.
  let before = null;
  if (hinted()) {
    const known = me().then(
      (who) => (before = who),
      () => null,
    );
    await Promise.race([known, new Promise((go) => setTimeout(go, 2000))]);
  }
  if (name) {
    $("[data-ticket-title]").textContent = `Sign in as ${name}?`;
    $("[data-ticket-who]").textContent =
      `This signs this browser in to ${name}'s Portal account. Go on only if that is you and you just pressed the button in Portal. If somebody sent you this link, choose Not now: they could see what you do here.`;
    $("[data-yes]").textContent = `Sign in as ${name}`;
  }
  if (before && before.id === ticket.split(".")[0]) {
    $("[data-ticket-title]").textContent = `You're already signed in as ${before.name}`;
    $("[data-ticket-who]").textContent = "This link is for the account this browser is on, so there is nothing left to do.";
    $("[data-yes]").textContent = "Continue";
    $("[data-no]").hidden = true;
  } else if (before) {
    const p = $("[data-now]");
    p.textContent = `This browser is signed in as ${before.name} now. Going on ends that sign-in.`;
    p.hidden = false;
  }
  show("ticket");
  $("[data-yes]").addEventListener(
    "click",
    async (e) => {
      e.currentTarget.disabled = true;
      if (before && before.id === ticket.split(".")[0]) return done();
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
