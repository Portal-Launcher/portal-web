title: Fix a crash
seo: Crash Help in Portal Launcher: What Each Button Does
section: Help and safety
description: What Portal does when the game crashes, and how to find the mod that breaks it when the log does not say.
keywords: crash, crashed, game won't start, minecraft closes, exit code, error, broken mod, missing dependency, out of memory, wrong java, bisect, find the bad mod, crash report, log
---
When Minecraft crashes, open the instance. The Overview says **Crashed the last time you played**, with what went wrong in a sentence and the fix on a button.

![The Overview after a crash. It says a required mod is missing, and offers a button to get that mod and a menu called Other ways.](p-crash)

## What it can tell you

| What went wrong | What Portal offers |
|---|---|
| A mod needs another mod that is missing or too old | Get it. |
| Not enough memory | Give the instance more. |
| The wrong Java for this Minecraft | Switch to the right one. |
| A mod is out of date | Update it. |
| It worked before the last update | Undo that update. |
| It worked before you changed several things | Go back to the last mods that worked. |
| One mod is named in the crash | Turn that mod off. |

**Other ways** next to the main button lists everything else that could apply.

## When the log does not say

Press **Find the mod that breaks it**. Portal turns off half your mods and asks you to press Play. It usually sees for itself whether the game crashed. When it can't, you say: **It crashed** or **It worked**. Then it halves again. A pack of 200 mods is down to one name in about nine tries.

When it is done, every mod is switched back on, the one it found included. You choose what happens to that one: keep it off, update it if there is a newer version, or leave it.

## Still stuck

If the instance has [Runtime boost](/help/runtime-boost) on, turn it off and try once more, to rule it out.

The **Logs** tab has everything the game printed. If you [ask for help](/help/get-help), that log is what makes the problem fixable.

Not using Portal, or want to read the log yourself? [Paste it into the crash reader](/fix-minecraft-modpack-crash#read).
