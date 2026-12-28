# Notes for translating admin.json

The admin page (/admin) is where the owner and the admins run Portal. Keys not listed here say all there is to know.
Texts are plain and short. "They" and "their" are one player, never a group.

## How the pieces work

| Text | What to know |
| --- | --- |
| `%1`, `%2` | May stand in any order. In a sentence they are mostly drawn bold. |
| `<b>…</b>` | Keep it. It marks the word that is drawn bold (or, in the menu, hidden on a phone). |
| `….one`, `….other` | Forms for a counted number. Use the forms your language has (`.few`, `.many`). The number that chooses the form is always `%1`. |
| `adm.sentences` | Puts two whole sentences beside each other: "%1 %2". Without the space where sentences have none between them (Japanese, Chinese). |
| `adm.comma` | Facts in a row: "Fabric, 3 days, on average". Use the language's own comma. |
| `adm.colon` | A name and what belongs to it: "Tuesday: 5 people". |
| `adm.week.about`, `adm.rep.now`, `adm.pc.line` | Whole sentences filled in; only the punctuation is yours. |
| `adm.day.title`, `adm.stats.span`, `adm.person.country` | One date, span of days or country as a sentence of its own. |

## Keys

| Key | Where, and what is meant |
| --- | --- |
| `adm.description` | Said to search engines and to anybody who is not an admin: they see an ordinary missing page. |
| `adm.tab.*` | Menu on the left. One word; about 16 letters fit. Statistics, Service: pages, not actions. Discover: the launcher's page of that name, as in the glossary. |
| `adm.title` | Browser tab, %1 is the section: "People - Admin". |
| `adm.menu.online`, `adm.menu.reported` | A number in the menu: "5 online", "2 reported". Very short. |
| `adm.stamp.at` | %1 is a time of day: "As of 14:05". |
| `adm.door.*` | The step that asks for a passkey. `adm.door.show`: verb. `adm.door.nameHint`: an example of a name for a passkey. |
| `adm.ago.*` | When somebody last opened Portal, only known to a day. Goes into `adm.people.opened` and `adm.person.last`. `adm.ago.days`: "5 or 6 days ago", %1 is the larger number and %2 the smaller. `adm.ago.either`: "today or yesterday". |
| `adm.chg.*` | A change beside the span before, put into sentences as "%2" or "%3", such as "12 are new, up from 8." No full stop, begins small. |
| `adm.of` | "6 of 7". Keep the hard spaces (`&nbsp;`) so that it stays on one line. |
| `adm.only` | "Only 45%". |
| `adm.unit.h`, `.min`, `.s` | Short signs for hours, minutes, seconds. |
| `adm.n.*`, `adm.play.sessions`, `adm.play.days` | Counted things that go into other sentences. `adm.play.*` only go into `adm.play.about` ("12 h in 5 sessions on 3 days") and may take the case that needs. |
| `adm.ended.*` | How a game ended. A whole short sentence without a full stop. "It" is the game. |
| `adm.use.*` | What somebody did in Portal, as a line in a list, past tense. `adm.use.group.*`: headings above them. |
| `adm.here.*`, `adm.worlds.*` | %1 is how long: "Here for 5 minutes", "Open for 2 hours". Here: online now. |
| `adm.crowd.*` | The large line at the top of Today. %2 in `playing` forms is how many of them play. |
| `adm.crowd.today`, `.since`, `.sinceYesterday` | %1 how many people, %2 the time a day begins, %3 how many the day before. |
| `adm.dayStarts*` | Days are counted in UTC; this says when that is on the reader's clock. |
| `adm.todo.*` | List of things to do. `….go` is the link beside it, a few words. |
| `adm.about.*` | What a failed request was about, only in `adm.todo.failed` as %2. Begins small. |
| `adm.todo.lost` | %1 a percentage, %2 "1.12.2 Forge", %3 one of `adm.hw.since` or `adm.hw.months`. |
| `adm.hw.since`, `adm.hw.months` | A piece at the end of a sentence: "since 3 December", "by whole months back to July at most". Begins small. |
| `adm.release.*` | The card about the newest release. Left a few words, right the number. `adm.release.wrong`: starts of the game that went wrong with version %1. |
| `adm.release.crashed` | %1 is a span of days, "Dec 21 – 24". |
| `adm.stopped.*` | Why no game opened. `adm.stuck.try.*` says the same after "The last try:". |
| `adm.hw.times.*` | Under a large "2.3×": as much trouble as the others. |
| `adm.hw.col.*`, `adm.col.*`, `adm.crash.blamed`, `.when`, `.pack`, `.fixed` | Heads of columns. One or two short words. |
| `adm.hw.col.off` | The PC lost power or was restarted while a game ran. |
| `adm.charts.*` | Charts. `adm.charts.keys` is read out by a screen reader, %1 is the chart's name. |
| `adm.log.*` | What an admin did, past tense, without saying who. %1 is a player, or what it was done to, as a link. `….them` is the same on the page of one player. |
| `adm.log.week_*` | %1 is a date, the Monday of that week. |
| `adm.switch.chat*`, `adm.social.message*` | Messages between friends. `adm.social.message`: above the messages somebody sent along with a report, %1 is who reported. `.this`: a small label on the one it is about. |
| `adm.log.shelf_*` | %1 is what was changed, facts with commas: "Mods, At the top, Sodium". `adm.log.shelf.strike` and `.order` stand there too. |
| `adm.log.key.*` | Small, behind `adm.log.key_added`. |
| `adm.logged` | Behind the text of a question whose answer goes into the log. |
| `adm.left`, `adm.leftAlone` | Somebody whose account is gone. The first inside a sentence ("from …", "by …"), the second alone or in front. |
| `adm.tag.*`, `adm.you`, `adm.rep.hidden`, `adm.review.muted` | Small labels beside a name. Short. |
| `adm.team.*` | Who runs Portal. "Owner" may do everything, "admin" is added by an owner. |
| `adm.step.*` | Steps of a run every night. The plain one begins `adm.todo.nightly`; `….failed` stands in the list of failures. |
| `adm.used.*` | What Cloudflare counts, as names in a list. |
| `adm.limits.*`, `adm.limit.*` | How much of a day's allowance is used. "What can wait": statistics that launchers may send later. |
| `adm.switch.*` | A switch that is on or off. "Relay": the server a friend's game goes through when no direct connection works. "Counting inside the game": a helper that counts blocks and mobs. |
| `adm.lines.*` | Live connections between launchers and the service. `adm.lines.open`: open, adjective. |
| `adm.why.*` | Why somebody reported something, chosen from a list. |
| `adm.rep.*` | Reported texts of profiles. `adm.rep.keep`: button, leave the text as it is. `adm.rep.done.*`: %1 is a date. `adm.rep.before.*`: how often each was decided, after "Decided before:". |
| `adm.rep.sees.*` | Who can read a text; becomes %1 in `adm.rep.now`, so no full stop. |
| `adm.rep.of`, `adm.crashes.day`, `adm.crashes.of*` | %1 is the whole and chooses the form, %2 the part: "2 of 5 people". |
| `adm.wears.at` | When somebody got a badge, for one person. %1 is a day and a time: "Dec 5, 2026, 12:43:04 PM". It stands under how they got it (`adm.wears.hand`, `.asked`, `.day`, `.age`, `.team`). |
| `adm.badge.noTime` | Stands where the time would, beside a date: only the day was kept. Very short. |
| `adm.badge.*` | What each badge is for, told to the admin who gives it. "Curator", "Tester" and so on as in the account pages. |
| `adm.early.*` | The badge for having been there early. `take` and `give`: %1 how many people, %2 the badge. |
| `adm.let*` | Allow somebody to write on their profile again. |
| `adm.disc.*`, `adm.lead.*`, `adm.creator.*`, `adm.rising.*` | What stands on the launcher's Discover page. `adm.disc.out`: shown now. `adm.disc.over`: its time is over. `adm.rising.times`: "3 times as fast". |
| `adm.review.line` | %1 project, %2 the answer (`adm.review.loved` …), %3 time played, %4 how long ago. |
| `adm.makers.*` | Maker: whoever made a mod or pack. `adm.makers.ask`: "Robin makes Lithium?" |
| `adm.cols.*`, `adm.week.*` | Collections, and the ones shown in a week. %1 is a week's span, "December 21 – 27", a name or a title. `adm.week.star`: this one is highlighted. `adm.week.highlight`: verb. |
| `adm.week.nameHint` | An example of a name for a special week. |
| `adm.held.*` | What the service has about an account. Names on the left, values on the right. |
| `adm.budget.*` | What was sent today that is near a daily limit: plays (games), clears (deleting statistics), saves (settings), files, asked (questions about files), worlds, reads and writes (rows in the database), copies (downloads of all data), instances, uses (of features), starts (of games), crashes, advancements, rolled (added up for the totals). Begins small, in a row with commas. |
| `adm.pc.usedDay`, `.usedTwo`, `.signedIn`, `adm.held.used` | Behind a PC's name, begins small. At the start of a line the first letter is made large by itself. |
| `adm.stuck.*` | How far somebody got before a game opened. %1 is "3 hours ago". |
| `adm.sum.*` | A few lines to paste into a support chat. |
| `adm.inst.*` | One of a player's instances. `adm.inst.changed`, `.made`: past participles before a date. `adm.inst.shaderOn`: %1 is a shader that is switched on. |
| `adm.mode.*`, `adm.stat.*`, `adm.game.*` | Minecraft's own words: use what the game itself says in your language (its Statistics screen). The `adm.stat.` keys that end in `_one_cm` are distances. |
| `adm.game.mostly` | %1 is a block, mob or item. These names are always English. |
| `adm.players.lead`, `adm.games.lead`, `adm.crashes.lead*` | Small words behind a very large number: "150 people a day", "4% of games crashed". The number is not in the text. |
| `adm.players.opened`, `.average`, `adm.games.in*` | Go on from those words, so begin small: "150 people a day / opened Portal, up from 130." If that does not work in your language, make it a sentence that can stand under the number. |
| `adm.starts.last` | %1 is "60 s": sixty seconds or more. Under a column, very short. |
| `adm.starts.half`, `.nine` | Marks in a chart: half of all games are open by here. |
| `adm.back.say*` | %1 how many people, %2 a date, %3 a share. |
| `adm.back.week1` … `.months` | Buttons in a row, short. |
| `adm.stats.pcs` | PCs, plural, a page. |
| `adm.new.outOf`, `adm.crash.outOf` | %1 is "3 of 12", so these are said with a few people or games; `.share` is the same with a percentage. |
| `adm.else` | An answer in a list of reasons: something not named above. |
| `adm.gpu.else` | A graphics card of a maker not named. |
| `adm.today.some.*` | %1 people have Portal open, %2 of them are in a game. |
| `adm.today.opened` | %1 is a time of day: "Opened Portal since 6:00 PM". A number of people stands under it. |
| `adm.today.usual` | How many people have opened Portal by the end of an ordinary day. |
| `adm.health.*` | In the menu beside Service, very short. `adm.health.unread`: this page could not ask. `adm.health.used`: %1 is a percentage of the day's limit. |
| `adm.desk.done` | Said after a decision, over the next report. %1 is the player it was about; `adm.desk.doneOne` when there is no name. |
| `adm.fresh.since` | How many joined. %2 is how long ago the last visit was: "3 hours ago". |
| `adm.shop.*` | The five places at the top of Discover. `adm.shop.fills`: nobody chose one for this place, so Portal does. |
| `adm.hit` | %1 is all the people and picks the plural, %2 those it happened to, %3 one of `adm.hw.since` or `adm.hw.months`, %4 "12 times". |
| `adm.hitMost` | Comes right after `adm.hit`. %1 is how often it happened to that one person. |
| `adm.feat.counted`, `adm.from.about` | %1 is one of `adm.hw.since` or `adm.hw.months`. |
| `adm.fail.*`, `adm.why.*` | What somebody tried, and why it did not work: "Installing" is the heading, "No connection" the line under it. |
| `adm.from.*` | Where in Portal somebody was when they pressed Install. |
| `adm.stats.withoutTeam` | %1 is how many people are left out. |
| `adm.down.about` | %1 is a whole date. |
| `adm.tab.roadmap` | The plan of what gets built in Portal. The word people use for that in software; an ordinary word for "plan" where the English one is not used. |
| `adm.road.out` to `adm.road.idea` | Headings of the columns, from finished to only an idea, each with `….about` under it. One or two words. "Out": players have it. "Built": made, but not released. |
| `adm.road.new` | On a card and as a filter: something Portal does not have today. |
| `adm.road.owner` | On a card and as a filter: it waits for something only the owner of Portal can do. |
| `adm.road.after` | A choice in "Place in the column": the card goes right after the card %1. |
| `adm.road.moved`, `adm.road.added`, `adm.road.removed` | Said after it was done. %1 is the card's title, any words at all, so no grammar may depend on it. %2 is a column. |
| `adm.shot.*` | Screenshots of the launcher as it looks now, over the roadmap's cards. `adm.shot.about` stands under the heading. `adm.shot.hint` comes after the button `adm.shot.choose`: another way to give it a picture. |
| `adm.shot.saved`, `adm.shot.removed` | Said after it was done. %1 is the screenshot's title, any words at all. |
