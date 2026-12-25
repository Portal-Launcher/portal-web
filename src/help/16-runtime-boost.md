title: Runtime boost
seo: Runtime Boost: Faster Starts in Portal Launcher
section: Your game
description: One switch on each instance tunes Java, the graphics card choice and the game's process, and times how long Minecraft takes to start.
keywords: fps, lag, slow, stutter, performance, optimize, faster, sodium, lithium, performance mods, graphics card, gpu, laptop, startup time, garbage collector, steadier frames, portal runtime, low fps, more fps
---
**Runtime boost** is a switch, off until you turn it on. When it is on, Portal sets a few things up each time the game starts, and measures how long the start takes. The log calls it Portal Runtime.

Portal does not promise a number. How much it helps depends on your PC and on the pack, so try it on an instance and judge for yourself.

## Turn it on

Open the instance. **Runtime boost** is in the panel on the right of the **Overview**, with a switch.

![An instance's Overview. The panel on the right lists Content, Sharing, Memory and Runtime boost, which is off.](crash)

Portal's own **Settings**, under **Performance**, has the switch for every instance at once. An instance can have its own setting on its **Settings** tab, under **Performance**.

## What it does

With the switch on, each launch of that instance gets the following.

| What | In detail |
|---|---|
| Java settings | Portal chooses the memory and the garbage collector from how many mods the instance has and how much memory the PC has. It leaves a good share of memory for Windows. Anything you set yourself for the instance, such as its memory or your own Java arguments for the collector, is left alone. |
| The better graphics card | On a PC with two graphics cards, such as many laptops, Portal sets the Windows preference that sends Java to the high performance one. This is the same per-app setting Windows has under Graphics, written for your user only. |
| The game's process | Minecraft runs at a slightly higher priority, is kept out of Windows' power saving for background apps, and prefers the faster cores on processors that have two kinds. |
| Performance mods | Portal asks Modrinth which mods from a short list fit the instance's Minecraft version and loader, and downloads them. The list has well-known mods such as Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast and ModernFix, and their counterparts for Forge and NeoForge. |
| Launch timing | Portal times the start. After a timed launch the Overview shows a **Startup** row, such as "12 s to the title screen", and how that compares with usual. |

## About the mods it adds

- They are kept in Portal's own folder, not in the instance's `mods` folder, so the instance's own files are not changed.
- A mod the instance already has is not added twice, and a mod that clashes with one you have is skipped.
- A plain instance with no mod loader gets none.
- For a loader or version where Portal has no checked way to hand mods over from outside the `mods` folder, none are added, and the log says so.

The **Logs** tab lists everything the boost did for a launch, in lines that begin with "Portal Runtime": the Java arguments it chose, the graphics card setting, and each mod it passed along.

## Nothing here can stop the game

If a step fails, such as Modrinth not answering, Portal skips that step and starts the game anyway.

## If something goes wrong

Turn the switch off and start the game again. If the problem is gone, the boost was part of it, and the log from the launch with it on says what it added. This is also the first thing to try when a mod acts up in an instance that has the boost on.

## Steadier frames

Under the same **Performance** heading, **Steadier frames** sets Java's garbage collector up for short pauses, so the game hitches less while it tidies memory. **Garbage collector** then chooses between two:

- **G1**, with settings tuned for Minecraft. It works on every Java version.
- **Shenandoah**, which keeps pauses shortest. It needs Java 11 or newer.

While Runtime boost is on it picks the collector itself, and these two settings aren't used. They can also be set for every instance at once, in **Settings**, under **Minecraft**.

## More memory

Memory is its own setting, and often the one that matters most for a big pack. See [Memory and Java](/help/memory-and-java).
