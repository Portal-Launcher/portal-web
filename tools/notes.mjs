import { Marked } from "marked";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Markdown that did not come from this repository's own pages: no raw HTML, and links only to https.
export function safe() {
  const m = new Marked();
  m.use({
    renderer: {
      // marked leaves text beside raw HTML unescaped, trusting that HTML; none of it is trusted here
      text(t) {
        if (!t.tokens) t.escaped = false;
        return false;
      },
      html({ text }) {
        return esc(text);
      },
      image({ text }) {
        return esc(text);
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        return /^https:\/\//.test(href) && !/["<>\s]/.test(href) ? `<a href="${href}" rel="noopener">${text}</a>` : text;
      },
      heading({ tokens, depth }) {
        const d = Math.min(6, Math.max(3, depth - m.top + 3));
        return `<h${d}>${this.parser.parseInline(tokens)}</h${d}>\n`;
      },
    },
  });
  // the shallowest heading in a text; set before each parse
  m.top = 1;
  m.read = (text) => {
    m.top = Math.min(6, ...[...text.matchAll(/^(#{1,6}) /gm)].map((x) => x[1].length));
    return m.parse(text);
  };
  return m;
}
