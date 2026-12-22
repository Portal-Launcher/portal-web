// Reads a Minecraft log or crash report and says what went wrong: the launcher's own rules (launcher/logs/CrashAnalyzer.cpp),
// with advice that works in any launcher. It is given text and gives back findings. Nothing leaves the page.
const PLATFORM = new Set(
  "minecraft java fabric neoforge forge fml_loader fmlcore javafmllanguage lowcodelanguage mclanguage fml java.base jdk.internal fabricloader quilt_loader mixinextras".split(
    " ",
  ),
);
const own = (ids) => [...new Set(ids.map((i) => i.trim()))].filter((i) => i && !PLATFORM.has(i.toLowerCase()));
const all = (text, re) => [...text.matchAll(re)];
// the line a rule was found on, for showing beside the answer
const lineAt = (text, at) => {
  if (at < 0) return "";
  const from = text.lastIndexOf("\n", at - 1) + 1,
    to = text.indexOf("\n", at);
  return text
    .slice(from, to < 0 ? undefined : to)
    .trim()
    .slice(0, 260);
};
const first = (text, ...words) => {
  const at = words.map((w) => text.indexOf(w)).filter((i) => i >= 0);
  return at.length ? Math.min(...at) : -1;
};

// What each loader calls itself, for a mod that asks for another version of it
const LOADERS = { fabricloader: "Fabric Loader", quilt_loader: "Quilt Loader", neoforge: "NeoForge", forge: "Forge" };
// "0.5.8 or later", "1.8.0 or above", "at least version 2" and "[4.2.1,)" all give the lowest version that will do
const lowest = (range) =>
  (range.match(/version (\S+) or (?:later|any newer)/) ??
    range.match(/^([^\s,[(]+) or above/) ??
    range.match(/^\[\s*([^,\])]+)\s*,/))?.[1] ?? "";
const words = (range) =>
  range
    .replace(/^any version$|^any$/, "")
    .replace(/^at least version |^version /, "")
    .replace(/^\[([^,]+),\s*([^)\]]+)\)$/, "$1 up to, but not, $2")
    .replace(/^\[([^,]+),\s*([^)\]]+)\]$/, "$1 to $2")
    .replace(/^\[([^,]+),\s*\)$/, "$1 or newer")
    .trim();

// Every "this mod needs that one" in the log, in the words of each mod loader. The wording is from the loaders' own
// source: fabric-loader's Messages.properties, quilt_loader.properties, FancyModLoader's en_us.json, Forge's ModSorter
// and, for Minecraft 1.12, MissingModsException.
function wanted(text) {
  const out = [],
    add = (at, by, byId, name, id, range, has) =>
      out.some((n) => n.byId === byId && n.id === id) ||
      out.push({ at, by, byId, name, id, range: words(range), least: lowest(range), has: /missing|not installed/i.test(has) ? "" : has });
  const present = (rest) => rest.match(/versions? (?:is|are) present: ([^\s!]+)/)?.[1] ?? "";
  // a mod that is not there has no name in Fabric's message, only its id
  for (const m of all(
    text,
    /[Mm]od '([^'\n]{1,80})' \(([a-z0-9_-]+)\)[^\n]{0,80}? requires ([^\n]{1,140}?) of (?:mod )?(?:'([^'\n]{1,80})' \(([a-z0-9_-]+)\)|([a-z0-9_-]+))(?:, ([^\n]{0,200}))?/g,
  ))
    add(m.index, m[1], m[2], m[4] ?? m[6], m[5] ?? m[6], m[3], present(m[7] ?? ""));
  if (!out.length)
    for (const m of all(
      text,
      /([^\n:]{1,80}?) requires ((?:at least version|any version|version) ?[^\n]{0,140}?) ?of ([a-z0-9_-]+), (which is missing|but only [^\n]{0,160})/g,
    ))
      add(m.index, m[1].replace(/^[\s-]+/, ""), m[1].trim(), m[3], m[3], m[2], present(m[4]));
  for (const m of all(
    text,
    /(Failure message: )?Mod ([a-z0-9_.-]+) requires ([a-z0-9_.-]+) ([^\n]{1,80})(?:\n[^\n]{0,40}Currently, [a-z0-9_.-]+ is ([^\n]{1,60}))?/g,
  )) {
    // the loader's own message, and not a mod's remark about another
    if (!m[1] && !m[5]) continue;
    add(m.index, m[2], m[2], m[3], m[3], m[4].trim(), (m[5] ?? "").trim());
  }
  for (const m of all(
    text,
    /Mod ID: '([a-z0-9_.-]+)'[^\n]{0,120}Requested by: '([a-z0-9_.-]+)'(?:[^\n]{0,40}Expected range: '([^'\n]*)')?(?:[^\n]{0,40}Actual version: '([^'\n]*)')?/g,
  ))
    add(m.index, m[2], m[2], m[1], m[1], m[3] ?? "", m[4] ?? "");
  for (const m of all(text, /MissingModsException: Mod (\S+) \(([^)\n]+)\) requires \[([^\n]+)\]/g))
    for (const d of all(m[3], /([A-Za-z][\w.-]*)(?:@([[(][^\])]*[\])]))?/g))
      add(m.index, m[2], m[1], d[1], d[1].toLowerCase(), d[2] ?? "", "");
  return out;
}

