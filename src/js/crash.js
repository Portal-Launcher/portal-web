// The log box on the crash guide. The text is read here, in the page, and goes nowhere.
import { analyze } from "./_crash.js";
const box = document.querySelector("[data-reader]"),
  field = box.querySelector("textarea"),
  file = box.querySelector("input[type=file]"),
  said = box.querySelector("[data-said]");
const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const EXAMPLE = `[19:42:07] [main/INFO]: Loading Minecraft 1.21.1 with Fabric Loader 0.16.14
[19:42:09] [main/ERROR]: Incompatible mods found!
net.fabricmc.loader.impl.FormattedException: Some of your mods are incompatible with the game or each other!
A potential solution has been determined, this may resolve your problem:
	 - Install yet_another_config_lib_v3, version 3.6.0 or later.
More details:
	 - Mod 'Zoomify' (zoomify) 2.14.2 requires version 3.6.0 or later of 'YetAnotherConfigLib' (yet_another_config_lib_v3), which is missing!
	at net.fabricmc.loader.impl.FormattedException.ofLocalized(FormattedException.java:51)`;
function read() {
  said.replaceChildren();
  if (!field.value.trim()) return;
  const found = analyze(field.value);
  if (!found.length) {
    said.append(
      el("h3", "reader__what", "Nothing here says what went wrong"),
      el(
        "p",
        "",
        "Check that this is the log from the run that crashed: the newest file in crash-reports, or latest.log from before you started the game again. If it is, the way to find the mod is to halve the pack, as below.",
      ),
    );
    return;
  }
  for (const f of found.slice(0, 3)) {
    const one = el("div", "reader__one", "");
    one.append(el("h3", "reader__what", f.title), el("p", "", f.why));
    const fix = el("p", "reader__fix", "");
    fix.append(el("strong", "", "What to do: "), f.fix);
    one.append(fix);
    if (f.line) one.append(el("p", "reader__label", "The line that says so"), el("code", "reader__line", f.line));
    said.append(one);
  }
}
let wait;
field.addEventListener("input", () => (clearTimeout(wait), (wait = setTimeout(read, 150))));
async function take(f) {
  if (!f) return;
  // a log can run to hundreds of megabytes when a mod floods it: what matters is at its start and its end
  const cap = 2e6;
  field.value = f.size > cap * 2 ? (await f.slice(0, cap).text()) + "\n" + (await f.slice(-cap).text()) : await f.text();
  read();
}
file.addEventListener("change", () => take(file.files[0]).finally(() => (file.value = "")));
box.querySelector("[data-pick]").addEventListener("click", () => file.click());
box.querySelector("[data-example]").addEventListener("click", () => ((field.value = EXAMPLE), read()));
box.addEventListener("dragover", (e) => (e.preventDefault(), box.classList.add("is-over")));
box.addEventListener("dragleave", (e) => box.contains(e.relatedTarget) || box.classList.remove("is-over"));
box.addEventListener("drop", (e) => (e.preventDefault(), box.classList.remove("is-over"), take(e.dataTransfer.files[0])));
