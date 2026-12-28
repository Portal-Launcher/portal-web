# The site in more languages

portallauncher.com is written in English and translated into the languages Portal itself speaks. A page that is translated is built at its own address in that language (`/de/download`, `/de/help/install`, `/de` for the home page). A page that is not translated yet stays English, and a translated page links to it with `hreflang="en"`, so nobody meets a page that is not there. English never moves: every English address is the one it always was.

Each language comes from the launcher's own list, `languages.json` here, which is a copy of the launcher repository's `i18n/languages.json`, byte for byte (`npm test` says so when the two differ). The site speaks the entries with `"web": true`.

## What is where

```
i18n/
  languages.json             every language, from the launcher (do not edit here)
  en_US/site.json            the words every page shares, in English
  de/site.json               the same words in German
  de/pages/download.html     src/pages/download.html in German
  de/help/01-install.md      src/help/01-install.md in German
```

Folders are named by the language's `code` (`de`, `pt_BR`, `zh_CN`). Addresses use its `path` (`de`, `pt-br`, `zh-cn`). A page or article keeps its English file name, so one page has the same name, and the same address after the language, everywhere.

## Translating a page or a help article

1. Copy the English file (`src/pages/faq.html`, `src/help/06-add-mods.md`) to the same name under `i18n/<code>/pages/` or `i18n/<code>/help/`.
2. Add a first line `source: ` and the English file's fingerprint. `npm run i18n -- <code>` lists what is missing, and `node tools/i18n-check-one.mjs <english> <translation>` says the fingerprint to use.
3. In the head (the lines above `---`), translate `title`, `seo`, `description`, `keywords` and `section`, and in a guide also `lead`, `card`, `say`, `picalt`, `shotalt`, `end` and the words after the `|` in `go`. Translate only those. A guide without them is not built, and its English page stands. Every other line is copied as it is: it says how the page is built, and always comes from the English anyway.
4. In the body, translate what a reader sees and hears: the text, and the values of `alt`, `title`, `aria-label` and `placeholder`. Keep exactly as they are:
   - every HTML tag, class, id, `data-` attribute, `href` and `src`;
   - every template tag: `{{release.version}}`, `{{> partial}}`, `{{img name …}}` (its `alt="…"` is translated), `{{icon name}}`, and the pairs `{{#flag}}…{{/flag}}` and `{{^flag}}…{{/flag}}`, whose words are translated and which may move only as a whole;
   - in Markdown, the headings' levels and how many there are (each heading takes the English one's id, so `/help/install#on-a-mac` lands in every language), and every link's address, code span and code block.
5. Links to the site's own pages stay English (`/download`). The build sends each one to the page in its language where there is one.
6. Use the glossary for your language, `i18n/glossary/<code>.json` in the launcher's repository, and the launcher's own words for anything it names (a button, a page, a setting): `grep -A1 '<source>Find the mod that breaks it</source>' i18n/launcher/<code>.ts` in the launcher's repository. The launcher, its installer and the site say the same thing the same way.
7. A translated privacy page starts its body with a `<p class="legal-note">` that says the English is the one that applies. The build puts it at the head of the page, and writes one from `privacy.english` in site.json if it is missing.

The changelog's release notes come from GitHub in English. A translated changelog shows them as they are, under a line that says so, and with `lang="en"` for screen readers. The year in Portal, invite and status pages and the guide to finding what broke a modpack are English only: their scripts, or the server, write whole English sentences into them.

## The shared words: site.json

`i18n/en_US/site.json` holds every word the header, the footer, the shared parts (`src/partials`) and the scripts (`src/js`) show, keyed by a short name that does not change. A language's own file has the same keys. A key it does not have yet shows in English, never as its key. A part names its words as `{{t.foot.faq}}` (or `{{t.foot.new release.version}}`, with what goes in `%1`), and a script as `t("foot.faq")`; the build puts the words in, so a page in any language fetches nothing to say them. A key the English does not have stops the build.

- `%1` and `%2` are what the page fills in (a version, a list of systems, an address). Keep each one, anywhere in the sentence.
- Keep the HTML tags a string has (`<strong>`, `<br>`, `<a class="link" href="%1">`), and their attributes. Add none.
- No straight double quote (`"`) outside a tag: these words also go into attributes. Use the language's own quotation marks („…“, «…», 「…」).
- An `&` on its own is written `&amp;`, and `<` or `>` in the text `&lt;` and `&gt;`.
- A key that ends in `.one` and `.other` is a word that changes with a number. A language has the forms its own grammar has, as `Intl.PluralRules` names them: Russian `.one`, `.few`, `.many` and `.other`, Japanese, Chinese and Korean `.other` alone. All of them, or none, so a page never shows half of one.
- `pal.themeWords` and `pal.soundWords` are what people type to find an action in the search box. Give the words people in your language would type, and keep the English ones too.
- `lang.later` is shown in your language beside your language's name, on pages that are not in your language yet.
- `ld.*` are what search engines and answer engines read about Portal: say exactly what the English says.

