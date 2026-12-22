// Facts the pages are built from.
export default {
  origin: "https://portallauncher.com",
  repo: "Portal-Launcher/PortalLauncher",
  // The Download button's file: one address that never changes, on its own release. Its SHA-256 is written here, so
  // the site only ever sends people to the installer that was meant: a build that goes live stops when the file at
  // that address is another one. A new installer means a new line here, in the same change.
  installer: { name: "PortalLauncherInstaller.exe", sha256: "b357aa0c09153870ab3404e82776281867851dbc16b740b529fcd2ec3fe843fc" },
  // For anything that should not be said in a public issue.
  contact: "help@tinsley.dev",
  // Portal's community: questions, sharing packs, and talking to the maker.
  discord: "https://discord.gg/rP5Zq6z3tA",
  // Where the account pages send their requests.
  api: process.env.PORTAL_API ?? "https://api.portallauncher.com/v1",
  // Portal accounts are built but not open yet. Turn this on in the same deploy that the
  // launcher release with accounts goes out: it shows Sign in, and changes what /privacy says.
  accounts: process.env.PORTAL_ACCOUNTS ? process.env.PORTAL_ACCOUNTS === "1" : false,
  // Signing in with Microsoft on the website, for a phone or any computer without the launcher. The website's own
  // functions in api/microsoft do what the launcher does, so it is on wherever accounts are.
  // PORTAL_MICROSOFT=0 hides it.
  microsoft: process.env.PORTAL_MICROSOFT !== "0",
  // Turn this on (PORTAL_SIGNED=1) in the deploy after the first signed release: the pages then stop saying the
  // installer is unsigned and that Windows warns about it.
  signed: process.env.PORTAL_SIGNED === "1",
  // SignPath Foundation's free certificate: the code signing policy page (/code-signing), the links to it and the
  // SignPath credits. Off while Portal has no SignPath certificate. To bring it all back, set PORTAL_SIGNPATH=1 and
  // take the /code-signing redirect out of vercel.json in the same deploy (the build stops if both are there).
  signPath: process.env.PORTAL_SIGNPATH === "1",
};
