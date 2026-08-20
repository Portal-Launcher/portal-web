# Deploying portallauncher.com

The site is fully static (no build step). It lives at https://github.com/Portal-Launcher/portal-web and deploys on Vercel; every push to `main` redeploys automatically. The domain is registered at Squarespace and points at Vercel:

| Type  | Host | Value |
|-------|------|-------|
| A     | @    | 76.76.21.21 |
| CNAME | www  | cname.vercel-dns.com |

`vercel.json` carries the security headers and cache rules. The sections below are kept as the fallback path if Vercel ever needs replacing.

## Option A: GitHub Pages (alternative, keeps everything in the org)

1. Create a repo in the org, e.g. `Portal-Launcher/portal-web` (public), and push this folder's contents to `main`:
   ```
   cd portal-web
   git init -b main
   git add .
   git commit -m "Portal Launcher website"
   git remote add origin https://github.com/Portal-Launcher/portal-web.git
   git push -u origin main
   ```
2. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The `CNAME` file in this folder tells Pages the custom domain. After the first deploy, Settings > Pages should show `portallauncher.com`; tick **Enforce HTTPS** once the certificate is issued (can take a few minutes).

### DNS records (at your domain registrar)

| Type  | Host | Value |
|-------|------|-------|
| A     | @    | 185.199.108.153 |
| A     | @    | 185.199.109.153 |
| A     | @    | 185.199.110.153 |
| A     | @    | 185.199.111.153 |
| CNAME | www  | portal-launcher.github.io |

Then in repo Settings > Pages set the custom domain to `portallauncher.com` (it reads CNAME automatically on deploy, but setting it in the UI also enables the www redirect and domain verification).

Optional but worth doing: org Settings > Pages > **Verified domains** > add `portallauncher.com`. This prevents domain takeover if the repo is ever renamed.

## Option B: Cloudflare Pages

Faster global CDN and better cache headers, still free. Connect the repo, framework preset "None", no build command, output directory `/`. Add the custom domain in the Pages project; Cloudflare handles DNS if the domain is on Cloudflare.

## After it is live

- Add `https://portallauncher.com` as the Website on the GitHub repo (Settings > General, and the About sidebar).
- Submit the sitemap in [Google Search Console](https://search.google.com/search-console) (verify the domain, submit `https://portallauncher.com/sitemap.xml`). Do the same in Bing Webmaster Tools (it imports from GSC in one click).
- Upload `assets/og-image.png` as the repo's social preview image (repo Settings > General > Social preview) so the repo link previews match the site.
- Test the link preview: paste the URL into Discord. It should show the OG image with the tagline.

## Third-party runtime dependencies

The site loads four pinned libraries from jsdelivr at runtime: GSAP 3.13.0 (+ ScrollTrigger, SplitText), Lenis 1.3.11, and three.js 0.180.0 (via import map). If any of them fail to load, the site automatically falls back to the fully readable "lite" experience, so a CDN outage degrades gracefully instead of breaking the page. To remove the CDN dependency entirely, download those files into `js/vendor/` and update the script tags plus the import map in `index.html`.

## Updating content

- Version numbers, download links, and the star count update themselves from the GitHub API (cached 6 hours in the visitor's browser). The hardcoded fallbacks (currently `1.0.5`) live in `index.html`; bump them occasionally so no-JS visitors and search engines see a current version.
- When a release first ships real Linux/macOS assets, the download cards upgrade automatically. At that point also update the JSON-LD `operatingSystem` field in `index.html` to `"Windows, Linux, macOS"` and refresh the FAQ answer about platforms.
- `sitemap.xml` has a `lastmod` date; update it when you make meaningful content changes.
