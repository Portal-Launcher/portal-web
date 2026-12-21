// Signing in to Portal with Microsoft, on the website's own server, the way the launcher does it on a PC.
//
// Minecraft's services turn away calls from Cloudflare's servers, where Portal's account service runs, so this step
// runs here instead. It signs in to Microsoft with the code the person types at microsoft.com/link, turns that into a
// Minecraft sign-in (Xbox Live, then Minecraft's services), asks Mojang for the player's signing key, and signs Portal's
// challenge with it, as launcher/portalaccount does. Portal's service checks that signature itself. The launcher
// sign-in this makes is used for one thing, the one-minute link that signs a browser in (as "Open the website" does in
// the launcher), and is then signed out.
//
// Nothing here is kept. The Microsoft, Xbox and Minecraft sign-ins and the key live for one request, are never written
// anywhere, and are never sent back to the browser.
import { createPrivateKey, sign as rsaSign } from "node:crypto";

// The Microsoft app the launcher signs in with (Launcher_MSA_CLIENT_ID in the launcher's CMakeLists.txt).
const CLIENT_ID = process.env.PORTAL_MICROSOFT_CLIENT_ID || "c36a9fb6-4f2a-41ff-90bd-ae7cc92031eb";
const SERVICE = (process.env.PORTAL_API || "https://api.portallauncher.com/v1").replace(/\/$/, "");
// The name the service goes by in sign-ins (Launcher_PORTAL_API_AUDIENCE). Nothing is signed for any other.
const AUDIENCE = process.env.PORTAL_API_AUDIENCE || "api.portallauncher.com";
const MS = "https://login.microsoftonline.com/consumers/oauth2/v2.0";
// Only the website's own pages may start or finish a sign-in here.
const ORIGINS = (process.env.PORTAL_ORIGINS || "https://portallauncher.com,https://www.portallauncher.com").split(",").map((o) => o.trim());

export class Stop extends Error {
  constructor(status, error, message) {
    super(message);
    this.status = status;
    this.error = error;
  }
}

