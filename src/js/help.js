import { own } from "./_dom.js";
import { t } from "./_say.js";
import copy from "../icons/copy.svg";
import check from "../icons/check.svg";
const ico = (s) => s.replace("<svg", '<svg class="icon" aria-hidden="true"');
// On a phone the list of articles starts folded away.
const fold = document.querySelector("[data-fold]");
if (fold) {
  const narrow = matchMedia("(max-width: 820px)"),
    set = () => {
      fold.open = !narrow.matches;
      fold.dataset.ready = "";
    };
  set();
  narrow.addEventListener("change", set);
}
// The list of articles opens scrolled to the one being read, a third of the way down.
const nav = document.querySelector(".helpnav"),
  here = nav?.querySelector("[aria-current]");
if (here && nav.scrollHeight > nav.clientHeight && here.offsetTop + here.offsetHeight > nav.clientHeight)
  nav.scrollTop = here.offsetTop - nav.clientHeight / 3;
for (const pre of document.querySelectorAll(".prose pre")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "copy";
  const what = pre.querySelector("code").textContent.trim().split("\n")[0].slice(0, 60);
  b.setAttribute("aria-label", t("help.copyWhat", what));
  b.title = t("help.copy");
  b.innerHTML = own(ico(copy));
  pre.append(b);
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector("code").textContent.trim());
    } catch {
      return;
    }
    b.innerHTML = own(ico(check));
    b.classList.add("is-done");
    b.setAttribute("aria-label", t("help.copied"));
    setTimeout(() => {
      b.innerHTML = own(ico(copy));
      b.classList.remove("is-done");
      b.setAttribute("aria-label", t("help.copyWhat", what));
    }, 1600);
  });
}
// The heading you are reading is marked in "On this page".
const links = [...document.querySelectorAll(".toc a")];
if (links.length) {
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mark = () => {
    let at = 0;
    heads.forEach((h, i) => {
      if (h.getBoundingClientRect().top < 140) at = i;
    });
    links.forEach((a, i) => a.classList.toggle("is-here", i === at));
  };
  // once a frame at most, however many scroll events arrive in it
  let queued = 0;
  addEventListener(
    "scroll",
    () =>
      (queued ||= requestAnimationFrame(() => {
        queued = 0;
        mark();
      })),
    { passive: true },
  );
  mark();
}

// a picture opens at full size; in the light theme, the light picture
for (const a of document.querySelectorAll("a.helpshot[data-light]"))
  a.addEventListener("click", () => {
    if (document.documentElement.dataset.theme === "light") a.href = a.dataset.light;
  });

// A badge in the badge guide: pressing it fetches its pictures once, and turns it round.
for (const b of document.querySelectorAll("[data-badge]")) {
  let spin = null;
  b.addEventListener("click", async () => {
    b.setAttribute("aria-busy", "true");
    try {
      const { turner } = await import("./_turn.js");
      spin ??= turner(b, b.dataset.badge);
      (await spin)();
    } catch {
      spin = null; // it stays the picture it is, and the next press tries again
    }
    b.removeAttribute("aria-busy");
  });
}
