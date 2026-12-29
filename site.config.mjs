// Facts the pages are built from.
export default {
  origin: "https://portallauncher.com",
  repo: "Portal-Launcher/PortalLauncher",
  // The Download button's file: one address that never changes, on its own release. Its SHA-256 is written here, so
  // the site only ever sends people to the installer that was meant: a build that goes live stops when the file at
  // that address is another one. A new installer means a new line here, in the same change.
  installer: { name: "PortalLauncherInstaller.exe", sha256: "fba09538fd73ad1566908c3c893ccc3a2896b68493d920cfd0eb696f037c8218" },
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
  // Your year in Minecraft, the page /stats: finished, and kept back for the end of the year. Until PORTAL_YEAR=1 the page
  // is not built, nothing links to it, and vercel.json sends its address to the settings (take that redirect out to show
  // it: the build stops if both are there). Statistics are gathered all the same.
  year: process.env.PORTAL_YEAR === "1",
  // Worlds friends keep going together: their guide, and what /privacy says about them. The build turns this on by
  // itself once a release after 2.2.0 is out. PORTAL_SHARED_WORLDS=1 shows it earlier, 0 hides it.
  sharedWorlds: process.env.PORTAL_SHARED_WORLDS === "1",
  // What /privacy, the rules and the help say about messages between friends. The build turns this on by itself once a
  // release after 2.3.2 is out. PORTAL_MESSAGES=1 shows it earlier, 0 hides it. The messages themselves need no flag:
  // the account page shows them as soon as the service has them on (the switch on the admin page).
  messages: process.env.PORTAL_MESSAGES === "1",
  // Their second part, a world waiting in somebody's own Google Drive. PORTAL_GOOGLE_DRIVE=1 once a released launcher
  // offers it. Google reads /privacy before that, so it may be on a little earlier. It needs the line above.
  googleDrive: process.env.PORTAL_SHARED_WORLDS === "1" && process.env.PORTAL_GOOGLE_DRIVE === "1",
  // Turn this on (PORTAL_SIGNED=1) in the deploy after the first signed release: the pages then stop saying the
  // installer is unsigned and that Windows warns about it.
  signed: process.env.PORTAL_SIGNED === "1",
  // SignPath Foundation's free certificate: the code signing policy page (/code-signing), the links to it and the
  // SignPath credits. Off while Portal has no SignPath certificate. To bring it all back, set PORTAL_SIGNPATH=1 and
  // take the /code-signing redirect out of vercel.json in the same deploy (the build stops if both are there).
  signPath: process.env.PORTAL_SIGNPATH === "1",
};
