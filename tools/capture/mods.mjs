// The mods of Cherry Valley SMP. Their names are the ones players know; the files, numbers and pictures are made up
// here, so nothing is fetched and nobody's art is in a picture. What each is for is in words.json, in every language.
// slug: name, version, newer version ("" when it is up to date), its picture: which art, middle (0..1), size (of its height)
export const mods = {
  appleskin: ["AppleSkin", "3.0.6", "", "shelf/autumn-morning", 0.7, 0.68, 0.36],
  balm: ["Balm", "21.0.68", "", "shelf/meadow-noon", 0.7, 0.32, 0.5],
  "chat-heads": ["Chat Heads", "0.15.7", "", "shelf/village-evening", 0.26, 0.5, 0.42],
  "cloth-config": ["Cloth Config", "15.0.166", "", "shelf/red-canyon", 0.72, 0.42, 0.5],
  continuity: ["Continuity", "3.0.0", "", "worlds/ocean", 0.56, 0.52, 0.5],
  entityculling: ["EntityCulling", "1.12.1", "1.12.3", "shelf/hollow-woods", 0.73, 0.14, 0.27],
  "fabric-api": ["Fabric API", "0.116.17", "0.116.19", "shelf/desert-night", 0.67, 0.42, 0.34],
  "farmers-delight": ["Farmer's Delight", "3.3.6", "", "shelf/village-evening", 0.73, 0.62, 0.34],
  "ferrite-core": ["FerriteCore", "7.0.3", "", "worlds/copper", 0.51, 0.36, 0.36],
  "forge-config-api-port": ["Forge Config API Port", "21.1.6", "", "shelf/ember-hall", 0.4, 0.52, 0.28],
  immediatelyfast: ["ImmediatelyFast", "1.6.15", "", "worlds/winter", 0.66, 0.17, 0.36],
  iris: ["Iris", "1.8.13", "1.8.14", "shelf/amethyst-cave", 0.72, 0.28, 0.5],
  jade: ["Jade", "15.10.6", "", "worlds/jungle", 0.72, 0.4, 0.42],
  jei: ["Just Enough Items", "19.51.0", "19.52.1", "shelf/brass-works", 0.68, 0.36, 0.48],
  lambdynamiclights: ["LambDynamicLights", "4.8.12", "", "shelf/blue-fungus", 0.53, 0.33, 0.34],
  lithium: ["Lithium", "0.15.2", "0.15.4", "worlds/nether", 0.31, 0.46, 0.28],
  modmenu: ["Mod Menu", "11.0.5", "", "shelf/cherry-spring", 0.71, 0.4, 0.34],
  "mouse-tweaks": ["Mouse Tweaks", "2.26", "", "worlds/sky", 0.7, 0.42, 0.4],
  "simple-voice-chat": ["Simple Voice Chat", "2.6.22", "", "shelf/river-dusk", 0.77, 0.52, 0.32],
  sodium: ["Sodium", "0.8.13", "0.8.15", "shelf/snow-peaks", 0.57, 0.36, 0.46],
  terralith: ["Terralith", "2.6.2", "", "worlds/castle", 0.55, 0.34, 0.5],
  waystones: ["Waystones", "21.1.48", "", "worlds/portal", 0.73, 0.4, 0.58],
  "xaeros-minimap": ["Xaero's Minimap", "26.4.2", "26.5.0", "worlds/end", 0.43, 0.3, 0.46],
  "xaeros-world-map": ["Xaero's World Map", "1.47.0", "1.48.0", "worlds/cherry", 0.72, 0.55, 0.42],
  zoomify: ["Zoomify", "2.15.2", "", "shelf/glowing-reef", 0.76, 0.6, 0.34],
};
export const projectOf = (slug) => "Site" + slug.replaceAll("-", "").slice(0, 12);
