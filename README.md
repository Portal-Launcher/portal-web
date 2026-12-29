<p align="center">
  <a href="https://portallauncher.com"><img src="src/static/og.jpg" alt="Portal Launcher. Step through." width="720"></a>
</p>

<h1 align="center">portallauncher.com</h1>

<p align="center">
  The home of <a href="https://github.com/Portal-Launcher/PortalLauncher">Portal Launcher</a>: a free, open-source Minecraft launcher for Windows, macOS and Linux, made for playing with friends.
</p>

<p align="center">
  <a href="https://portallauncher.com">Website</a> ·
  <a href="https://portallauncher.com/download">Download</a> ·
  <a href="https://portallauncher.com/help">Help</a> ·
  <a href="https://github.com/Portal-Launcher/PortalLauncher/releases">Releases</a>
</p>

---

The site is made to feel like the launcher itself. It uses the launcher's colors, fonts and seven accents, has a light theme as well as the dark one, and steps through a portal on the way in. Every picture of the launcher is a real capture of the launcher running, never a mockup.

It is plain HTML, CSS and a little JavaScript, with no framework. Pages are small, quick on a phone, and still work with motion turned down, scripts turned off, or no graphics card to draw the portal.

## Run it

```
npm ci
npm run dev
```

The site is then at http://localhost:3000, and it rebuilds when you save a file.

| Command | What it does |
|---|---|
| `npm run dev` | Serves the site and rebuilds on every change |
| `npm run build` | Builds the site into `dist/`, and stops on a broken link or a missing picture |
| `npm test` | Checks contrast for every accent in both themes, the site search, and the built pages |
| `npm run i18n` | Says how far each language has got, and what in it is out of date |
| `npm run format` | Lays out the scripts the way the rest of them are |
| `npm run demo` | The site with accounts on, against a copy of the accounts service on your own PC, its live line and messages included |

## Where things are

| Folder | What is in it |
|---|---|
| `src/pages` | One file per page. The lines above `---` set its title, description, and the CSS and JS it loads. |
| `src/help` | Help articles in Markdown |
| `src/partials` | The header, footer and page shell, used with `{{> name}}`. Their words are in `i18n`. |
| `src/css`, `src/js` | Styles and scripts. A file that starts with `_` is a shared part. |
| `src/img`, `src/fonts`, `src/sound` | Made by the scripts in `tools/`. Not edited by hand. |
| `i18n` | Every page and article in the other languages, and the words the pages share ([i18n/README.md](i18n/README.md)) |
| `tools` | The scripts that capture the launcher and make the pictures, fonts and sounds |
| `test` | The checks `npm test` runs |

## A new help article

Add a Markdown file to `src/help`. The number at the front sets its place and is left out of its address, so `06-add-mods.md` becomes `/help/add-mods`.

```
---
title: Add mods
description: One sentence on what the article covers.
section: Mods
---
```

On the next build it is in the help index, the sidebar, the search and the sitemap.

## Languages

The site speaks the languages the launcher does: English at the addresses it always had, and each other language under its own (`/de/download`). A visitor whose browser asks for one of them first is sent to it, a choice in the language picker is kept for a year, and a page that is not translated yet stays English. How to translate a page, how the redirects work and how to add a language are in [i18n/README.md](i18n/README.md).

## Pictures

The launcher pictures are taken from the launcher itself with a made-up library, in every language the site speaks, and each page shows the ones in its own language. One command takes them all again, after a release or when a language is new:

```
PORTAL_LAB_EXE=<lab build>/portallauncher.exe PORTAL_REPO=<launcher repo> npm run pictures
npm run pictures -- de ja            # only these languages
npm run pictures -- de --set=mods    # one set of pictures, once more
npm run pictures -- --fresh          # everything, even what is there already
```

It works through every language in `i18n/languages.json` that has `"web": true`, two at a time (`WORKERS=1` for one, on a computer that has other work to do), and goes on where it stopped when it is started again. The window is drawn by the launcher's own files at a release's tag (`RELEASE` in `tools/capture/window.mjs`, which also lists the few things a picture shows differently, such as no snow in December). The program under it is a lab build of the launcher (`tools/dev/LAB.md` in its repository), which never shows a window. `PORTAL_ART` names the folder with the paintings the library is made of (`worlds/` and `shelf/`).

In `tools/capture`, `steps.mjs` says what is visited and photographed, `fixture.mjs` makes the library, `discover.mjs` lists made-up packs with the site's own art, and `mods.mjs` and `words.mjs` hold the mods and what they say about themselves in each language. At the end it names every word the launcher cut off or drew over another one, by language and page, and every picture that looks unlike the same one in the other languages, such as one whose art had not loaded: look at the pictures too.

