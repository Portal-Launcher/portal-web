// The crash guide's log box gives the answers the launcher gives (tests/CrashAnalyzer_test.cpp has the same examples).
import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/js/_crash.js";
const one = (text) => {
  const f = analyze(text);
  assert.equal(f.length, 1, JSON.stringify(f));
  return f[0];
};
test("a clean log, or nothing, has no findings", () => {
  assert.deepEqual(analyze(""), []);
  assert.deepEqual(
    analyze("[12:00:00] [main/INFO]: Loading Minecraft 1.21.1\n[12:00:05] [Render thread/INFO]: Sound engine started\n"),
    [],
  );
});
test("out of memory", () => {
  const f = one(
    "[12:00:09] [Server thread/ERROR]: Encountered an unexpected exception\njava.lang.OutOfMemoryError: Java heap space\n\tat net.minecraft.A.b(A.java:21)\n",
  );
  assert.equal(f.kind, "memory");
  assert.equal(f.line, "java.lang.OutOfMemoryError: Java heap space");
});
test("the wrong Java, by the number in the log", () => {
  const f = one(
    "Error: LinkageError occurred while loading main class\n\tjava.lang.UnsupportedClassVersionError: net/x/Knot has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0\n",
  );
  assert.match(f.title, /Java 21/);
  assert.match(one("java.lang.ClassCastException: class A cannot be cast to class java.net.URLClassLoader\n").title, /Java 8/);
});
test("a mixin that failed names its mod", () => {
  const f = one(
    "org.spongepowered.asm.mixin.throwables.MixinApplyError: Mixin apply for mod sodium_extra failed sodium-extra.mixins.json:MixinWorldRenderer from mod sodium_extra -> net.minecraft.class_761\n",
  );
  assert.ok(f.mods.includes("sodium_extra"));
});
test("a mod that is too old, and one that is missing, on Fabric", () => {
  const old = one(
    "Mod 'Sodium Extra' (sodium-extra) 0.5.4+mc1.20.4 requires version 0.5.8 or later of 'Sodium' (sodium), but only the wrong version is present: 0.5.3+mc1.20.4!\n",
  );
  assert.equal(old.title, "Sodium is too old");
  assert.match(old.why, /0\.5\.8 or newer, and this pack has 0\.5\.3/);
  assert.match(
    one("Mod 'Zoomify' (zoomify) 2.14.2 requires any version of 'Fabric API' (fabric-api), which is missing!\n").title,
    /Fabric API is missing/,
  );
});
test("a missing mod on Forge and NeoForge", () => {
  const f = one(
    "Missing or unsupported mandatory dependencies:\n\tMod ID: 'geckolib', Requested by: 'ironsspellbooks', Expected range: '[4.2.1,)', Actual version: '[MISSING]'\n",
  );
  assert.match(f.title, /geckolib/);
  assert.match(f.why, /ironsspellbooks needs geckolib 4\.2\.1 or newer/);
});
test("the same mod twice, the graphics driver, and two mods that do not fit", () => {
  assert.match(
    one("net.fabricmc.loader.impl.FormattedException: Duplicate mod 'sodium' (from a.jar and b.jar)\n").title,
    /sodium is in the pack twice/,
  );
  assert.equal(one("Caused by: org.lwjgl.LWJGLException: Pixel format not accelerated\n").kind, "driver");
  assert.equal(one("java.lang.NoSuchMethodError: net.minecraft.class_310.method_1551()Lnet/minecraft/class_310;\n").kind, "mismatch");
});
test("a missing method in the words of Java 17 and newer, and a mod's own remark left alone", () => {
  assert.equal(one("java.lang.NoSuchMethodError: 'void net.minecraft.class_310.method_1(int)'\n").kind, "mismatch");
  assert.deepEqual(analyze("[Render thread/INFO]: Mod fancymenu requires konkrete 1.6 or above, found 1.8\n"), []);
});
test("the suspect, or the first mod in the trail, when nothing else names one", () => {
  assert.match(one("Suspected Mods: \n\tSupplementaries (supplementaries), Version: 1.0\n").title, /names Supplementaries/);
  const f = one(
    "java.lang.NullPointerException: x\n\tat TRANSFORMER/minecraft@1.21.1/net.minecraft.A.b(A.java:1) ~[client.jar%23!/:?]\n\tat TRANSFORMER/supplementaries@4.5.20/net.mehvahdjukaar.B.c(B.java:2) ~[supplementaries-4.5.20.jar%23412!/:?]\n",
  );
  assert.match(f.title, /inside supplementaries/);
});
test("Java's own report: the driver, and no memory left", () => {
  const head = "#\n# A fatal error has been detected by the Java Runtime Environment:\n#\n";
  assert.match(one(`${head}# Problematic frame:\n# C  [atio6axx.dll+0x1a2b]\n`).title, /AMD graphics driver/);
  assert.match(
    one("# There is insufficient memory for the Java Runtime Environment to continue.\n# Native memory allocation (mmap) failed\n").fix,
    /less memory/,
  );
});
test("two causes are both given", () => {
  assert.equal(
    analyze("java.lang.OutOfMemoryError: Java heap space\nCaused by: org.lwjgl.LWJGLException: Pixel format not accelerated\n").length,
    2,
  );
});
test("a very long log is read quickly", () => {
  const big = "[12:00:00] [Render thread/INFO]: Mod 'x' something happened in a mixin apply, nothing to see\n".repeat(40000),
    from = performance.now();
  analyze(big);
  assert.ok(performance.now() - from < 3000);
});

