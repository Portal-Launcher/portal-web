// The browser's side of a passkey: turns what the service asks into the browser's own question, and the answer
// into what the service checks (src/keys.ts in portal-api). Nothing here decides anything.
import { api } from "./_api.js";

const text = (buffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
const bytes = (value) => Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));

export const canPasskey = () => typeof PublicKeyCredential === "function" && !!navigator.credentials;

// What the browser says when it did not work out, in words that lead somewhere.
const reason = (e) => {
  if (e?.name === "NotAllowedError" || e?.name === "AbortError")
    return new Error("The passkey was not confirmed. Try again when you are ready.");
  if (e?.name === "InvalidStateError") return new Error("This device has a passkey for the admin page already.");
  if (e?.name === "SecurityError") return new Error("Passkeys only work on portallauncher.com.");
  if (e?.name === "NotSupportedError") return new Error("This device cannot make a passkey Portal can use. Try your phone or another PC.");
  return e;
};
const asked = async (run) => {
  try {
    return await run();
  } catch (e) {
    throw reason(e);
  }
};

/** Shows a passkey this admin has. Answers the door's new state. */
export async function showPasskey() {
  const q = await api("/admin/door/ask", { method: "POST", body: { for: "check" } });
  const got = await asked(() =>
    navigator.credentials.get({
      publicKey: {
        challenge: bytes(q.challenge),
        rpId: q.site,
        userVerification: "required",
        timeout: 240_000,
        allowCredentials: q.keys.map((id) => ({ type: "public-key", id: bytes(id) })),
      },
    }),
  );
  return api("/admin/door/check", {
    method: "POST",
    body: {
      id: text(got.rawId),
      clientData: text(got.response.clientDataJSON),
      authenticatorData: text(got.response.authenticatorData),
      signature: text(got.response.signature),
    },
  });
}

/** Makes a new passkey on this device. `code` is the one-time code; `alone` drops the ones there were. */
export async function addPasskey({ person, name, code, alone = false }) {
  const q = await api("/admin/door/ask", { method: "POST", body: { for: "add", ...(code ? { code } : {}) } });
  const made = await asked(() =>
    navigator.credentials.create({
      publicKey: {
        challenge: bytes(q.challenge),
        rp: { id: q.site, name: "Portal Launcher" },
        user: { id: bytes(q.person), name: person, displayName: `${person} (admin)` },
        pubKeyCredParams: q.algorithms.map((alg) => ({ type: "public-key", alg })),
        authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
        attestation: "none",
        timeout: 240_000,
        excludeCredentials: alone ? [] : q.keys.map((id) => ({ type: "public-key", id: bytes(id) })),
      },
    }),
  );
  const key = made.response.getPublicKey?.();
  if (!key) throw new Error("This browser cannot hand over that kind of passkey. Try your phone or another browser.");
  return api("/admin/door/keys", {
    method: "POST",
    body: {
      name,
      alone,
      id: text(made.rawId),
      publicKey: text(key),
      algorithm: made.response.getPublicKeyAlgorithm(),
      clientData: text(made.response.clientDataJSON),
      authenticatorData: text(made.response.getAuthenticatorData()),
    },
  });
}
