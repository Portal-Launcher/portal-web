// The accounts on your profile. None is typed: you sign in at the site, and it tells Portal who you are there. Here they are
// connected and taken off again, shown or not, and put in order, by dragging or with the arrow keys.
import { api } from "./_api.js";
import { ask, h, hold, icon } from "./_dom.js";
import { listed, plural, t } from "./_say.js";
import grip from "../icons/grip-vertical.svg";
import out from "../icons/external-link.svg";
import unlink from "../icons/unlink.svg";
import { siteName } from "./_life.js";
import { siteMark } from "./_site-marks.js";

const still = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(.2,.8,.2,1)";
const names = (sites) => listed(sites.map(siteName));

/**
 * `mine`: what the service says of you. `shown`: the sites on your profile, in order. `change(sites)`: you showed, hid or
 * moved one. `settle(mine, sites)`: the service itself has something new. `again()`: asks it. `few`: only shows, hides and
 * puts them in order; connecting is somewhere else.
 */
export function accounts({ mine, again, shown, change, settle = () => {}, few = false }) {
  const rows = h("ul", { class: "acc" }),
    ways = h("div", { class: "acc__ways" }),
    said = h("p", { class: "note-line", role: "status" }),
    heard = h("span", { class: "sr", role: "status" });
  // every connected account in the order it stands here; those that are shown make up the profile's list
  let all = [],
    waiting = false;
  const sites = () => all.filter((a) => a.on).map((a) => a.site);
  const read = (from, on) => {
    const got = new Map((from.connections ?? []).map((c) => [c.site, c]));
    const order = [...new Set([...on, ...all.map((a) => a.site), ...got.keys()])].filter((site) => got.has(site));
    all = order.map((site) => ({ ...got.get(site), on: on.includes(site) }));
  };
  const say = (text, bad = false) => {
    said.className = `note-line${bad ? " is-bad" : ""}`;
    said.textContent = text;
  };

  // ---- putting them in order ----
  // what moved slides from where it was, so the eye can follow it
  const slide = (run, but) => {
    const was = new Map([...rows.children].map((li) => [li, li.offsetTop]));
    run();
    if (still.matches) return;
    for (const [li, top] of was)
      if (li !== but && li.offsetTop !== top)
        li.animate([{ translate: `0 ${top - li.offsetTop}px` }, { translate: "0 0" }], {
          duration: 180,
          easing: EASE,
        });
  };
  const move = (one, to, li, dragged) => {
    const from = all.indexOf(one);
    if (to < 0 || to >= all.length || to === from) return false;
    all.splice(to, 0, ...all.splice(from, 1));
    slide(() => rows.insertBefore(li, rows.children[to + (to > from ? 1 : 0)] ?? null), dragged ? li : null);
    heard.textContent = t("acc.sort.place", siteName(one.site), to + 1, all.length);
    return true;
  };
  const handle = (one, li) => {
    const b = h("button", { class: "acc__grip", type: "button", "aria-label": t("acc.sort.move", siteName(one.site)) }, icon(grip));
    b.addEventListener("keydown", (e) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      // taking it out of the list and putting it back takes the focus along
      if (move(one, all.indexOf(one) + by, li)) (b.focus(), change(sites()));
    });
    let landing;
    b.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      landing?.cancel();
      b.focus({ preventScroll: true });
      const was = sites().join();
      // how far below the row's top it was taken hold of, on the page, so scrolling while dragging does not matter
      let hold = e.pageY - li.offsetTop;
      b.setPointerCapture(e.pointerId);
      li.classList.add("is-held");
      const to = (e) => {
        const top = e.pageY - hold,
          at = all.indexOf(one),
          [up, down] = [rows.children[at - 1], rows.children[at + 1]];
        if (up && top < up.offsetTop + up.offsetHeight / 2) move(one, at - 1, li, true);
        else if (down && top + li.offsetHeight > down.offsetTop + down.offsetHeight / 2) move(one, at + 1, li, true);
        if (!b.hasPointerCapture(e.pointerId)) b.setPointerCapture(e.pointerId);
        const first = rows.firstElementChild.offsetTop,
          last = rows.lastElementChild.offsetTop;
        li.style.translate = `0 ${Math.min(last, Math.max(first, top)) - li.offsetTop}px`;
      };
      const drop = () => {
        for (const [type, run] of [
          ["pointermove", to],
          ["pointerup", drop],
          ["pointercancel", drop],
        ])
          b.removeEventListener(type, run);
        const left = li.style.translate;
        li.style.translate = "";
        // let go of, it lands in its place instead of jumping there
        landing = left && !still.matches ? li.animate([{ translate: left }, { translate: "0 0" }], { duration: 180, easing: EASE }) : null;
        const down = () => li.classList.remove("is-held");
        if (landing) landing.finished.then(down, () => {});
        else down();
        if (sites().join() !== was) change(sites());
      };
      b.addEventListener("pointermove", to);
      b.addEventListener("pointerup", drop);
      b.addEventListener("pointercancel", drop);
    });
    return b;
  };

  // ---- one account ----
  function row(one) {
    const site = siteName(one.site),
      li = h("li", { class: `acc__one${one.site === "modrinth" ? " is-modrinth" : ""}` }),
      on = h("button", {
        class: "switch",
        type: "button",
        role: "switch",
        "aria-checked": String(one.on),
        "aria-label": t("acc.links.show", site),
      }),
      off = h(
        "button",
        {
          class: "btn btn--icon",
          type: "button",
          "aria-label": t("acc.links.disconnectIt", site),
          title: t("acc.links.disconnect"),
        },
        icon(unlink),
      );
    on.addEventListener("click", () => {
      one.on = !one.on;
      on.setAttribute("aria-checked", String(one.on));
      li.classList.toggle("is-off", !one.on);
      change(sites());
    });
    off.addEventListener(
      "click",
      hold(off, async () => {
        const sure = await ask({
          title: t("acc.links.disconnectAsk", site),
          body: one.site === "modrinth" ? t("acc.set.modrinthOff") : t("acc.links.disconnectBody", one.name),
          yes: t("acc.links.disconnect"),
          danger: true,
        });
        if (!sure) return;
        try {
          await api(one.site === "modrinth" ? "/links/modrinth" : `/connect/${one.site}`, { method: "DELETE" });
          if (one.site === "modrinth") document.dispatchEvent(new Event("modrinth-off"));
          await fresh();
          (rows.querySelector("button") ?? ways.querySelector("button"))?.focus();
        } catch (e) {
          say(e.message, true);
        }
      }),
    );
    li.classList.toggle("is-off", !one.on);
    // signing in there again brings what was added to it since. A channel that came by its title alone, which others can use
    // too, gets its @name that way
    const title = one.site === "youtube" && !one.name.startsWith("@"),
      way = !few && (mine.connect ?? []).find((w) => w.at === one.site && (title || missing(w).length)),
      again =
        way &&
        h(
          "button",
          {
            class: "acc__again",
            type: "button",
            title: title ? t("acc.links.atNameBody") : t("acc.links.checkBody", names(missing(way)), site),
          },
          title ? t("acc.links.atName") : t("acc.links.check"),
          icon(out),
        );
    if (again) go(again, one.site);
    // Modrinth is connected for the whole launcher: friends and shared packs come from there
    const modrinth = one.site === "modrinth",
      about = modrinth && !few ? h("small", { class: "acc__about" }, t("acc.set.modrinthBody")) : null;
    li.append(
      handle(one, li),
      h("span", { class: "acc__site" }, siteMark(one.site)),
      h("div", { class: "acc__who" }, h("strong", {}, site), h("span", { dir: "auto" }, one.name), about, again),
      on,
      few ? h("span", { class: "acc__gap" }) : off,
    );
    return li;
  }

  // ---- connecting one ----
  const missing = ({ at, gives }) => gives.filter((site) => site !== at && !all.some((a) => a.site === site));
  /** Pressed, `b` opens the site to sign in at. */
  const go = (b, at) =>
    b.addEventListener(
      "click",
      hold(b, async () => {
        say("");
        // opened in the press itself, or the browser takes it for a pop-up nobody asked for
        const tab = open("about:blank", "_blank");
        try {
          const { url } = await api(`/connect/${at}`, { method: "POST" });
          if (!/^https:\/\//.test(url)) throw new Error(t("acc.c.wrong"));
          waiting = true;
          if (tab) {
            tab.opener = null;
            tab.location.replace(url);
            say(t("acc.links.finish", siteName(at)));
          } else location.assign(url);
        } catch (e) {
          tab?.close();
          say(e.message, true);
        }
      }),
    );
  function way(from) {
    const { at } = from,
      about = siteName(at),
      b = h("button", { class: "btn", type: "button", "aria-label": t("acc.links.connectIt", about) }, t("acc.links.connect"), icon(out)),
      also = missing(from);
    go(b, at);
    return h(
      "div",
      { class: "acc__way" },
      h("span", { class: "acc__site" }, siteMark(at)),
      h("div", { class: "acc__who" }, h("strong", {}, about), also.length ? h("p", {}, t("acc.links.also", names(also))) : null),
      b,
    );
  }
  function draw() {
    rows.replaceChildren(...all.map(row));
    rows.hidden = !all.length;
    const have = new Set(all.map((a) => a.site)),
      left = (mine.connect ?? []).filter((w) => !have.has(w.at) && w.gives.some((site) => !have.has(site)));
    ways.replaceChildren(...(few ? [] : left.map(way)));
    if (few ? !all.length : !all.length && !left.length)
      ways.replaceChildren(h("p", { class: "acc__none" }, few ? t("acc.links.noneYet") : t("acc.links.none")));
  }
  /** What the service has now. What you moved or hid and did not save stays as you left it; a new account comes on at the end. */
  async function fresh() {
    const had = new Set(all.map((a) => a.site)),
      kept = sites();
    mine = await again();
    const is = (mine.profile.links ?? []).map((l) => l.site),
      on = [...kept, ...is.filter((site) => !had.has(site))];
    read(mine, on);
    draw();
    settle(mine, sites());
    return all.filter((a) => !had.has(a.site));
  }
  // back from the site's own tab: see whether it worked
  const back = async () => {
    if (!rows.isConnected) return document.removeEventListener("visibilitychange", back);
    if (document.hidden || !waiting) return;
    try {
      const came = await fresh();
      // back without a new account: there is nothing to finish. One that comes later is seen the next time.
      if (!came.length) return say("");
      waiting = false;
      say(plural("acc.links.came", came.length, names(came.map((a) => a.site))));
    } catch {}
  };
  document.addEventListener("visibilitychange", back);
  read(mine, shown);
  draw();
  return { el: h("div", {}, rows, ways, said, heard) };
}
