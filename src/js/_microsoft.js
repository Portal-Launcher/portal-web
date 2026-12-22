import { Problem, shaped } from "./_api.js";

// One sign-in with Microsoft, step by step, without anything that shows on the page. `api` speaks to Portal's service,
// `here` to this site's own server. Three things can keep a person waiting, and each is told apart: Microsoft, who
// waits for them; this site's server; and Portal. Microsoft hands out its sign-in once, so what came of it, the proof,
// is kept and sent again for as long as Portal takes it.

// Portal's challenge is good for two minutes, and the proof signed with it as long: a new one is asked for after one
// minute, and a proof is given up a little before it would be turned away.
const FRESH = 60_000;
const GOOD = 110_000;
// worth asking again: no answer, too busy, or something wrong at their end
const passing = (e) => e.status === 0 || e.status === 429 || e.status >= 500;

export function microsoftSignIn({ api, here, now = Date.now }) {
  let ms = null,
    challenge = "",
    since = 0,
    proof = null;
  const ask = async () => {
    const at = now();
    challenge = shaped(await api("/auth/challenge", { method: "POST" }), "challenge:text").challenge;
    since = at;
  };
  return {
    // Portal has to answer before a code is shown: nobody types one that leads nowhere.
    async start() {
      const [code] = await Promise.all([here("/api/microsoft/start"), ask()]);
      return (ms = shaped(code, "code:text", "device:text", "expires:number"));
    },
    // Whom it waits for now: "microsoft", "busy" (this site's server), "portal", or nobody: "done", or "left" when
    // `current` says the person has gone on to something else. Throws the Problem that ends this sign-in.
    async step({ current = () => true, signing = () => {} } = {}) {
      if (!proof) {
        if (now() >= ms.expires) throw new Problem(410, "code_gone", "The Microsoft code ran out. Get a new one and try again.");
        if (now() - since > FRESH) {
          try {
            await ask();
          } catch (e) {
            if (passing(e)) return "portal";
            throw e;
          }
          if (!current()) return "left";
        }
        let r;
        try {
          r = await here("/api/microsoft/finish", { device: ms.device, challenge });
        } catch (e) {
          // anything else is said at once, because Microsoft hands out its sign-in only once
          if (e.status === 0 || e.status === 429 || e.status === 503) return "busy";
          throw e;
        }
        if (!current()) return "left";
        if (r.waiting) return "microsoft";
        proof = shaped(r, "proof").proof;
        signing();
      }
      try {
        await api("/auth/web/proof", { method: "POST", body: proof });
        return "done";
      } catch (e) {
        if (passing(e) && now() - since < GOOD) return "portal";
        if (passing(e) || e.code === "old_challenge")
          throw new Problem(410, "proof_late", "Microsoft signed you in, but Portal didn't answer in time. Get a new code and try again.");
        throw e;
      }
    },
  };
}

// The heading over a refusal: what happened, not always that Portal is away.
export function titleOf(e) {
  if (e.status === 429) return "Too many tries";
  if (e.code === "no_account") return "No Portal account yet";
  if (e.code === "old_page") return "This page is out of date";
  if (e.code === "declined") return "Sign-in cancelled";
  if (["microsoft", "xbox", "minecraft", "no_minecraft"].includes(e.code)) return "Microsoft sign-in didn't finish";
  if (e.status === 0 || e.status >= 500) return "Couldn't reach Portal";
  return "That didn't work";
}