`tools/images.mjs` cuts the close-ups and writes `src/img` (English), `src/img/<code>` (the others) and `src/images.json`. A page names a picture, `{{img home sizes="100vw" alt="..."}}`, and gets the one in its language, so pages stay the same when the pictures are taken again. `placeholders.mjs` gives each picture its average color to show while it loads.

The world scenes behind the home page are made with AI image generation, and the credits page says so. `tools/og.html` is the picture shown when the site is shared: open it at 1200 by 630 and save it as `src/static/og.jpg`.

A new page shares the site's own picture until it has one of its own. `node build.mjs && node tools/og.mjs` makes the missing ones from `tools/og.html`, with each page's title on it. It needs Chrome or Edge.

## Logos

The logo files are cut from the launcher's own banner art, so they always match the app's icon:

```
node tools/brand.mjs <launcher repo>
```

That writes the press kit in `src/static/brand` (square logos up to 1024 by 1024, the wordmark, and all of them in one zip), the 48 and 96 pixel favicons in `src/static`, and `src/root/favicon.ico`. The [press page](https://portallauncher.com/press) offers them for download, and the structured data names the 1024 logo, so search engines show it beside the site.

## A new release of Portal

The build asks GitHub for the latest release and puts its version, size and checksum on the pages, falling back to `src/release.json` when GitHub cannot be reached. Redeploy after a release to pick it up.

Which systems the pages name comes from the release too: macOS once it has a Mac disk image, Linux once it has an AppImage. Until then the pages, `llms.txt` and the structured data say Windows. `PORTAL_PLATFORMS=all npm run dev` shows the site as it will be once both are out.

Text files in `src/root`, such as `llms.txt`, are filled in like pages, so `{{release.version}}` and `{{#accounts}}…{{/accounts}}` work there too.

## Stars, downloads and what players say

The build asks GitHub for the launcher's stars and its downloads, and keeps them in `src/github.json` for when GitHub cannot be reached. Downloads are GitHub's own total for every file in every release, the number its download badge shows. That counts every file fetched, the updater's too, so the pages call it downloads, never players or installs. The page then brings both numbers up to date from GitHub's API when it can.

Quotes from players go in `src/testimonials.json`, and the home page shows a section for them once there is one:

```json
[{ "quote": "What they said, word for word.", "name": "Their name or handle", "where": "on GitHub", "source": "https://link-to-where-they-said-it" }]
```

Only real quotes, with a link to where each was said. The build stops on one without a link.

## Short links for each place Portal is posted

`vercel.json` sends a few short addresses to the home page, one for each place Portal is listed, so a post can carry a link that is easy to read and tells where visitors came from:

| Link | Use it on |
| --- | --- |
| portallauncher.com/ph | Product Hunt |
| portallauncher.com/reddit | Reddit posts |
| portallauncher.com/yt | YouTube descriptions |
| portallauncher.com/hn | Hacker News |
| portallauncher.com/itch | itch.io |
| portallauncher.com/peerlist | Peerlist |
| portallauncher.com/alt | AlternativeTo |
| portallauncher.com/blog | Articles and blog posts |
| portallauncher.com/dc | The Get Portal button on players' Discord status |

Vercel Web Analytics counts visits to the real site, without cookies. `build.mjs` leaves its script off every page with `index: no`, such as accounts, sign-in and invites, whose addresses can say who somebody is. For the short links, `api/go.mjs` sends the visitor on to the home page and tells Portal's account service which link was used, which keeps a count by link and day and nothing about who clicked. The counts are on the admin page's Stats tab, under Where visitors came from. Link previews and crawlers aren't counted.

## Profiles

Somebody's profile is at `portallauncher.com/<number>/<name>`, such as `/18/Robin`. The number says who it is and never changes; the name is there to be read. `/18`, `/18/any-name`, `/user/18` and `/user/18/Robin` all lead to the same person, and the page puts the name they have now in the address. The numbers come from the accounts service (`portal-api`, "Every account has a number"). So no page, language or short link here may be called a number, or `user`. `/404` is the one page that is: it goes on to `/404/-`, which is whoever has that number.

`vercel.json` sends these addresses to `api/person.mjs`. It asks the service whether somebody has the number, answers 404 with the "not found" page when nobody does, and otherwise sends the account page in the visitor's language. Who it is, only the page itself learns, once the visitor is signed in, as at `/player/<id>`. That older address works for ever: it opens the profile, and goes on to the number when the profile says one. A player without a Portal account, and a profile that is closed to whoever looks, stay there.

These pages are `noindex`, so neither they nor the names on them are in the sitemap or in link previews. `npm run demo` answers these addresses as well, with the demo's people.

## Invite links

Portal hands out an invite to a shared pack as `portallauncher.com/join/<invite>`. `vercel.json` sends that to `api/join.mjs`, which fills `src/pages/join.html` in with the pack's name, its icon and who sent it from Modrinth's invite (so a link pasted in Discord shows a small invite card with the pack's picture), or marks the invite as run out. The icon is used only from Modrinth's own hosts, which is why the page's `img-src` allows `https://*.modrinth.com`. The page opens `portal://pack/<invite>` in Portal, offers the download when nothing opens, and links the same invite on Modrinth for Modrinth App users. Modrinth is asked about each invite at most every five minutes, through Vercel's cache.

## Status

`/status` shows whether Portal accounts, friends, Microsoft sign-in, Modrinth and the downloads are answering. `api/status.mjs` checks each with one request, and Vercel keeps its answer for two minutes, so Portal's account service is asked at most about once every two minutes from each Vercel region. A page that can't reach Portal links there.

The page also shows the last 30 days, a bar for each day. Portal's service checks the same things every 30 minutes (a Cloudflare cron, `*/30 * * * *`) and keeps each time a part was down or slow; `api/status.mjs` adds that from `/v1/status/history`. A part that fails is looked at again 20 seconds later and counts only if it fails then too, so a blip doesn't read as half an hour down. A stretch with no checks at all counts as Portal accounts being down, since the database is where each check is kept. With a check every half hour, how long a problem lasted is known to the nearest half hour. Without the history the page shows only how things are now.

## Telling search engines

Bing, and through it ChatGPT search, as well as Yandex, Seznam and Naver, take a list of changed pages through [IndexNow](https://www.indexnow.org). After a deploy is live, build the same commit and run:

```
node tools/indexnow.mjs --changed
```

That sends the pages whose `lastmod` in the sitemap is from the last two days. `--since 2026-12-01` picks the date, no `--changed` sends every page, and `--dry` prints what would be sent without sending it. The key is the file named with 32 hex characters in `src/root`, which the site serves at its root so the search engines can check it. The script never runs as part of a build or a test.

## Accounts

The sign-in, account, year in Portal and admin pages talk to the accounts service in `portal-api`. They are only built when accounts are on:

| Variable | What it does |
|---|---|
| `PORTAL_ACCOUNTS=1` | Builds the account pages and shows Sign in in the header |
| `PORTAL_API` | Where the service is. The default is `https://api.portallauncher.com/v1`. |
| `PORTAL_MICROSOFT=0` | Hides **Sign in with Microsoft** on the sign-in page. It is on by default, for a phone or a computer without the launcher |

Signing in with Microsoft runs on this site's own server, in `api/microsoft/` (a Vercel function), because Minecraft's services turn away calls from Cloudflare, where the accounts service runs. The page gets a code from `POST /api/microsoft/start` and sends the person to microsoft.com/link to type it. It then asks `POST /api/microsoft/finish` until Microsoft says they signed in. The function then proves whose Minecraft account it is, by signing a challenge the page got from Portal, and hands the page that proof, which it trades for its cookie at `/auth/web/proof`. The function itself never speaks to Portal, so each sign-in counts against the address of the person signing in. So a Microsoft sign-in can open the admin page, like the launcher's own link; a code from the launcher cannot. Nothing from Microsoft or Minecraft is kept or sent to the page. The function's log names a step that failed and what it answered, never a sign-in.

Set both in the Vercel project once a launcher release that can sign in is out. Until then, accounts stay off and none of their code is published.

## Code signing

Until a release is signed, the pages say the installer is not, and tell people how Windows' warning works. In the deploy after the first signed release, set `PORTAL_SIGNED=1` in the Vercel project: the warnings go, and the pages say the files are signed. The launcher's repository has a variable of the same name for its release notes.

<!--
  SignPath Foundation, hidden for now. The code signing policy page, its links and the SignPath credits are still
  here, and come back together with PORTAL_SIGNPATH=1 (site.config.mjs). In that same deploy, take the
  /code-signing redirect out of vercel.json: it sends the page's old address to /help/check-your-download while the
  page is off, and the build stops if both are there. Then put this section and the Sponsors one back:

Portal's Windows files are signed for free through SignPath Foundation, and its terms ask for a code signing policy that the home page and the download pages link to. That is [/code-signing](https://portallauncher.com/code-signing), `src/pages/code-signing.html`: what is signed, how a release is built and approved, the team's roles, and what the programs send. The footer links it from every page, and the download page and the home page link it again where they talk about the installer.
-->

## Deploy

Vercel builds every push to `main`. `vercel.json` holds the build command, the redirects from old addresses, and the security and cache headers, including a strict content security policy. If the accounts service moves, add its new address to `connect-src` there. GitHub Actions builds and tests every push as well.

<!--
## Sponsors

Free code signing on Windows provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).
-->

## License

GPL-3.0, the same as the launcher. See [LICENSE](LICENSE).