// Every call here goes to Microsoft, Xbox, Minecraft or Portal, follows no redirect, and gives up after 12 seconds.
async function call(url, { method = "POST", form, json, token, headers = {} } = {}) {
  const r = await fetch(url, {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(12000),
    headers: {
      accept: "application/json",
      ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      ...(json ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: form ? new URLSearchParams(form) : json ? JSON.stringify(json) : undefined,
  });
  const text = await r.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {}
  return { status: r.status, ok: r.ok, body: body && typeof body === "object" ? body : {} };
}
// a step that failed, written to the function's own log: which step and what it answered, never a sign-in
const said = (step, r) =>
  console.warn(
    `microsoft sign-in: ${step} answered ${r.status}${r.body?.XErr ? ` XErr ${r.body.XErr}` : ""}${r.body?.error ? ` ${r.body.error}` : ""}`,
  );

// ---- Microsoft's code, typed at microsoft.com/link

export async function startCode() {
  const r = await call(`${MS}/devicecode`, { form: { client_id: CLIENT_ID, scope: "XboxLive.signin" } });
  const { user_code, device_code, expires_in, interval } = r.body;
  if (!r.ok || typeof user_code !== "string" || typeof device_code !== "string") {
    said("devicecode", r);
    throw new Stop(502, "microsoft", "Microsoft didn't hand out a code. Try again in a moment.");
  }
  return {
    code: user_code,
    device: device_code,
    expires: Date.now() + Math.min(Number(expires_in) || 900, 900) * 1000,
    interval: Number(interval) || 5,
  };
}

// null while Microsoft is still waiting for the person; their Microsoft sign-in once they have signed in there.
export async function microsoftSignIn(device) {
  const r = await call(`${MS}/token`, {
    form: { client_id: CLIENT_ID, grant_type: "urn:ietf:params:oauth:grant-type:device_code", device_code: device },
  });
  if (r.ok && typeof r.body.access_token === "string") return r.body.access_token;
  const e = r.body.error;
  if (e === "authorization_pending" || e === "slow_down") return null;
  if (e === "expired_token" || e === "bad_verification_code")
    throw new Stop(410, "code_gone", "The Microsoft code ran out. Get a new one and try again.");
  if (e === "authorization_declined" || e === "access_denied") throw new Stop(403, "declined", "The sign-in was cancelled at Microsoft.");
  said("token", r);
  // a code Microsoft already handed a sign-in for, to an earlier try that then failed
  if (e === "invalid_grant") throw new Stop(410, "code_used", "That code was already used. Get a new one and try again.");
  throw new Stop(502, "microsoft", "Microsoft didn't finish the sign-in. Try again.");
}

// ---- Microsoft to Minecraft, as launcher/minecraft/auth/steps does it

export async function minecraftSignIn(microsoft) {
  const xbox = { "x-xbl-contract-version": "1" };
  const user = await call("https://user.auth.xboxlive.com/user/authenticate", {
    json: {
      Properties: { AuthMethod: "RPS", SiteName: "user.auth.xboxlive.com", RpsTicket: `d=${microsoft}` },
      RelyingParty: "http://auth.xboxlive.com",
      TokenType: "JWT",
    },
    headers: xbox,
  });
  if (!user.ok || typeof user.body.Token !== "string") {
    said("xbox user", user);
    throw new Stop(502, "xbox", "Xbox Live didn't take the sign-in. Try again in a moment.");
  }
  const xsts = await call("https://xsts.auth.xboxlive.com/xsts/authorize", {
    json: {
      Properties: { SandboxId: "RETAIL", UserTokens: [user.body.Token] },
      RelyingParty: "rp://api.minecraftservices.com/",
      TokenType: "JWT",
    },
    headers: xbox,
  });
  if (!xsts.ok || typeof xsts.body.Token !== "string") {
    said("xsts", xsts);
    // Xbox's own reasons for the accounts it turns away
    const why = {
      2148916233: "This Microsoft account has no Xbox profile yet. Sign in once at minecraft.net, then try again.",
      2148916235: "Xbox Live isn't available where this Microsoft account is registered.",
      2148916238: "This is a child's account. An adult needs to add it to a Microsoft family first.",
    }[Number(xsts.body.XErr)];
    throw new Stop(403, "xbox", why ?? "Xbox Live didn't take the sign-in. Try again in a moment.");
  }
  const uhs = xsts.body.DisplayClaims?.xui?.[0]?.uhs;
  const mc = await call("https://api.minecraftservices.com/launcher/login", {
    json: { xtoken: `XBL3.0 x=${uhs};${xsts.body.Token}`, platform: "PC_LAUNCHER" },
  });
  if (!mc.ok || typeof mc.body.access_token !== "string") {
    said("minecraft login", mc);
    throw new Stop(502, "minecraft", "Minecraft's services didn't answer. Try again in a moment.");
  }
  const profile = await call("https://api.minecraftservices.com/minecraft/profile", { method: "GET", token: mc.body.access_token });
  if (profile.status === 404)
    throw new Stop(
      403,
      "no_minecraft",
      "This Microsoft account doesn't own Minecraft: Java Edition. Sign in with the account you play with.",
    );
  if (!profile.ok || typeof profile.body.id !== "string") {
    said("minecraft profile", profile);
    throw new Stop(502, "minecraft", "Minecraft's services didn't answer. Try again in a moment.");
  }
  return { token: mc.body.access_token, id: profile.body.id.replace(/-/g, "").toLowerCase() };
}

// ---- Minecraft to Portal, as launcher/portalaccount/Service.cpp does it

// The PEM's base64, without its marks
const pemBody = (pem) => String(pem ?? "").replace(/-----[A-Z ]+-----|\s/g, "");

async function portalSignIn(minecraft) {
  const challenge = await call(`${SERVICE}/auth/challenge`);
  if (!challenge.ok || typeof challenge.body.challenge !== "string") {
    said("portal challenge", challenge);
    throw new Stop(502, "portal", "Portal's account service couldn't be reached. Try again in a moment.");
  }
  if (challenge.body.audience !== AUDIENCE) throw new Stop(502, "portal", "Portal's account service didn't identify itself correctly.");
  const [cert, profile] = await Promise.all([
    call("https://api.minecraftservices.com/player/certificates", { json: {}, token: minecraft.token }),
    call(`https://sessionserver.mojang.com/session/minecraft/profile/${minecraft.id}?unsigned=false`, { method: "GET" }),
  ]);
  const pair = cert.body.keyPair ?? {};
  const textures = (profile.body.properties ?? []).find((p) => p?.name === "textures");
  if (!cert.ok || !pair.privateKey || !cert.body.publicKeySignatureV2 || !textures) {
    said("player certificate", cert);
    said("player profile", profile);
    throw new Stop(502, "minecraft", "Minecraft's services answered with something Portal doesn't know. Try again in a moment.");
  }
  // Mojang labels the key "RSA PRIVATE KEY" and sends PKCS#8 inside, as the launcher notes; either is read
  const der = Buffer.from(pemBody(pair.privateKey), "base64");
  let key;
  try {
    key = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  } catch {
    key = createPrivateKey({ key: der, format: "der", type: "pkcs1" });
  }
  const text = `Portal Launcher sign-in\n${AUDIENCE}\n${challenge.body.challenge}\n${minecraft.id}`;
  const signature = rsaSign("sha256", Buffer.from(text, "utf8"), key).toString("base64");
  const r = await call(`${SERVICE}/auth/minecraft`, {
    json: {
      id: minecraft.id,
      device: "Website, signed in with Microsoft",
      challenge: challenge.body.challenge,
      signature,
      certificate: {
        publicKey: pemBody(pair.publicKey),
        expires: Date.parse(cert.body.expiresAt),
        signature: cert.body.publicKeySignatureV2,
      },
      profile: { value: textures.value, signature: textures.signature },
      // the website never makes an account: a player who has not been to Portal yet starts in the launcher
      returning: true,
    },
  });
  if (r.status === 410 || r.status === 404)
    throw new Stop(
      404,
      "no_account",
      "This Minecraft account has no Portal account yet. Sign in to Portal once in the launcher, then try again.",
    );
  if (!r.ok || typeof r.body.token !== "string") {
    said("portal sign-in", r);
    throw new Stop(r.status === 403 ? 403 : 502, "portal", r.body.message || "Portal's account service turned the sign-in away.");
  }
  return r.body.token;
}

// The one-minute link that signs a browser in, as "Open the website" asks for it in the launcher. The sign-in made
// for it is then signed out: the link stands on its own. A sign-out that fails leaves a sign-in nobody holds, which
// the person can see and end in their account, and which runs out by itself.
export async function websiteTicket(minecraft) {
  const portal = await portalSignIn(minecraft);
  try {
    const r = await call(`${SERVICE}/auth/web/ticket`, { json: {}, token: portal });
    const ticket = /#ticket=([\w.-]+)$/.exec(String(r.body.url ?? ""))?.[1];
    if (!r.ok || !ticket) {
      said("portal ticket", r);
      throw new Stop(502, "portal", r.body.message || "Portal's account service turned the sign-in away.");
    }
    return ticket;
  } finally {
    await call(`${SERVICE}/me/sessions/current`, { method: "DELETE", token: portal }).catch(() => {});
  }
}

// ---- answers

export const answer = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function read(request) {
  const origin = request.headers.get("origin");
  if (!origin || !(ORIGINS.includes(origin) || new URL(origin).host === new URL(request.url).host))
    throw new Stop(403, "origin", "That request didn't come from Portal's website.");
  const text = await request.text();
  if (text.length > 4096) throw new Stop(413, "too_big", "Too much was sent.");
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Stop(400, "bad_request", "That request couldn't be read.");
  }
}

export const failed = (e) => {
  if (e instanceof Stop) return answer(e.status, { error: e.error, message: e.message });
  console.warn(`microsoft sign-in: ${e?.name ?? "error"} ${e?.message ?? ""}`.slice(0, 300));
  return answer(502, { error: "error", message: "Something went wrong. Try again." });
};
