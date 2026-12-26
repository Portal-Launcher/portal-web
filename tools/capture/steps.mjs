// Writes the steps of one capture run (run.mjs), from a short list of what to visit and photograph.
//   node tools/capture/steps.mjs <out.json> <set>      one of the sets below
//   node tools/capture/steps.mjs <out.json> <item>...  or a list of one's own:
//     page[:shot[:wait]]   go to a page, wait (ms), take a picture       dark | light[:accent]   the theme from here on
//     size:w:h             the window, in launcher pixels                wait:ms
//     call:{json}          a command of the driver                       click:object            press something by its name
//     box:object           where something is, kept in results.json for cut.mjs; panel:object is the whole window it is in
//     words:page[:object]  the words that do not fit there, kept in results.json
//     shot:name            a picture of what is there: "-dark" or "-light" is added, and a look is named look-<theme>-<accent>
// Friends come from the recorded answers fixture.mjs wrote, so everyone has a face and nothing is asked of a service.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const call = (cmd, more) => "call:" + JSON.stringify({ cmd, ...more }),
  instance = (id, tab) => call("go", { page: "instance", args: { id, tab } }),
  settings = call("go", { page: "settings", args: { section: "appearance" } });
const accents = {
  portal: "b46cff",
  cherry: "ff7fa8",
  copper: "ff9a57",
  glowstone: "f2c14e",
  prismarine: "49d6bd",
  diamond: "5ccbf5",
  lapis: "8198ff",
};
const looks = ["dark", "light"].flatMap((theme) =>
  Object.entries(accents).flatMap(([name, hex]) => [`${theme}:${hex}`, `shot:look-@-${name}`]),
);
// The same picture in both themes, without going anywhere in between.
const both = (name) => ["dark", "shot:" + name, "light", "shot:" + name, "dark"];
// Each set is one run of the launcher, of two to five minutes. all.mjs runs every one of them in every language.
// The small window at the end of some is for close-ups: words are larger beside what they stand in.
const small = "size:960:760",
  large = "size:1440:900";
export const sets = {
  pages: [
    "home::16000",
    ...both("home"),
    "box:homeHero",
    "words:home",
    "library::8000",
    ...both("library"),
    "box:cardRow",
    "words:library",
    "wardrobe::6000",
    ...both("wardrobe"),
    "box:skinList",
    "words:wardrobe",
    "friends::6000",
    ...both("friends"),
    "words:friends",
    "discover::9000",
    ...both("discover"),
    "words:discover",
    small,
    "friends::5000",
    ...both("playing"),
    "box:friendsList",
    "box:friendLead",
    "words:playing",
    call("scroll", { object: "sharedWithFriends", above: 12 }),
    "wait:1500",
    ...both("shared"),
    "box:sharedWithFriends",
    "words:shared",
  ],
  looks: ["dark", "home::16000", ...looks],
  // A little wider than small, or the long words of some languages do not fit beside each other. The sidebar, which
  // opens at this width, is put away.
  store: [
    "size:1040:760",
    "discover::9000",
    "key:Ctrl+B",
    "wait:900",
    call("invoke", { name: "browseAs", args: [{ sort: "downloads" }] }),
    "wait:16000",
    ...both("browse"),
    "box:discoverList",
    "words:browse",
  ],
  windows: [
    "home::3000",
    instance("nether-highway", "overview"),
    "wait:15000",
    ...both("crash"),
    "box:overviewAttention",
    "box:packPanel",
    "words:crash",
    settings,
    "wait:3000",
    ...both("settings"),
    "words:settings",
    instance("cherry-valley", "worlds"),
    "wait:9000",
    ...both("worlds"),
    "words:worlds",
    instance("nether-highway", "settings"),
    small,
    "wait:3000",
    ...both("memory"),
    call("scroll", { object: "memoryRow", above: 150 }),
    "wait:1500",
    ...both("slider"),
    "box:memoryRow",
    "words:memory",
    large,
    "home::3000",
    call("packUpdate", { pack: "SiteJoin02" }),
    "wait:4000",
    ...both("update"),
    "panel:packUpdateNow",
    "words:update:@popups",
    call("packUpdate", { close: true }),
    "wait:900",
    call("share", { id: "cherry-valley" }),
    "wait:4000",
    ...both("share"),
    "panel:sharePush",
    "words:share:@popups",
    "size:960:640",
    "wait:900",
    ...both("push"),
    "panel:sharePush",
    large,
    call("share", { close: true }),
    "wait:900",
    call("newInstance"),
    "wait:5000",
    ...both("create"),
    "panel:createName",
    "words:create:@popups",
    "key:Escape",
    "wait:900",
    call("palette", { open: true }),
    "wait:2500",
    ...both("palette"),
    "panel:paletteInput",
    "words:palette:@popups",
  ],
  // With UPDATES: eight mods have a newer version.
  mods: [
    "home::3000",
    instance("cherry-valley", "content"),
    "wait:6000",
    "click:lookNow",
    "wait:6000",
    call("blur"),
    "wait:600",
    ...both("content"),
    "box:updatesStrip",
    "words:content",
    small,
    "wait:1500",
    call("blur"),
    "wait:600",
    ...both("strip"),
    "box:updatesStrip",
    "words:strip",
  ],
  // With OTHERS: other launchers to find.
  setup: [
    "home::3000",
    call("onboarding", { variant: "fresh" }),
    "wait:6000",
    ...both("setup"),
    "words:setup:setupFlow",
    call("onboarding", { step: "import" }),
    small,
    "wait:4000",
    ...both("import"),
    "box:importList",
    "words:import:setupFlow",
  ],
};

