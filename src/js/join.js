// The page an invite link opens: portallauncher.com/join/<invite>.
// The server has already put the pack's name in, and said whether the invite still works. This page points the buttons
// at the invite, and notices when pressing Open in Portal opened nothing, which means Portal is not installed here yet.
import { $ } from "./_dom.js";

const box = $("[data-join]"),
  open = $("[data-open]"),
  nothing = $("[data-nothing]"),
  download = $("[data-join] [data-download]"),
  code = (location.pathname.match(/^\/join\/([0-9A-Za-z]{1,64})\/?$/) ?? [])[1] ?? "";

if (!code) {
  // /join with no invite: nothing to open, only somewhere to start.
  box.dataset.state = "gone";
  $(".join__gone").textContent =
    "Invite links look like portallauncher.com/join/ and a code. Ask your friend to copy theirs from the Share window in Portal.";
  $("h1", box).textContent = "Join a friend's modpack";
} else {
  // The server found the invite used up or run out: the page says so in place of offering to open it.
  if (box.dataset.state === "gone") $("h1", box).textContent = "This invite has run out";
  open.href = `portal://pack/${code}`;
  $("[data-modrinth]").href = `https://modrinth.com/share/${code}`;
}

// The pack's picture, when the server found one. Its colours wash in behind the heading once it has loaded, and one that
// doesn't load leaves no broken image behind.
const icon = $("[data-icon]"),
  glow = $("[data-glow]");
const lit = () => {
  if (!glow) return;
  glow.style.backgroundImage = `url("${icon.currentSrc || icon.src}")`;
  glow.classList.add("is-lit");
};
if (icon?.getAttribute("src")) {
  if (icon.complete) icon.naturalWidth ? lit() : (icon.hidden = true);
  else {
    icon.addEventListener("load", lit, { once: true });
    icon.addEventListener("error", () => (icon.hidden = true), { once: true });
  }
}

// Leaving the page (the browser handing the link to Portal) within a moment means it worked. Staying means it did not.
let left = false;
const gone = () => (left = true);
addEventListener("blur", gone);
document.addEventListener("visibilitychange", () => document.hidden && gone());
open?.addEventListener("click", () => {
  left = false;
  setTimeout(() => {
    if (left) {
      try {
        localStorage.setItem("portal-opened", "1");
      } catch {}
      return;
    }
    nothing.hidden = false;
    // The download becomes the thing to press, and the open button waits beside it for after the install.
    download?.classList.add("btn--primary");
    open.classList.remove("btn--primary");
    download?.focus({ preventScroll: true });
  }, 1800);
});

$("[data-copy]")?.addEventListener("click", async (e) => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText(code ? `https://portallauncher.com/join/${code}` : location.href);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy it from the address bar";
  }
  setTimeout(() => (button.textContent = "Copy the link"), 2500);
});
