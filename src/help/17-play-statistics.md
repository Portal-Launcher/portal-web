title: Play statistics
seo: Your Minecraft Statistics in Portal Launcher
section: Your game
description: What Portal keeps about your play, in your worlds and on servers, and how to turn it off or delete it.
keywords: statistics, stats, play time, hours played, streak, blocks mined, servers, tracking, turn off statistics, delete statistics
needs: accounts
---
Portal keeps a record of your play with your [Portal account](/help/portal-account). The hours and numbers on [your profile](/help/your-profile) come from it. A new account starts with it on. You can turn it off, or delete what was kept, whenever you like.

## What is recorded

- When you played and for how long, in which pack, Minecraft version and mod loader, and the pack's mods.
- How far your PC's clock is from UTC, so that a late night counts as night where you are. Not where you are.
{{^release.asksHelp}}- How a session ended, including a crash.
{{/release.asksHelp}}- The public servers you joined, and the friends you played with.
- The counts Minecraft keeps for you, such as blocks mined, distance walked and advancements earned, in your own worlds and [on servers](#on-servers).
{{^release.asksHelp}}- Which Portal features you use, and what kind of PC you play on.{{/release.asksHelp}}

Never world names, seeds, coordinates or chat.

**Download my data** on [your account page](/account) gives you all of it in one file. Portal's admin can see it too, to find out why something breaks: the [privacy page](/privacy) says what the admin sees and how each look is written down.

{{#release.asksHelp}}Which Portal features you use, what kind of PC you have, how games start and what crashed are not part of this. They are [Help make Portal better](#help-make-portal-better), a choice of its own.

{{/release.asksHelp}}Sessions played without a connection wait on your PC and are sent with the next one.

## On servers

In a world on your PC, Minecraft writes its counts to a file, and Portal reads that file after the game closes. On a server the counts are kept by the server, so Portal adds a small helper of its own when it starts the game. It goes only into the versions of Minecraft and the loaders it was tested with. Everywhere else nothing is added, and the instance's statistics say that servers are not counted there. It is not a mod and never goes in your mods folder.

The helper asks the server for your statistics the same way the game's Statistics screen does: about a minute after you join, then every 2 hours while you stay, and whenever you open that screen yourself. It sends nothing else, and it talks to nothing but the server you are on. What the server answers is kept in the instance's folder and sent with your statistics after the game closes.

Realms are not counted yet.

To leave the helper out of one instance, turn on **Start without the Portal agent** in that instance's settings. With statistics off, it is left out of every instance.

## Turn it off or on

- **In the launcher:** **Settings**, then {{^release.asksHelp}}**Portal account**{{/release.asksHelp}}{{#release.asksHelp}}**Account**{{/release.asksHelp}}, then **Keep my play statistics**.
- **On this website:** **Play statistics** on [your account page](/account), under **Privacy**.
{{#release.asksStatistics}}- **While installing:** turn off **Play statistics** in the installer's **Options**, or clear **Play statistics** on the full installer's **Components** page. Portal then turns them off on your account the first time it signs in, before anything is sent.{{/release.asksStatistics}}

Turning it off stops the recording, and the account service refuses anything about your play while it is off. What was gathered so far is kept until you delete it.

An account made before Portal 2.1.0 keeps the choice it had, so its statistics stay off until you turn them on.

{{#release.asksHelp}}## Help make Portal better

{{^release.helpsFromStart}}Portal asks this once, during setup, with nothing chosen for you. If you set Portal up before there was a question, a note says once where the switch is. Say yes, and it sends{{/release.helpsFromStart}}{{#release.helpsFromStart}}This is on unless you turn it off. Setup says what is sent, and you can untick it there. If you set Portal up before that, a note says once that it is on and where to turn it off. Nothing is sent before you have seen one of the two. It sends{{/release.helpsFromStart}} how often you use Portal's features, what kind of PC you have with the names of its processor and graphics cards, how far you got on it, how each start of the game went and how long it took, whether the PC or Portal went off while you played, whether a server's numbers were counted, how each session ended, and when a game crashes, what it ran on and which mod it came down to. Your PC's details are sent when you sign in, before you have played anything, and when they change. {{^release.helpsFromStart}}Until you say yes, none of it is sent. {{/release.helpsFromStart}}{{#release.helpsFromStart}}It also sends the frame rate, how many mods the game had, what kind of crash it was, where in Discover you installed something, how often a search found nothing (never what you searched for), and which installs, updates, imports, sign-ins and tries to join a friend failed, and why. While you keep play statistics, it also says which pack each start was of. {{/release.helpsFromStart}}Never files, logs or chat, and never a serial number or the name of your PC.

{{#release.helpsFromStart}}In return, an instance's statistics show how long packs of the same size take to start on PCs with as much memory as yours, once enough people are behind the number.

{{/release.helpsFromStart}}The names of your processor and graphics cards can be turned off alone, with **Name my processor and graphics card** right below. If you said yes before Portal asked for those names, they are not sent until you turn that on.

It has nothing to do with your play statistics: either can be on without the other. Turn it off again whenever you like: nothing more is sent, and what was sent before is deleted at once.

- **In the launcher:** **Settings**, then **Account**, then **Help make Portal better**.
- **On this website:** **Help make Portal better** on [your account page](/account), under **Privacy**.

An account from before Portal asked had one switch for both, and goes on with what it said. If that switch was on, that counts as your yes, even if you never touched it.

{{/release.asksHelp}}## Delete what was gathered

Press **Delete my statistics** under **Your data** on [your account page](/account), or **Remove my statistics** in the launcher's {{^release.asksHelp}}**Portal account**{{/release.asksHelp}}{{#release.asksHelp}}**Account**{{/release.asksHelp}} settings. Every year gathered so far is removed, and this cannot be undone.{{#release.asksHelp}} What helping make Portal better sent goes too. While that is on, your launcher sends what kind of PC you have again soon after.{{/release.asksHelp}} The switch decides whether new statistics are kept, so turn it off as well to stop.

Deleting your whole account removes your statistics too. See [Download or delete your account data](/help/account-data).