const wait = (ms) => ({ do: "wait", ms }),
  lab = (cmd, more) => ({ do: "call", cmd, ...more });
export function stepsOf(asked) {
  const list = asked.length === 1 && sets[asked[0]] ? sets[asked[0]] : asked;
  const steps = [
    { do: "resize", w: 1440, h: 900 },
    { do: "move", x: 700, y: 3 },
    wait(1000),
    lab("motion", { on: false }),
    lab("friends", { what: "mojang", dir: "{fixture}/mojang-replies" }),
    lab("friends", { what: "replay", dir: "{fixture}/friends-replies", dataset: "site", avatars: "{fixture}/faces" }),
  ];
  let theme = "dark",
    last = "";
  const shot = (name) => ({ do: "shot", name: name.startsWith("look") ? name.replace("@", theme) : `${name}-${theme}`, ms: 45000 });
  for (const item of list) {
    const [what, a, b] = item.split(":");
    if (what === "dark" || what === "light") {
      theme = what;
      steps.push({ do: "look", dark: what === "dark", ...(a ? { accent: "#" + a } : {}) }, wait(900));
    } else if (what === "size") steps.push({ do: "resize", w: Number(a), h: Number(b) }, wait(1500));
    else if (what === "wait") steps.push(wait(Number(a)));
    else if (what === "call") steps.push({ do: "call", ...JSON.parse(item.slice(5)) });
    else if (what === "click") steps.push({ do: "click", object: a }, { do: "move", x: 700, y: 3 }, wait(900));
    else if (what === "key") steps.push({ do: "key", keys: a });
    else if (what === "box" || what === "panel") steps.push(lab("box", { object: a, panel: what === "panel", name: `${last}/${a}` }));
    else if (what === "words") steps.push(lab("layout", { ...(b ? { object: b } : {}), name: "words/" + a }));
    else if (what === "shot") steps.push(shot((last = a)));
    else steps.push(lab("go", { page: what === "statistics" ? "stats" : what }), wait(Number(b ?? 2500)), ...(a ? [shot(a)] : []));
  }
  return steps;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [out, ...asked] = process.argv.slice(2);
  if (!out || !asked.length) throw new Error(`what to photograph: ${Object.keys(sets).join(", ")}, or a list of steps`);
  writeFileSync(out, JSON.stringify(stepsOf(asked)));
}
