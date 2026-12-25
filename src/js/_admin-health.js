// How the service does, read once for whoever asks: the line in the menu, the sentence on Today and its list.
import { DAY } from "./_admin-kit.js";
import { percent } from "./_admin-kit.js";
import { plural, t } from "./_say.js";

const FRESH = 5 * 60_000;
export function health(call) {
  const quiet = (path) => call(path).catch(() => null);
  let kept = null,
    at = 0;
  return {
    forget: () => (kept = null),
    /** {over, trouble, relay, agent, door}, each null when it could not be read; `failed` and `nightly` are of the last 24 hours. */
    read() {
      if (kept && Date.now() - at < FRESH) return kept;
      at = Date.now();
      kept = Promise.all(["/admin/overview", "/admin/trouble", "/admin/relay", "/admin/stats-agent", "/admin/door"].map(quiet)).then(
        ([over, trouble, relay, agent, door]) => {
          const late = (trouble?.trouble ?? []).filter((one) => (one.last ?? one.hour) >= Date.now() - DAY);
          return {
            ...{ over, trouble, relay, agent, door },
            failed: late.filter((one) => one.kind !== "nightly"),
            nightly: late.filter((one) => one.kind === "nightly"),
          };
        },
      );
      return kept;
    },
  };
}
/** In the menu: a word or two, and whether it is bad news. */
export function inShort({ over, trouble, failed, nightly }) {
  const n = failed.reduce((sum, one) => sum + one.n, 0) + nightly.length;
  if (over?.pace && over.pace.level !== "normal") {
    const top = Math.max(...Object.values(over.pace.usage ?? {}).map((u) => u?.percent ?? 0));
    return [t("adm.health.used", percent(top)), true];
  }
  if (!trouble || !over) return [t("adm.health.unread"), true];
  return n ? [plural("adm.health.failed", n), true] : [t("adm.health.fine"), false];
}
