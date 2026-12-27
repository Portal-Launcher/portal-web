// The address of a profile: /<number>/<name>. The number says who it is, and it never changes. The name is there to be
// read: whatever stands in its place leads to the same person, and the page puts the one they have now there.
// api/person.mjs answers for these addresses, and vercel.json sends them to it; the three know a number by the same rule.
const PROFILE = /^\/(0|[1-9]\d{0,8})(?:\/[^/]*)?\/?$/;
/** The number an address has, as it is written there, or "" where it is another page's. */
export const numberIn = (path) => PROFILE.exec(path)?.[1] ?? "";
/**
 * Where somebody's page is, to give to others. A player without a number (not on Portal, a profile that is closed to
 * whoever looks, a service from before numbers) has the address by their Minecraft ID, which works for everybody.
 */
export const profileAt = ({ id, name, number }) =>
  Number.isInteger(number) ? `/${number}${name ? `/${encodeURIComponent(name)}` : ""}` : `/player/${id}`;
/** Somebody was sent such an address and signs in first: what is kept of it until then, or "" for any other page. */
export const kept = (path, hash = "") => (numberIn(path) ? path + (/^#[a-z]+$/.test(hash) ? hash : "") : "");
