// The look of the site: the launcher's two themes and seven accents.
import { t } from "./_say.js";
export const ACCENTS = {
  portal: [t("accent.portal"), "#b46cff"],
  cherry: [t("accent.cherry"), "#ff7fa8"],
  copper: [t("accent.copper"), "#ff9a57"],
  glowstone: [t("accent.glowstone"), "#f2c14e"],
  prismarine: [t("accent.prismarine"), "#49d6bd"],
  diamond: [t("accent.diamond"), "#5ccbf5"],
  lapis: [t("accent.lapis"), "#8198ff"],
};
const el = document.documentElement;
// the look in use when the browser will not keep it (storage turned off): it lasts as long as the page does
let unkept = null;
export function look() {
  let l = null;
  try {
    l = JSON.parse(localStorage.getItem("portal-look") || "null");
  } catch {}
  // anything but a list of settings (the word null, a number, a broken note) counts as nothing kept
  l = (l && typeof l === "object" ? l : null) ?? unkept ?? {};
  return {
    theme: l.theme === "light" ? "light" : "dark",
    accent: Object.values(ACCENTS).some((a) => a[1] === l.accent) ? l.accent : ACCENTS.portal[1],
  };
}
export function setLook(change) {
  const l = { ...look(), ...change };
  if (l.theme === "light") el.dataset.theme = "light";
  else delete el.dataset.theme;
  el.style.setProperty("--accent", l.accent);
  el.dataset.accent = l.accent.slice(1);
  document.querySelector('meta[name="theme-color"]').content = l.theme === "light" ? "#f3f0f8" : "#0b0911";
  try {
    localStorage.setItem("portal-look", JSON.stringify(l));
    unkept = null;
  } catch {
    unkept = l;
  }
  dispatchEvent(new CustomEvent("portal-look", { detail: l }));
}
