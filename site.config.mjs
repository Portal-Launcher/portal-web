// Facts the pages are built from.
export default {
  origin: "https://portallauncher.com",
  repo: "Portal-Launcher/PortalLauncher",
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
  // Portal's Windows files are signed through SignPath Foundation. Turn this on (PORTAL_SIGNED=1) in the deploy after
  // the first signed release: the pages then stop saying the installer is unsigned and that Windows warns about it.
  signed: process.env.PORTAL_SIGNED === "1",
};