## The account and admin pages: account.json and admin.json

These pages are the English ones with other words in them, so they are translated by their word file alone: `account.json` for signing in, connecting an account and the account pages, `admin.json` for the admin page. Their keys work as those of site.json do, and `i18n/en_US/account.notes.md` says where a word stands and what goes into `%1` where the word itself does not.

- What the account service answers comes in English. `src/js/_answers.js` looks each sentence up and says it in the page's language, `src/js/_capes.js` does the same for what a cape was for. A new sentence in the service needs a line there and a key.
- What players write (names, descriptions, comments, reviews, collections) stays as they wrote it.
- `test/i18n.test.mjs` finds English written straight into a script. `MARK_WORDS=1 npm run demo` puts ⟦⟧ around every word that comes from a word file, so what is left over shows on the page.

## Checking

```
npm run i18n            every language: pages, articles and site.json keys done, how many are out of date, and how much of the site that is
npm run i18n -- de      one language, file by file: what is missing, what is out of date, what would break
node build.mjs          builds every language, and names what is out of date
npm test                checks every translation, and the built pages in every language
```

A translation made from English that has changed since is out of date. It still builds, since it is mostly right, but `npm run i18n` and the build name it until its `source:` line is brought up to the English's fingerprint, after the change is translated. One that would show broken (a `{{#flag}}` without its end, a template tag the English does not have) is not built at all, and the build says why.

## Who gets which language

A browser says which languages its person reads, best first, with every request. When the first one is a language the site has and the visitor has not chosen one, the site sends them to that language's version of the page they asked for, if there is one (a temporary 307 redirect). `es-MX` goes to Spanish, `pt-PT` and `pt` to Brazilian Portuguese, and `zh-CN`, `zh-SG` and `zh-Hans` to Simplified Chinese; `zh-TW`, `zh-HK` and `zh-Hant` stay English, since they read Traditional characters. Search engines send no languages and keep no cookies, so they always see the page the address names, and learn the others from each page's `hreflang` links and the sitemap.

The language picker in the footer, and behind the globe in the bar, sends a visitor to the same page in the chosen language, or in English where it has none yet. Its links carry `?lang=`, which sets a `lang` cookie for a year, so the choice works without a script and from then on outranks the browser's language. Choosing English counts as a choice too.

All of this runs in Vercel's routing, before a page is sent, so it costs a visitor nothing. The redirects and the cookie come from `rules()` in `tools/_i18n.mjs`, which writes them for exactly the pages that were built, so a visitor is never sent to a page that is not there. Vercel reads `vercel.json` before it builds, so `node build.mjs` on your own computer writes them into `vercel.json`: commit it with the translations. A build on Vercel checks the committed rules, and stops if one would send somebody to a page it does not have; the check on GitHub stops if they are behind.

## Type

The biggest lines on the home page are sized for the English. `src/css/home.css` ends with how much smaller a language's longer line is drawn (`--fit`, `--fit-push`, `--fit-last`); look at the home page on a computer and on a phone after changing one of those lines.

Russian pages load the Cyrillic of Inter and JetBrains Mono, and Oswald for headings, since Anton has no Cyrillic (`tools/fonts.mjs` says why Oswald). Chinese, Japanese and Korean pages use the system's own fonts, with no letter-spacing or capitals forced on them. Each script's rules are in `src/css/_latn.css`, `_cyrl.css` and `_cjk.css`, and only its own pages load them (`site-latn.css` and the others), so an English page loads nothing more.

## A new language

1. Add it to `i18n/languages.json` in the launcher's repository, with `"web": true`, its `bcp47` tag, its `path`, its `script` and, if other locale tags should reach it, `also`. Copy that file here.
2. If its script is not Latin, Cyrillic or CJK, add a stylesheet for it (`src/css/site-<script>.css`, importing `site.css` and its own rules), name it in `SHEETS` in `tools/_i18n.mjs`, and add its fonts to `tools/fonts.mjs` if the site's fonts lack its letters. A script written right to left gets `dir="rtl"` by itself.
3. Translate `site.json` and at least one page. Until a language has a page, the picker does not offer it.
4. Take the launcher's pictures in it: `npm run pictures -- <code>` (README.md, Pictures), after adding its words to `tools/capture/words.mjs`. `npm test` fails until they are there, unless the language is named in `WAITING` in `test/pictures.test.mjs`: its pages then show the English pictures. Malay and Filipino are waiting for theirs. Take the name out when the pictures are in.
5. `node build.mjs`, `npm test`, and commit the translations with `vercel.json`.

The share pictures for a translated page are made by `node tools/og.mjs` too, with the title in its language (`src/static/og/de-download.jpg`). Until it has one, a translated page shares the site's own picture.
