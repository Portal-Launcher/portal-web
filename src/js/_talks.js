// The messages between you and your friends, as this page knows them: what came, what is on its way, and what your own
// PC said there was before. Nothing here is on the page yet (_account-chat.js) and nothing is ever stored in the browser:
// it is gone when the page is. The rules of who says what on the line are chat.ts in portal-api.
//
// Messages go over the line the page holds open anyway. One that has not been answered yet is sent again once the line is
// back, with the same id, so it can never arrive twice.

export const SENDING = "sending",
  SENT = "sent",
  DELIVERED = "delivered",
  FAILED = "failed";
/** Where a conversation's older messages stand: not asked for, on their way, there, no PC of yours is on, your PC keeps them
    to itself, or it did not answer. */
export const ASKING = "asking",
  HERE = "here",
  NO_PC = "no_pc",
  KEPT_BACK = "off",
  SILENT = "silent";

const NOBODY = { list: [], unread: 0, read: 0 };
const ID = /^[0-9a-f]{32}$/;
/** a PC that was asked and says nothing for this long is asleep */
const PATIENCE = 8000;
/** "slower" for this long is waited out without a word */
const SOON = 15;
/** reading along in a lively conversation is told once in this time */
const CALM = 2500;

/** What this page calls a message, so that the same one sent twice is known. */
export const messageId = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(15));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_");
};
export const lengthOf = (text) => [...text].length;
export const linesOf = (text) => text.split("\n").length;

/**
 * `ask(message)`: says something on the line; the answer, or it throws {code, message, after}. `changed()`: something is
 * another way than before. `wait`: a clock for tests.
 */