// Two mods that say they cannot be in one pack
function clashes(text) {
  return [
    ...all(
      text,
      /[Mm]od '([^'\n]{1,80})' \(([a-z0-9_-]+)\)[^\n]{0,80}? is incompatible with ([^\n]{1,140}?) of (?:mod )?(?:'([^'\n]{1,80})' \(([a-z0-9_-]+)\)|([a-z0-9_-]+))(?:, ([^\n]{0,200}))?/g,
    ).map((m) => ({
      at: m.index,
      by: m[1],
      byId: m[2],
      name: m[4] ?? m[6],
      id: m[5] ?? m[6],
      range: words(m[3]),
      has: m[7]?.match(/present: ([^\s!]+)/)?.[1] ?? "",
    })),
    ...all(
      text,
      /Mod ([a-z0-9_.-]+) is incompatible with ([a-z0-9_.-]+) ([^\n]{1,80})(?:\n[^\n]{0,40}Currently, [a-z0-9_.-]+ is ([^\n]{1,60}))?/g,
    ).map((m) => ({ at: m.index, by: m[1], byId: m[1], name: m[2], id: m[2], range: words(m[3].trim()), has: (m[4] ?? "").trim() })),
  ];
}

// Java's own report, hs_err_pid….log
function fatal(text) {
  const memory = first(text, "insufficient memory for the Java Runtime", "Native memory allocation", "Out of Memory Error");
  if (memory >= 0)
    return {
      kind: "memory",
      title: "The computer ran out of memory to give Java",
      why: "Java asked the system for memory of its own and did not get it. That happens when the game is told it may take most of the computer's memory.",
      fix: "Give the game less memory, not more, or close other programs before you play.",
      line: lineAt(text, memory),
    };
  const m = text.match(/Problematic frame:\s*\n#\s*[CVJj]\s+\[([^\]+]+)/),
    file = m?.[1].trim() ?? "",
    lib = file.toLowerCase();
  const maker = /^(atio|atig|amdxx)/.test(lib) ? "AMD" : /^(nvoglv|nvd3d)/.test(lib) ? "NVIDIA" : /^ig.*icd/.test(lib) ? "Intel" : "";
  if (maker || /^(lwjgl|glfw|opengl32)/.test(lib))
    return {
      kind: "driver",
      title: `The ${maker ? maker + " " : ""}graphics driver crashed the game`,
      why: `Java stopped inside ${file}, which has to do with the graphics driver. No mod setting changes that.`,
      fix: `Update the driver from ${maker ? maker + "'s" : "the graphics card maker's"} site, then restart the computer.`,
      line: lineAt(text, text.indexOf(file, m.index)),
    };
  return {
    kind: "java",
    title: "Java itself stopped",
    why: `The Java the game runs on hit a fatal error${file ? ` inside ${file}` : ""} and closed without a crash report.`,
    fix: "Try another Java for this pack, or turn off half your mods at a time to find the one that sets it off.",
    line: m ? lineAt(text, text.indexOf(file, m.index)) : "",
  };
}

export function analyze(raw) {
  // the color codes Forge and NeoForge leave in their messages go first
  const text = String(raw ?? "")
      .replace(/\r\n?/g, "\n")
      .replace(/§[0-9a-fk-or]/gi, ""),
    out = [];
  if (!text.trim()) return out;
  if (/A fatal error has been detected by the Java Runtime|insufficient memory for the Java Runtime/.test(text)) return [fatal(text)];
  const add = (kind, title, why, fix, at, mods = []) => out.push({ kind, title, why, fix, line: lineAt(text, at), mods });

  let at = text.indexOf("java.lang.OutOfMemoryError");
  if (at >= 0)
    add(
      "memory",
      "The game ran out of memory",
      "Java hit its memory limit. Big modpacks and high render distances need more than the usual amount.",
      "Raise the most memory the game may use. 6 to 8 GB suits most large packs. Stay at or under half of what the computer has.",
      at,
    );

  at = first(text, "cannot be cast to class java.net.URLClassLoader", "cannot be cast to java.net.URLClassLoader");
  if (at >= 0)
    add(
      "java",
      "This pack needs Java 8",
      "Its mod loader was written for Java 8 and cannot start on a newer one.",
      "Run this pack on Java 8.",
      at,
    );

  const cls = text.match(/class file version (\d+)\.0/);
  at = cls?.index ?? text.indexOf("UnsupportedClassVersionError");
  if (at >= 0) {
    const java = cls ? cls[1] - 44 : 0;
    add(
      "java",
      java ? `Something in this pack needs Java ${java}` : "This pack needs a newer Java",
      `Part of it was built for ${java ? `Java ${java}` : "a newer Java"}, and the game was started with an older one.`,
      `Run this pack on ${java ? `Java ${java}` : "a newer Java"}.`,
      at,
    );
  }

  const mixins = [
    ...all(text, /[Mm]ixin (?:apply|transformation)[^\n]{0,200}?(?:for|from) mod ([A-Za-z0-9_-]+)/g),
    ...all(text, /(?:MixinApplyError|MixinTransformerError|InvalidMixinException)[^\n]{0,300}?([A-Za-z0-9_-]+)\.mixins?\.json/g),
  ];
  at = mixins[0]?.index ?? first(text, "MixinApplyError", "MixinTransformerError");
  if (at >= 0) {
    const mods = own(mixins.map((m) => m[1]));
    add(
      "mod",
      mods.length ? `${mods[0]} does not fit this pack` : "A mod could not change the game the way it needs to",
      "A mod tried to patch the game's code and the patch did not fit. It is usually made for another Minecraft version, or clashes with another mod.",
      mods.length
        ? `Update ${mods[0]} first. If there is no update, start the game without it.`
        : "Update your mods, then turn off the ones you added last until the crash stops.",
      at,
      mods,
    );
  }

  const needs = wanted(text),
    mods = needs.filter((n) => !LOADERS[n.id] && n.id !== "minecraft" && n.id !== "java"),
    game = needs.find((n) => n.id === "minecraft"),
    loader = needs.find((n) => LOADERS[n.id]),
    java = needs.find((n) => n.id === "java");
  if (mods.length) {
    const [m] = mods,
      names = [...new Set(mods.map((n) => n.name))],
      list = names.length > 5 ? `${names.slice(0, 5).join(", ")} and ${names.length - 5} more` : names.join(", "),
      old = m.has && m.least;
    add(
      "missing",
      names.length > 1
        ? `Missing or too old: ${list}`
        : m.has
          ? `${m.name} is ${old ? "too old" : "the wrong version"}`
          : `${m.name} is missing`,
      `${m.by} needs ${m.name}${m.least ? ` ${m.least} or newer` : ""}${m.has ? `, and this pack has ${m.has}` : ", which is not in this pack"}. The game stops before it starts.`,
      `Get ${names.length === 1 && m.least ? `${m.name} ${m.least} or newer` : list} for the same Minecraft version and mod loader, and put it in the pack.`,
      m.at,
      own(mods.map((n) => n.byId)),
    );
  }
  if (game)
    add(
      "version",
      `${game.by} is for another Minecraft version`,
      `It asks for Minecraft ${game.range || "of another version"}${game.has ? `, and this pack is on ${game.has}` : ""}.`,
      `Get the version of ${game.by} made for ${game.has ? `Minecraft ${game.has}` : "this pack's Minecraft"}, or take it out.`,
      game.at,
      own([game.byId]),
    );
  if (loader)
    add(
      "loader",
      `${LOADERS[loader.id]} is the wrong version`,
      `${loader.by} needs ${LOADERS[loader.id]} ${loader.least ? `${loader.least} or newer` : loader.range}${loader.has ? `, and this pack has ${loader.has}` : ""}.`,
      `Change the version of ${LOADERS[loader.id]} this pack uses. Your mods and worlds stay as they are.`,
      loader.at,
      own([loader.byId]),
    );
  if (java)
    add(
      "java",
      "This pack needs another Java",
      `${java.by} needs Java ${java.least ? `${java.least} or newer` : java.range}${java.has ? `, and the game was started with Java ${java.has}` : ""}.`,
      `Run this pack on Java ${java.least || java.range}.`,
      java.at,
    );
  const clash = clashes(text);
  if (clash.length) {
    const [c] = clash;
    add(
      "clash",
      `${c.by} and ${c.name} do not work together`,
      `${c.by} says it is incompatible with ${c.range ? `${c.name} ${c.range}` : c.name}${c.has ? `, and this pack has ${c.has}` : ""}.`,
      `Update both. If that does not help, take one of them out.`,
      c.at,
      own([c.byId, c.id]),
    );
  }
  if (!needs.length && !clash.length) {
    at = first(
      text,
      "Unmet dependency listing",
      "DependencyResolutionException",
      "Missing or unsupported mandatory dependencies",
      "Missing mandatory dependencies",
    );
    if (at >= 0)
      add(
        "missing",
        "A mod needs another mod that isn't there",
        "The mod loader would not start because one or more mods need mods that are missing.",
        'Look further down the log for "requires" or "depends". It names them.',
        at,
      );
  }

  at = first(text, "DuplicateModsFoundException", "duplicate mod", "Duplicate mod", "is present in multiple files");
  if (at >= 0) {
    const mods = own(
      all(text, /[Dd]uplicate mods? (?:found[:\s]*)?['"]?([a-z0-9_-]+)|Mod ([a-z0-9_-]+) is present in multiple files/g).map(
        (m) => m[1] ?? m[2],
      ),
    );
    add(
      "mod",
      mods.length ? `${mods[0]} is in the pack twice` : "The same mod is in the pack twice",
      "Usually an old version is sitting next to the new one, and the mod loader will not choose.",
      "Open the mods folder and take out the older of the two files.",
      at,
      mods,
    );
  }

  at = first(
    text,
    "Pixel format not accelerated",
    "WGL: The driver does not appear to support OpenGL",
    "Failed to create display",
    "GLFW error 65542",
  );
  if (at >= 0)
    add(
      "driver",
      "The graphics driver could not start the game",
      "The game could not open a window. That is the graphics driver, not a mod, and it often follows a Windows update.",
      "Update the driver from NVIDIA's, AMD's or Intel's own site, then restart. On a laptop, set Java to use the stronger graphics card.",
      at,
    );

  const ref = text.match(/java\.lang\.(?:NoSuchMethodError|NoClassDefFoundError|NoSuchFieldError): (?:'[^'\n]+'|[\w.$/]+)/);
  if (ref)
    add(
      "mismatch",
      "Two mods do not fit together",
      "A mod called something that does not exist here. One of them was made for another version of the other mod, of the mod loader or of Minecraft.",
      "Update every mod to a version for this exact Minecraft and mod loader. If it began when you added or updated one mod, put that one back.",
      ref.index,
    );

  const failed = text.match(/Failed to create mod instance\. ModID: ([a-z0-9_-]+)/);
  if (failed && own([failed[1]]).length)
    add(
      "mod",
      `${failed[1]} failed while the game loaded it`,
      "The mod loader could not start this mod, so it stopped before the title screen.",
      `Update ${failed[1]} first. If there is no update, start the game without it.`,
      failed.index,
      [failed[1]],
    );

  // where it happened, when nothing above named a mod
  if (!out.some((f) => f.mods.length)) {
    const suspect = text.match(/Suspected Mods?:\s*\n?\s*([^\n(]{1,80}?) \(([a-z0-9_-]+)\)/);
    if (suspect && own([suspect[2]]).length)
      add(
        "mod",
        `Minecraft names ${suspect[1].trim()} as the cause`,
        "The crash report lists it as the suspect.",
        `Update ${suspect[1].trim()} if there is a newer version. If not, try without it.`,
        text.indexOf(suspect[1], suspect.index),
        [suspect[2]],
      );
    else {
      const from = text.indexOf("\tat "),
        trace = from < 0 ? "" : text.slice(from, from + 40000),
        frame = all(trace, /\tat TRANSFORMER\/([a-z0-9_-]+)@[^/\s]+\/[^\n]*?~\[([^\]%!]+\.jar)/g).find((m) => own([m[1]]).length);
      if (frame)
        add(
          "mod",
          `The crash happened inside ${frame[1]}`,
          "It is the first mod in the error's trail. That is where the trouble showed, which is not always where it began.",
          `Update ${frame[1]} (${frame[2].trim()}) if there is a newer version. If not, try without it.`,
          from + frame.index + 1,
          [frame[1]],
        );
    }
  }

  if (!out.length) {
    const tail = text.length - 6000,
      last = (w) => text.lastIndexOf(w),
      stopped = Math.max(last("Stopping!"), last("Stopping the server")),
      error = Math.max(
        last('Exception in thread "main"'),
        last("/FATAL]"),
        last("Reported exception thrown!"),
        last("Encountered an unexpected exception"),
      );
    if (error >= tail && error >= 0 && error > stopped)
      add(
        "unknown",
        "The game stopped with an error that names no mod",
        "The log ends in an error, and nothing in it points at one mod.",
        "Turn off half your mods at a time until the crash stops, as below.",
        error,
      );
  }
  return out;
}
