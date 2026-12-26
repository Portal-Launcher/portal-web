// Who is in the pictures. Nobody here exists: the names are the site's own and the ids are made up.
// skin: a file in skins/. slim: thin arms.
export const me = { id: "5f0c2b8e1d744a9b9c3e7a21d6f48b10", name: "Marlow", skin: "makena", slim: true };
export const people = [
  { id: "a41c7d02e95b4f3896d1c0b87e2f5a61", name: "Novaa", skin: "ari", slim: true },
  { id: "b7e3094fd1a84c26a5f07b91c3d8e652", name: "KelpForest", skin: "kai", slim: false },
  { id: "c90d5b7a3e6f4182bd24e8a7f1069c73", name: "brickmason_", skin: "efe", slim: true },
  { id: "d25f8e61b0c74a9d83e6f4a2197b5c84", name: "Juniper", skin: "alex", slim: true },
  { id: "e68a1c93f7d24b05914cb3e80d5f7a95", name: "Wren", skin: "zuri", slim: false },
  { id: "f1b94e27a8035d6c72fa9d1e64c3b0a6", name: "Dusk", skin: "noor", slim: true },
  { id: "0c72d5e8493f4ab1a60e8f7d2b91c4b7", name: "Mossback", skin: "sunny", slim: false },
  { id: "19e4b06d7c8a4f52b3d7a05e9f82c6c8", name: "Halcyon", skin: "steve", slim: false },
  { id: "2ad8f39b5e174c60844fb1c6e07a93d9", name: "Pim", skin: "sunny", slim: false },
];
export const modrinthId = (p) => "mr" + p.id.slice(0, 6);
// How long those who are in a game have been at it, in minutes.
export const playing = { Novaa: 84, KelpForest: 51, brickmason_: 23 };
export const dashed = (id) => id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