export function talks({ ask, changed, wait = setTimeout, now = Date.now, make = messageId }) {
  const all = new Map(),
    quiet = new Set(),
    asked = new Map();
  const state = { known: false, on: false, up: false, me: "friends", keep: 30, longest: 500, pcs: 0, pages: 0, listed: "", list: [] };
  let round = 0,
    keys = 0,
    busy = false;

  const talk = (id) => {
    if (!id) return NOBODY;
    if (!all.has(id)) all.set(id, { id, list: [], read: 0, older: "", more: true, from: 0, last: null, unread: 0, told: 0, draft: "" });
    return all.get(id);
  };
  const sort = (t) => t.list.sort((a, b) => !!a.waits - !!b.waits || a.at - b.at);
  /** Puts a message where it belongs, or what is new about it onto the one that is there. */
  function put(id, one) {
    const t = talk(id),
      there = t.list.find((m) => m.id === one.id);
    if (there) {
      // what is known to have arrived stays so, whatever an older word says
      const state = there.state === DELIVERED ? DELIVERED : (one.state ?? there.state);
      Object.assign(there, one, { state });
      if (one.seal) delete there.waits;
    } else t.list.push({ ...one });
    sort(t);
    return !there;
  }
  const count = (t) => (t.unread = t.list.filter((m) => !m.mine && m.at > t.read && !m.seen).length + (t.away ?? 0));
  const clean = (m) =>
    m && typeof m.id === "string" && typeof m.text === "string" && Number.isFinite(m.at)
      ? { id: m.id, at: m.at, mine: m.mine === true, text: m.text, ...(typeof m.seal === "string" ? { seal: m.seal } : {}) }
      : null;

  // ---- the line ----
  /** The line is open and says how it stands with messages. */
  function begin(chat) {
    round++;
    Object.assign(state, {
      ...{ on: true, up: true, me: chat.me ?? "friends", keep: chat.keep ?? 30, longest: chat.longest ?? 500 },
      ...{ pcs: chat.pcs ?? 0, pages: chat.pages ?? 0, listed: "" },
    });
    quiet.clear();
    for (const id of chat.quiet ?? []) quiet.add(id);
    for (const w of chat.waiting ?? []) {
      const one = clean(w);
      if (!one || !ID.test(w.with)) continue;
      put(w.with, { ...one, ...(one.mine ? { state: SENT } : {}), ...(w.seen ? { seen: true } : {}) });
    }
    for (const t of all.values()) {
      // what was said while the line was down is with the PC, and asked for when somebody looks
      t.older = "";
      t.checked = false;
      count(t);
    }
    changed();
    flush();
  }
  function end() {
    round++;
    Object.assign(state, { on: false, up: false, pcs: 0, pages: 0, listed: "", list: [] });
    all.clear();
    quiet.clear();
    asked.clear();
    changed();
  }
  function lost() {
    round++;
    state.up = false;
    asked.clear();
    for (const t of all.values()) if (t.older === ASKING) t.older = "";
    if (state.listed === ASKING) state.listed = "";
    changed();
  }
  /** A word of the line. True when it was about messages. */
  function heard(m) {
    if (m.t !== "chat" && !m.t?.startsWith?.("chat.")) return false;
    if (m.t === "chat.on") return (begin(m.chat ?? {}), true);
    if (!state.on) return true;
    const peer = m.from ?? m.to ?? m.with ?? m.by ?? m.id;
    switch (m.t) {
      case "chat": {
        const one = clean({ ...m, mine: false });
        if (one && ID.test(m.from)) (put(m.from, one), count(talk(m.from)));
        break;
      }
      case "chat.mine": {
        const one = clean({ ...m, mine: true });
        if (one && ID.test(m.to)) put(m.to, { ...one, state: SENT });
        break;
      }
      case "chat.got":
        for (const one of all.get(peer)?.list ?? []) if (one.mine && m.ids?.includes(one.id)) (delete one.waits, (one.state = DELIVERED));
        break;
      case "chat.seen": {
        const t = talk(peer);
        t.read = Math.max(t.read, m.at);
        t.away = 0;
        count(t);
        break;
      }
      case "chat.quiet":
        m.on ? quiet.add(peer) : quiet.delete(peer);
        break;
      case "chat.lines": {
        const came = !state.pcs && m.pcs > 0;
        Object.assign(state, { pcs: m.pcs ?? 0, pages: m.pages ?? 0 });
        // a PC of yours is on now: what it was missed for can be asked again
        if (came) {
          for (const t of all.values()) if (t.older !== HERE && t.older !== ASKING) t.older = "";
          if (state.listed !== HERE) state.listed = "";
        }
        break;
      }
      case "chat.me":
        state.me = m.me;
        break;
      case "chat.off":
        end();
        return true;
      case "chat.give":
        given(m);
        break;
      default:
        return true;
    }
    changed();
    return true;
  }

  // ---- what your PC has ----
  function request(body, done) {
    const key = `${round}-${++keys}`,
      mine = round;
    asked.set(key, done);
    const over = (why) => {
      if (mine !== round || !asked.delete(key)) return;
      done(null, why);
      changed();
    };
    wait(() => over(SILENT), PATIENCE);
    ask({ t: "chat.ask", ...body, key }).catch((e) => over(e.code === "no_pc" ? NO_PC : SILENT));
  }
  function given(m) {
    const done = asked.get(m.key);
    if (!done) return;
    asked.delete(m.key);
    done(m);
  }
  /** The conversations your PC knows, the newest first. */
  function list() {
    if (!state.up || state.listed) return;
    if (!state.pcs) return void (state.listed = NO_PC);
    state.listed = ASKING;
    request({}, (got, why) => {
      state.listed = !got ? why : got.off ? KEPT_BACK : HERE;
      for (const one of got?.chats ?? []) {
        if (!ID.test(one.with) || typeof one.text !== "string" || !Number.isFinite(one.at)) continue;
        const t = talk(one.with);
        t.last = { at: one.at, text: one.text, mine: one.mine === true };
        // new ones it has that this page never saw
        if (Number.isSafeInteger(one.unread) && one.unread > 0 && one.at > t.read) {
          t.away = 0;
          t.away = Math.max(0, one.unread - count(t));
          count(t);
        }
      }
    });
  }
  /** More of a conversation: its newest messages the first time, and after that what was said before those. */
  function older(id) {
    const t = talk(id);
    if (!state.up || t.older === ASKING || (t.older === HERE && !t.more)) return;
    if (!state.pcs) {
      if (t.older !== NO_PC) ((t.older = NO_PC), changed());
      return;
    }
    const fresh = t.older !== HERE,
      before = fresh ? 0 : t.from;
    t.older = ASKING;
    changed();
    request({ with: id, ...(before ? { before } : {}) }, (got, why) => {
      if (!got) return void (t.older = why);
      if (got.off) return void (t.older = KEPT_BACK);
      const came = (got.messages ?? []).map((m) => [clean(m), m.state]).filter(([m]) => m),
        first = Math.min(...came.map(([m]) => m.at));
      // read anew after the line was down: what lies before this page of it is asked for again, so that no gap is left
      if (fresh && got.more && came.length) t.list = t.list.filter((m) => m.waits || m.at >= first);
      for (const [m, state] of came) {
        const known = { state: state === SENT ? SENT : DELIVERED };
        // what is new was new on this page or in what waited; what comes from the PC was read there
        const was = t.list.some((one) => one.id === m.id);
        put(id, { ...m, ...(m.mine ? known : was ? {} : { seen: true }) });
      }
      t.older = HERE;
      t.more = got.more === true && came.length > 0;
      if (came.length) t.from = before ? Math.min(before, first) : first;
      // the PC counts what is new; what it handed over is counted here
      if (fresh && t.away) t.away = 0;
      count(t);
    });
  }

  // ---- writing ----
  function send(id, text) {
    put(id, { id: make(), at: now(), mine: true, text, state: SENDING, waits: true });
    changed();
    flush();
  }
  function again(id, which) {
    const one = all.get(id)?.list.find((m) => m.id === which);
    if (!one || one.state !== FAILED) return;
    Object.assign(one, { state: SENDING, why: "" });
    changed();
    flush();
  }
  function drop(id, which) {
    const t = all.get(id);
    if (!t) return;
    t.list = t.list.filter((m) => m.id !== which || m.state !== FAILED);
    changed();
  }
  const next = () => {
    for (const t of all.values()) for (const m of t.list) if (m.state === SENDING && m.waits) return [t, m];
  };
  /** One after another, so they arrive in the order they were written. */
  async function flush() {
    if (busy || !state.up) return;
    busy = true;
    const mine = round;
    let pause = 0;
    try {
      for (let found; !pause && mine === round && state.up && (found = next());) {
        const [t, one] = found;
        try {
          const got = await ask({ t: "chat.say", to: t.id, id: one.id, text: one.text });
          Object.assign(one, {
            at: got.at,
            seal: got.seal,
            ...(got.text ? { text: got.text } : {}),
            state: one.state === DELIVERED ? DELIVERED : SENT,
          });
          delete one.waits;
          sort(t);
        } catch (e) {
          // the line went: it is sent once it is back
          if (mine !== round || !state.up || e.code === "offline") break;
          if (e.code === "slow_down" && e.after > 0 && e.after <= SOON) pause = e.after;
          else if (e.code === "timeout" && !one.twice) one.twice = true;
          else Object.assign(one, { state: FAILED, why: e.message });
        }
        changed();
      }
    } finally {
      busy = false;
    }
    if (pause) wait(flush, pause * 1000 + 200);
    // the line was back before this one had ended
    else if (mine !== round && state.up) flush();
  }

  // ---- reading ----
  /** Somebody looks at a conversation: nothing in it is new any more, and your other pages and PCs hear so. */
  function look(id) {
    const t = talk(id);
    if (t.older === "") older(id);
    if (!state.up) return;
    if (!t.checked) {
      t.checked = true;
      const ids = t.list.filter((m) => m.mine && m.state === SENT).map((m) => m.id);
      if (ids.length)
        ask({ t: "chat.check", to: id, ids }).then(
          ({ waiting = [] }) => {
            for (const m of t.list) if (ids.includes(m.id) && !waiting.includes(m.id)) m.state = DELIVERED;
            changed();
          },
          () => {},
        );
    }
    if (!t.unread) return;
    const newest = Math.max(t.last?.mine === false ? t.last.at : 0, ...t.list.filter((m) => !m.mine).map((m) => m.at));
    t.read = Math.max(t.read, newest);
    t.away = 0;
    count(t);
    if (!t.telling) {
      t.telling = true;
      const tell = () => {
        t.telling = false;
        if (!state.up || t.told >= t.read) return;
        t.told = t.read;
        ask({ t: "chat.seen", with: id, at: t.read }).catch(() => {});
      };
      // the first word at once, and the next ones together
      now() - (t.toldAt ?? 0) > CALM ? tell() : wait(tell, CALM);
      t.toldAt = now();
    }
    changed();
  }
  async function mute(id, on) {
    await ask({ t: "chat.mute", with: id, on });
    on ? quiet.add(id) : quiet.delete(id);
    changed();
  }

  /** The newest of a conversation, for the list. */
  const last = (t) => {
    const here = t.list.at(-1);
    return here && (!t.last || here.waits || here.at >= t.last.at) ? here : t.last;
  };
  return {
    ...{ state, begin, end, lost, heard, list, older, look, send, again, drop, mute, talk, last },
    isQuiet: (id) => quiet.has(id),
    all: () => [...all.values()].filter((t) => last(t)).sort((a, b) => last(b).at - last(a).at),
    /** How many conversations' messages are new, those kept quiet left out. */
    unread: () => [...all.values()].reduce((n, t) => n + (quiet.has(t.id) ? 0 : t.unread), 0),
    /** Something was written that Portal has not got yet. */
    unsent: () => [...all.values()].some((t) => t.list.some((m) => m.state === SENDING)),
    /** Somebody was blocked or is no friend any more: what was said is on the PC, and not on this page. */
    forget: (id) => all.delete(id) && changed(),
  };
}

