// Calls to Portal's account service. The sign-in is a cookie that scripts cannot read; nothing
// about it is ever put in storage. The only note kept is "this browser has signed in before",
// so that other pages know whether asking who you are is worth a request.
import { at, t } from "./_say.js";
import { kept } from "./_number.js";

export class Problem extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
const unread = () => new Problem(502, "bad_answer", t("acc.err.badAnswer"));
/**
 * What an answer that is a refusal says. The service speaks English to every page and launcher, so in another language
 * its words are looked up (_answers.js), which is fetched only once there is something to say.
 */
export async function refused(status, data) {
  const code = data?.error ?? "error";
  let words = data?.message ?? t("acc.c.wrong");
  if (LANG !== "en" && data?.message)
    if (code === "signed_out") words = t("acc.err.signIn");
    else
      try {
        words = (await import("./_answers.js")).inWords(code, words);
      } catch {
        // it could not be fetched: English says more than nothing
      }
  return new Problem(status, code, words);
}
export const unreached = () => new Problem(0, "offline", t("acc.err.offline"));
// Checks that an answer has what the page is about to use: "name" (anything), "name:list", "name:text", "name:number".
export function shaped(o, ...keys) {
  for (const k of keys) {
    const [name, kind] = k.split(":"),
      v = o?.[name];
    if (kind === "list" ? !Array.isArray(v) : kind === "text" ? typeof v !== "string" : kind === "number" ? !Number.isFinite(v) : v == null)
      throw unread();
  }
  return o;
}
const HINT = "portal-in";
export const hinted = () => {
  try {
    return !!localStorage.getItem(HINT);
  } catch {
    return false;
  }
};
// The note is a new value at every sign-in ("new"), so that other tabs hear that the account
// behind the cookie may no longer be the one they are showing. It says nothing about who signed in.
export const hint = (on) => {
  try {
    if (!on) localStorage.removeItem(HINT);
    else if (on === "new" || !localStorage.getItem(HINT))
      localStorage.setItem(HINT, Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  } catch {}
};

// The account a guarded page loaded. Every change it sends is checked against it first: the cookie
// belongs to the browser, not the tab, so somebody signing in elsewhere must not turn this page's
// buttons into buttons on their account.
let bound = null;
const moved = () => {
  location.reload();
  return new Promise(() => {});
};
export async function api(path, opts = {}) {
  if (bound && (opts.method ?? "GET") !== "GET") {
    const now = await call("/me");
    if (now.id !== bound) return moved();
  }
  return call(path, opts);
}
async function call(path, { method = "GET", body } = {}) {
  let r, text;
  // a picture goes as it is, everything else as JSON
  const file = body instanceof Blob;
  // a call that gets no answer in twelve seconds counts as not reached, so no page waits forever. One that broke off
  // halfway counts the same: it is not an empty answer.
  try {
    r = await fetch(API + path, {
      method,
      credentials: "include",
      signal: AbortSignal.timeout(12000),
      headers: body === undefined ? {} : { "content-type": file ? body.type : "application/json" },
      body: body === undefined || file ? body : JSON.stringify(body),
    });
    text = await r.text();
  } catch {
    throw unreached();
  }
  // An answer that is not the service's own (a sign-in page from a hotel's network, a host's error page)
  // is a failure, however cheerful its status.
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
  }
  if (r.ok && (data === undefined || (data !== null && (typeof data !== "object" || Array.isArray(data))))) throw unread();
  if (!r.ok) {
    if (r.status === 401 && data?.error !== "sign_in_again") {
      hint(false);
      dispatchEvent(new Event("portal-out"));
    }
    throw await refused(r.status, data);
  }
  return Object.assign(data ?? {}, { waiting: r.status === 202 });
}
// Who is signed in, or null. Sends people who are not to /signin when `must` is set.
let asked;
export function me(must = false, fresh = false) {
  if (fresh) asked = undefined;
  asked ??= api("/me").then((who) => {
    shaped(who, "id:text", "name:text", "prefs", "links:list");
    hint(true);
    dispatchEvent(new CustomEvent("portal-me", { detail: who }));
    return who;
  });
  if (must) {
    guard(() => location.replace(at("/signin")));
    asked.then(
      (who) => {
        bound = who.id;
      },
      () => {},
    );
  }
  return asked.catch((e) => {
    if (e.status === 401 && must) {
      keepPlace();
      location.replace(at("/signin"));
      return new Promise(() => {});
    }
    if (e.status === 401) return null;
    throw e;
  });
}
/** Somebody sent them the address of a profile, and they sign in first: it opens after (signin.js). For this tab only. */
function keepPlace() {
  const place =
    (location.pathname === "/account" || location.pathname === at("/account")) && LATER.test(location.hash)
      ? location.hash
      : kept(location.pathname, location.hash);
  if (place)
    try {
      sessionStorage.setItem("portal-after", place);
    } catch {}
}
const LATER = /^#(person\/[0-9a-f]{32}(\/[a-z]+)?|collection\/[\w-]{1,40})$/;
/** Where to go once signed in: the place that was kept, if it is a profile or a collection on this site, or `next`. */
export function afterSignIn(next) {
  let after = "";
  try {
    after = sessionStorage.getItem("portal-after") ?? "";
    sessionStorage.removeItem("portal-after");
  } catch {}
  if (next !== "/account") return at(next);
  const [path, hash] = after.split(/(?=#)/);
  return LATER.test(after) ? at(next) + after : kept(path, hash) || at(next);
}
// A page that shows somebody's account must stop showing it the moment they are signed out:
// by any call that answers "signed out", by signing out in another tab, or when the browser
// brings the page back from its memory of an earlier visit.
let guarded = false;
export function guard(leave) {
  if (guarded) return;
  guarded = true;
  const out = () => {
    document.querySelector("main")?.replaceChildren();
    leave();
  };
  addEventListener("portal-out", out);
  addEventListener("storage", (e) => {
    if (e.key !== HINT) return;
    if (e.newValue === null) out();
    else if (e.newValue !== e.oldValue) location.reload();
  });
  // and it asks again whose sign-in this is whenever it is looked at again: a page left in front learns of a
  // sign-out elsewhere from its next call, so it does not ask on a timer too
  let last = Date.now();
  const check = async () => {
    if (document.hidden || !bound || Date.now() - last < 5000) return;
    last = Date.now();
    try {
      if ((await call("/me")).id !== bound) location.reload();
    } catch {}
  };
  addEventListener("focus", check);
  document.addEventListener("visibilitychange", check);
  addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
}
// Ends this browser's sign-in. False when the service could not be told, in which case the
// browser is still signed in and must not pretend otherwise.
export async function signOut() {
  for (let i = 0; i < 2; i++) {
    try {
      await api("/me/sessions/current", { method: "DELETE" });
      hint(false);
      return true;
    } catch (e) {
      if (e.status === 401) {
        hint(false);
        return true;
      }
    }
  }
  return false;
}
