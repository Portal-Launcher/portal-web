# portallauncher.com

The website for [Portal Launcher](https://github.com/Portal-Launcher/PortalLauncher): the home page, downloads, help, and the account pages.

It is a static site with no framework. `build.mjs` turns `src/` into `dist/`, and Vercel serves `dist/`.

## Run it

```
npm ci
npm run dev
```

That serves http://localhost:3000 and rebuilds when a file changes. `npm run build` builds once.

## Where things are

| Folder | What is in it |
|---|---|
| `src/pages` | One file per page. The lines above `---` set the title, description, and which CSS and JS the page loads. |
| `src/partials` | The header, footer and page shell. Use one with `{{> name}}`. |
| `src/help` | Help articles in Markdown. |
| `src/css`, `src/js` | Styles and scripts. Files that start with `_` are shared parts. |
| `src/img`, `src/fonts`, `src/sound` | Made by the scripts in `tools/`. Do not edit by hand. |
| `tools` | Scripts that make the pictures, fonts and sounds. |

## Add a help article

Add a Markdown file to `src/help`. The number at the front of the name sets the order and is left out of the address, so `05-add-mods.md` becomes `/help/add-mods`.

```
---
title: Add mods
description: One sentence that says what the article covers.
section: Mods
---
```

The article shows up in the help index, the sidebar, the site search and the sitemap on the next build.

## Pictures

Every picture of the launcher is a real capture, taken with the scripts in `tools/capture` and sample data. `tools/images.mjs` crops them and writes each one at several sizes:

```
node tools/images.mjs <folder of captures> <folder of world art>
```

When the launcher's interface changes, capture again and run this. A page asks for a picture by name, `{{img home sizes="100vw" alt="..."}}`, so the pages do not change.

`tools/og.html` is the picture that shows when the site is shared. Open it at 1200 by 630, and save a screenshot as `src/static/og.jpg`.

## A new release

The build asks GitHub for the latest release and puts its version, size and checksum on the pages. If GitHub cannot be reached, it uses `src/release.json`. Redeploy after a release to pick it up.

## Accounts

The sign-in, account, statistics and admin pages talk to the service in `portal-api`. They are only built when accounts are switched on:

| Variable | What it does |
|---|---|
| `PORTAL_ACCOUNTS=1` | Builds the account pages and shows **Sign in** in the header. |
| `PORTAL_API` | The address of the service. The default is `https://api.portallauncher.com/v1`. |

Set both in the Vercel project. Leave accounts off until a launcher release that can sign in is out.

`npm run demo` runs the site with accounts on, against a copy of the service on your own PC at `127.0.0.1:8791`. Start that from `portal-api` first.

## Deploy

Vercel builds every push to `main`. `vercel.json` holds the build command, the redirects from the old addresses, and the security and cache headers. If the service moves to another address, add it to `connect-src` there.
