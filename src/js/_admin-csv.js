// The lists and charts on screen as one file for a spreadsheet: every table of the page, under the heading it stands under.
import { t } from "./_say.js";

const cell = (text) => {
  // a value that starts like a formula is kept from being one: names of packs and mods are written by anybody
  const s = text.replace(/\s+/g, " ").trim(),
    safe = /^[=+\-@]/.test(s) && !/^[-+]?[\d.,\s%]+$/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};
export function save(box, name) {
  const lines = [];
  for (const table of box.querySelectorAll("table")) {
    const head = table.closest("section")?.querySelector("h2")?.textContent;
    if (lines.length) lines.push("");
    if (head) lines.push(cell(head));
    for (const row of table.rows) lines.push([...row.cells].map((c) => cell(c.textContent)).join(","));
  }
  if (!lines.length) return false;
  // the mark at the start tells Excel which letters these are
  const href = URL.createObjectURL(new Blob([`\uFEFF${lines.join("\r\n")}\r\n`], { type: "text/csv" })),
    a = document.createElement("a");
  a.href = href;
  a.download = `${name}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 60_000);
  return true;
}
export const SAVE = t("adm.csv");
