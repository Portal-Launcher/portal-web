title: What Portal sends, and to whom
seo: What Portal Launcher Sends, and to Whom
section: Help and safety
description: Every place the launcher talks to, what each one is told, what your friends can see, and how to turn the optional parts off.
keywords: privacy, telemetry, tracking, analytics, data collection, network, hosts, firewall, servers contacted, spyware, presence, what friends see, token, password, cloudflare, open source
---
Portal has no ads and no third-party analytics.{{^accounts}} Nothing counts what you click or reports it to Portal's makers.{{/accounts}}{{#accounts}} Without a [Portal account](/help/portal-account), nothing counts what you do or reports it to Portal's makers. With one, your play statistics are kept with it until you turn them off: [The Portal account service](#the-portal-account-service) says what that means.{{/accounts}}

Portal does talk to other computers to do its job, and one thing is shared with other people without a separate question: once you sign in to Modrinth, your Modrinth friends can see that Portal is open and the name of the instance you are playing. [What your friends can see](#what-your-friends-can-see) says how to turn that off.

The tables below are everything the launcher contacts.

## Whenever Portal is open

| Who | Address | What for |
|---|---|---|
| Prism Launcher's servers | `meta.prismlauncher.org` | The lists of Minecraft, mod loader and Java versions. |
| GitHub | `api.github.com`, `github.com` | Checking for a new version of Portal, and downloading it. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Searching and downloading mods and packs, and asking which of your mods have updates. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | The same, for CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | Discover's front page for the day, when you open Discover. It is one list, the same for everybody. The launcher does not say who asks. |
{{/accounts}}| Whoever hosts a project's pictures | Any address | A project's page in Discover shows the description its author wrote. Pictures in it load from wherever the author put them, and videos from YouTube or Vimeo. |

Asking about updates means telling Modrinth and CurseForge which mod files you have. You can turn off the check at start in **Settings**, under **Mods and packs**, and Portal's own update check under **General**.

## When you sign in and play

| Who | Address | What for |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Signing you in. You type the code on `microsoft.com/link` in your browser. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Checking that the account owns the game, your player name, your skins and capes, and the day your Minecraft profile was made. When you look a player up by name or open their profile: their Minecraft ID, name, skin and cape. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Downloading the game and the Java it needs. The last address holds the sound and language files of very old versions. |
| Download servers named in the version lists | Various | Mod loaders are fetched from their makers' own servers. So is a Java you pick yourself from Eclipse Temurin or Azul Zulu. |
| Prism Launcher's servers | `files.prismlauncher.org` | Old Forge libraries, only for Minecraft 1.5.2 and older. |
| The servers on your server list | Their own addresses | To show whether they are up, as the game itself does. |

Once Minecraft is running, the game and its mods make their own connections, for example to the server you join. Those are not Portal's.

## Only when you use the feature

| Who | Address | When |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | If you sign in to Modrinth: your friends list, a live connection that carries who is online, and shared packs. |
| The addresses a pack file lists | Usually `cdn.modrinth.com` | A `.mrpack` file names where each of its files is downloaded from. A pack file that did not come from Modrinth can name other addresses. |
| A log sharing site | `api.mclo.gs`, unless you chose another | Only when you press **Upload** on a log, and after Portal asks. **Settings**, under **Network**, can switch this to 0x0.st, hst.sh or paste.gg. |
| An address you give | That address | When you add a skin from a link, or make an instance from a link. |
| Modrinth | `api.modrinth.com` | If [Runtime boost](/help/runtime-boost) is on for an instance: asking which performance mods fit, and downloading them. |
| Discord, on your own PC | No address | Only if you turn on **Show on Discord that I am playing**. Portal talks to the Discord app on your PC, not to Discord's servers. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | If you connect Google Drive: signing in, and keeping the worlds you share there. Also when you fetch a shared world from a friend's Drive. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | During first-time setup: the picture for the newest Minecraft version, from Mojang's patch notes. |
| Microsoft | `aka.ms` | During setup, if **Visual Studio Runtime** is selected: the installer downloads Microsoft's Visual C++ runtime. |

The [classic window](/help/find-your-way#the-classic-window) has a few features the main window does not. If you use them there, Portal also contacts Imgur (`api.imgur.com`) to upload a screenshot, and Feed The Beast, ATLauncher and Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) to browse and install their packs.

## What your friends can see

This applies once you are signed in to Modrinth. Without a Modrinth sign-in, nobody sees anything.

- **That Portal is open.** Always, while you are signed in.
- **The name of the instance you are playing.** On by default. Turn off **What I am playing** in **Settings**, under **Sharing and privacy**. Friends then only see that you are online.

To not be seen at all, sign out of Modrinth, on the Friends page or in **Settings**, under **Account**.

## What Portal adds to the game

When you play, Portal attaches a small helper of its own to Minecraft. It reads the list of players in a multiplayer game, so the Friends page can show people you met. It reads this on your PC only and opens no connection of its own.{{#accounts}}

While your play statistics are on, a second helper asks the server you are playing on for your statistics, the same way the game's Statistics screen does, about a minute after you join and every 2 hours after that. It talks to nothing but that server. See [Play statistics](/help/play-statistics#on-servers).{{/accounts}}

## Your Microsoft account

Portal never sees your password. You sign in on Microsoft's own page in your browser, and Microsoft hands Portal a token. The token is kept on your PC, in your launcher data folder.

## Your Modrinth account

Also signed in to in your browser. The token is kept in `portallauncher.cfg` in the data folder, and is only ever sent to Modrinth's own servers.

## Changing where Portal goes

**Settings**, under **Network**, has a proxy setting, and lets you change the version list server, the game assets server and where logs are uploaded. Leave the server addresses alone unless you know why you are changing them.
{{#accounts}}

## The Portal account service

Your [Portal account](/help/portal-account) lives on a service of Portal's own at `api.portallauncher.com`. It runs on Cloudflare. This is what it is told and what it keeps.

| What | In detail |
|---|---|
| Who you are | Your Minecraft ID and name. No password and no email address. From the launcher, your Microsoft and Minecraft sign-in never goes to Portal. If you sign in to the website with Microsoft, Microsoft gives Portal a sign-in that only works with Xbox Live. Portal uses it once, to learn your Minecraft ID, and does not keep it. |
| A daily check-in | Once a day the launcher says which operating system and which Portal version it is. Portal keeps daily totals from this with no names on them: active and new accounts, operating systems and launcher versions. If you {{^release.asksHelp}}keep play statistics{{/release.asksHelp}}{{#release.asksHelp}}help make Portal better{{/release.asksHelp}}, your Portal version and the country you connect from are kept with them too. |
| Signed-in devices | The name the launcher gave each one and when it was last used. Sign-in tokens are stored only as a hash. No IP addresses are stored. |
| Friends | Your friends, requests and blocks. Invites are kept for 30 minutes, and invites to a pack for 7 days. |
| What friends see | Whether you are online and what you are playing, unless you turn off **Show friends what I'm doing**. |
| An open world | That a world is open and who is joining it, only while it is open. Portal holds no address for it, and the game itself does not pass through Portal. |
{{#config.sharedWorlds}}| Shared worlds | Its name and Minecraft version, who can join or host it, who has it open, and who made the last 200 saves and when. Which PCs have a copy, as random words. Never the world. See [Share a world](/help/shared-worlds). |
{{/config.sharedWorlds}}| What you sync | The settings and lists you choose to keep in step between PCs. |
| Modrinth | If you connect it: your Modrinth ID and name. The sign-in is used once to ask Modrinth whose it is, and is not kept. If you ask for the Creator badge, Portal looks at what you have published there that everybody can see, and how often it was downloaded. |
| Reviews | What you answered, your words, who may read them, how long you had played and on which version. An answer nobody may read is kept too, because it counts in the rating. Who you marked as helpful or reported is kept, and not shown to others. |
| Creators you follow | The list, so it is the same on all your PCs. |
| Your profile | What you wrote (a description, your nickname, pronouns, a place), who may see each part, your [badges](/help/badges) and which of them you show, the names, capes and skins Portal has seen, the day your Minecraft profile was made, which the launcher asks Minecraft for, and a summary for your friends: lifetime hours for each year, what you do most, and the packs you play most. The day you first did something, such as finding diamonds, is saved with it, but not shown on your profile. The summary is sent every third day at most, only while others than you may see your page, and never says how much you were away. See [Your profile](/help/your-profile). |
| Accounts you connected | For your profile, only if you connect them: the site, your name there and the number the site knows you by. If you connect Discord, also the checked accounts you linked there. The sign-in is used once, to ask whose account it is, and is not kept. For Twitch and Bluesky, Portal also asks the site whether the account is verified: when you connect it, and about once a week after that. |
| Your lifetime record | While play statistics are on, also when you sync nothing: your hours for each month and each instance, the hours and counters of each world, your firsts, and two totals for each PC: how long you were at the keyboard and how long away. It keeps your lifetime hours right between PCs. No other player sees it, and it goes when you delete your statistics. |
| Skins on your profile | Which skin you wore from which day, and older ones you added. Everyone can see them, except the ones you hide. Portal keeps the name Mojang gave the picture, never the picture itself. |
| Comments | The comments you wrote and the ones on your profile, with the day and who wrote them. |
{{#config.messages}}| Messages to friends | Only while one waits for a friend who is away, for 30 days at most, or for your own PC when you wrote it on the website. The conversation is on your PC and your friend's. If you report messages: the ones you picked. |
{{/config.messages}}| People | Who you follow and who follows you. |
| Players you look up | When you open the profile of any Minecraft player while signed in, Portal gets that player's name, skin and cape as Mojang signed them, to keep a history of what changed. It is not kept who looked. Your own history is part of your profile. Everyone can see it, except the names and skins you hide. |
| Reports | If you report what somebody wrote or a skin: what it was, why, and that it was you. The person is not told. |
{{^release.asksHelp}}| Play statistics | On for a new account until you turn them off: each session, when and for how long, the pack and its mods, how it ended, the public servers you joined and the friends you played with, Minecraft's own counts from your worlds and servers, which Portal features you use and what kind of PC you have. Also how long the game took to start, how much memory and which Java it was given, how many screenshots you took and how many other people were in a session. For each instance: its Minecraft version, loader, mods, how many resource and shader packs it has, and the shader that is on. For a crash: its exit code, the mod the crash report blamed and whether Fix it worked. Never world names, seeds, coordinates or chat. See [Play statistics](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Play statistics | On for a new account until you turn them off: each session, when and for how long, the pack and its mods, the public servers you joined and the friends you played with, and Minecraft's own counts from your worlds and servers. Also how long the game took to start and how many screenshots you took. For each instance: its Minecraft version, loader, mods, how many resource and shader packs it has, and the shader that is on. Never world names, seeds, coordinates or chat. See [Play statistics](/help/play-statistics). |
| What helps make Portal better | {{^release.helpsFromStart}}Only after you say yes, during setup or in Settings: {{/release.helpsFromStart}}{{#release.helpsFromStart}}On unless you turn it off, during setup or in Settings: {{/release.helpsFromStart}}how many times a day you use Portal's features, what kind of PC you have (the names of its processor and graphics cards and which one the game ran on, system, memory, processor cores, screens, and the memory and Java the game was given), when you first had an instance, pressed Play and saw the game come up, or what stopped it, how each start of the game went and how long it took, whether the PC or Portal went off while you played, whether a server's numbers were counted, how each session ended, and for a crash when it was, the Minecraft version, the loader, its exit code, the mod the crash report blamed and whether Fix it worked. {{#release.helpsFromStart}}It also sends the frame rate, how many mods the game had, what kind of crash it was, where in Discover you installed something, how often a search found nothing (never what you searched for), and which installs, updates, imports, sign-ins and tries to join a friend failed, and why. While you keep play statistics, it also says which pack each start was of. The launcher also fetches a list of how long packs take to start, the same for everybody, to show it beside yours. {{/release.helpsFromStart}}Your PC's details go when you sign in and when they change. The names can be turned off alone. An account from before Portal asked had one switch for this and statistics together: if it was on, that counts as your yes. Never files, logs or chat, and never a serial number or the name of your PC. |
{{/release.asksHelp}}

Friends who join each other's world connect directly, so they can see each other's IP address. If a direct connection is not possible, the launcher may use a relay run by Cloudflare.

Portal has one admin, the person who makes it. The admin can see names, who is online, what is being played, which worlds are open, each player's statistics and what they send to help make Portal better. Searching for a person, opening their account and looking at their statistics are each written to a log.

You can see all of it, download it and delete it. See [Download or delete your account data](/help/account-data).
{{/accounts}}

## This website

The website counts visits without cookies, through its host, Vercel. Its fonts, pictures and sounds come from the site itself. The color and theme you pick are remembered in your own browser, and nowhere else.{{#accounts}} If you sign in to the website, it keeps one cookie for that sign-in, which the page's own scripts cannot read, and one more for the language you choose, if you choose one.{{/accounts}}{{^accounts}} Its only cookie holds the language you choose, and only if you choose one.{{/accounts}} More on the [privacy page](/privacy).

## Reading the code

Portal is open source under GPL-3.0. Everything above can be checked in the [source code](https://github.com/{{config.repo}}).