// lines copied from real reports on GitHub, one for each way a mod loader says it
test("real logs: a missing mod, on every loader", () => {
  const cases = [
    // github.com/Sweenus/simplytooltips/issues/14 (Fabric names a missing mod by its id only)
    [
      " - Mod 'Simply Bows' (simplybows) 0.1.2 requires any version of simplytooltips, which is missing!",
      "simplytooltips is missing",
      "Simply Bows",
    ],
    // github.com/PorcupineStudios/ModernMiddleEarth_TARDIS/issues/182 (NeoForge)
    [
      "Failure message: Mod regions_unexplored requires lithostitched 1.8.0 or above",
      "lithostitched is missing",
      "lithostitched 1.8.0 or newer",
    ],
    // github.com/xGabou/Oculus-for-SimpleClouds/issues/18 (NeoForge)
    ["Failure message: Mod sereneseasonsplus requires gaboulibs any", "gaboulibs is missing", "sereneseasonsplus"],
    // github.com/AlexModGuy/AlexsCaves/issues/1097 (Forge)
    [
      "Mod ID: 'citadel', Requested by: 'alexscaves', Expected range: '[2.5.3,)', Actual version: '[MISSING]'",
      "citadel is missing",
      "citadel 2.5.3 or newer",
    ],
    // github.com/ForestryMC/Binnie/issues/652 and github.com/trentech/StackBan/issues/23 (Forge for Minecraft 1.12)
    [
      "net.minecraftforge.fml.common.MissingModsException: Mod forestry (Forestry) requires [binniecore@[2.5.1.184,)]",
      "binniecore is missing",
      "binniecore 2.5.1.184 or newer",
    ],
    ["net.minecraftforge.fml.common.MissingModsException: Mod stackban (StackBan) requires [pjc]", "pjc is missing", "StackBan"],
  ];
  for (const [line, title, why] of cases) {
    const f = one(line + "\n");
    assert.equal(f.title, title);
    assert.ok(f.why.includes(why), f.why);
  }
});
test("real logs: the wrong Minecraft, and two mods that refuse each other", () => {
  // github.com/Ezzenix/ChatAnimation/issues/41
  const game = one(
    " - Mod 'ChatAnimation' (chatanimation) 1.3.6 requires version 26.4 of 'Minecraft' (minecraft), but only the wrong version is present: 26.4.1!\n",
  );
  assert.equal(game.title, "ChatAnimation is for another Minecraft version");
  assert.match(game.why, /asks for Minecraft 26\.4, and this pack is on 26\.4\.1/);
  // github.com/Prunoideae/PowerfulJS/issues/5
  assert.match(
    one("\tMod ID: 'minecraft', Requested by: 'powerfuljs', Expected range: '[1.19.2,1.20)', Actual version: '1.20.1'\n").why,
    /1\.19\.2 up to, but not, 1\.20, and this pack is on 1\.20\.1/,
  );
  // github.com/IrisShaders/Iris/issues/3349
  const two = one(
    " - Mod 'Sodium' (sodium) 0.8.14+mc1.21.11 is incompatible with version 1.10.7 or earlier of mod 'Iris' (iris), yet a conflicting version is present: 1.10.7+mc1.21.11!\n",
  );
  assert.equal(two.title, "Sodium and Iris do not work together");
  assert.match(two.why, /Iris 1\.10\.7 or earlier, and this pack has 1\.10\.7/);
});
test("the loaders' other wordings: color codes, what is there now, Quilt, and a loader that is too old", () => {
  const neo = one("Mod §ecreate§r requires §6flywheel§r §o1.0.0 or above§r\n§7Currently, §6flywheel§r§7 is §o0.9.1§r\n");
  assert.equal(neo.title, "flywheel is too old");
  assert.match(neo.why, /this pack has 0\.9\.1/);
  assert.equal(one("Mod Menu requires any version of quilted_fabric_api, which is missing!\n").title, "quilted_fabric_api is missing");
  assert.match(
    one(
      " - Mod 'Sodium' (sodium) 0.6.0 requires version 0.16.0 or later of 'Fabric Loader' (fabricloader), but only the wrong version is present: 0.15.11!\n",
    ).title,
    /Fabric Loader is the wrong version/,
  );
  assert.equal(one("Mod jei is present in multiple files: jei-1.jar, jei-2.jar\n").title, "jei is in the pack twice");
});