// ---- what is in a message ----
const LINK = /\bhttps?:\/\/[^\s<>"“”„«»]+|(?<![\w./@-])(?:www\.)?portallauncher\.com\/[^\s<>"“”„«»]+/gi;
/** The text in pieces, {text} or {text, href, own}: `own` is a page of Portal's, everything else leads away from it. */
export function pieces(text, home = "portallauncher.com") {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    let raw = m[0].replace(/[.,;:!?'’…]+$/, "");
    // the bracket behind "(see https://…)" is not the address's
    while (/[)\]]$/.test(raw) && raw.split(raw.at(-1) === ")" ? "(" : "[").length < raw.split(raw.at(-1)).length)
      raw = raw.slice(0, -1).replace(/[.,;:!?'’…]+$/, "");
    let url;
    try {
      url = new URL(/^https?:/i.test(raw) ? raw : `https://${raw}`);
    } catch {
      continue;
    }
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    const own = url.protocol === "https:" && [home, `www.${home}`].includes(url.host) && !url.username && !url.password;
    out.push({ text: raw, href: url.href, host: url.host, own });
    at = m.index + raw.length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
/** Up to six emoji and nothing else are shown large. */
export const onlyEmoji = (text) =>
  /^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}][\ufe0f\u20e3\p{Emoji_Modifier}]*(?:\u200d\p{Extended_Pictographic}[\ufe0f\p{Emoji_Modifier}]*)*\s*){1,6}$/u.test(
    text,
  );
/** Text that looks like a way into somebody's account: a sign-in token, a key, the address of a webhook. */
export const looksSecret = (text) =>
  [
    /\beyJ[\w-]{12,}\.[\w-]{12,}/,
    /\bptl_\w{16,}/,
    /\bM\.[A-Z]\w{2,12}[._][\w.!*$-]{40,}/,
    /\bgh[opsur]_\w{30,}|\bgithub_pat_\w{30,}|\bmr[ap]_\w{30,}/,
    /discord(?:app)?\.com\/api\/webhooks\/\d+\//i,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  ].some((re) => re.test(text));
