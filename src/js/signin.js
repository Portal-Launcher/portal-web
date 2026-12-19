import { api, hint, hinted, me, shaped, signOut } from "./_api.js";
import { $, $$ } from "./_dom.js";

// A link from the launcher carries a one-use ticket after the #. Take it out of the address bar
// before anything else, so it is not left in the address bar or copied by accident. The browser's history may still
// keep the first address; a ticket works once and for one minute, so that copy is worthless.
const ticket = new URLSearchParams(location.hash.slice(1)).get("ticket");
if (location.hash) history.replaceState(null, "", location.pathname);

const show = (name) => {
  for (const s of $$("[data-state]")) s.hidden = s.dataset.state !== name;
  $(`[data-state="${name}"] h1`)?.setAttribute("tabindex", "-1");
  if (name !== "wait") $(`[data-state="${name}"] h1`)?.focus({ preventScroll: true });
};
const done = () => {
  hint("new");
  location.replace("/account");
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
  tick = 0;

function late(title, body) {
  $("[data-late-title]").textContent = title;
  $("[data-late-body]").textContent = body;
  show("late");
}

async function withCode() {
  clearTimeout(poll);
  clearInterval(tick);
  show("wait");
  let start;
  try {
    start = shaped(await api("/auth/web/start", { method: "POST" }), "code:text", "key:text", "expires:number");
  } catch (e) {
    return down(e);
  }
  // the key stays in this variable and nowhere else
  const { code, key, expires } = start;
  $("[data-code]").textContent = code;
  show("code");
  const left = $("[data-left]");
  tick = setInterval(() => {
    const s = Math.max(0, Math.round((expires - Date.now()) / 1000));
    left.textContent =
      s > 60
        ? `Waiting for the launcher. The code works for ${Math.ceil(s / 60)} more minutes.`
        : `Waiting for the launcher. The code works for ${s} more seconds.`;
  }, 1000);
  const ask = async () => {
    try {
      const r = await api("/auth/web/finish", { method: "POST", body: { key } });
      if (!r.waiting) {
        clearInterval(tick);
        return done();
      }
    } catch (e) {
      const passing = (e.status === 0 || e.status === 429 || e.status >= 500) && Date.now() < expires;
      if (!passing) {
        clearInterval(tick);
        if (e.status === 410 || Date.now() >= expires)
          return late("That code ran out", "A code works for five minutes. Get a new one and try again.");
        return down(e);
      }
    }
    poll = setTimeout(ask, 2000);
  };
  poll = setTimeout(ask, 2000);
}

for (const b of $$("[data-again]")) b.addEventListener("click", withCode);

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
  // only a browser that has signed in before is asked who it is; any other goes straight to a code
  if (hinted())
    me().then(
      (who) => (who ? done() : withCode()),
      () => withCode(),
    );
  else withCode();
}
