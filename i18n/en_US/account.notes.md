# Notes on account.json

For whoever translates the words of the account, sign-in and connect pages. Most of them say all there is to know. These do not.

**For every key**

- `%1` and `%2` may move to wherever your language needs them, and each has to stay. In a plural, every form has its `%1`, the `.one` form too: in Russian that form is also said for 21 and 31.
- A tag (`<a …>`, `<strong>`) stays as it is, around the words that carry its meaning. `&quot;` is a straight quotation mark: use your language's own marks instead.
- A name in `%1` is a player's Minecraft name. Nobody knows their gender, so choose words that fit anybody.
- The same thing has the same name as in the launcher (its `i18n/launcher/<language>.ts`): badges, capes, tags of reviews, Discover, Wardrobe, instance, pack.
- What `acc.c.` begins with is on the admin pages too.

**What is filled in**

| Key | Where it shows, and what is in it |
| --- | --- |
| `acc.c.facts` | Puts short facts beside each other: "Fabric, 12 hours". `%1` may already be several of them. Change it only if your language does not list with a comma |
| `acc.c.labelled`, `acc.c.before` | A name before a value: "2025: 12 hours", "Location:". French has a space before the colon |
| `acc.c.min`, `acc.c.hourMin`, `acc.c.hour` | A length of time, as short as your language writes it |
| `acc.c.againOr` | `%1` is the button `acc.c.again`, `%2` the link `acc.c.checkStatus` or `acc.c.seeStatus`, in the middle of the sentence |
| `acc.c.typeIt` | `%1` is the player's own name, which has to be typed to confirm |
| `acc.friends.asked`, `acc.col.changed`, `acc.col.changedAt`, `acc.rev.reply`, `acc.set.connected`, `acc.set.usedWeb`, `acc.set.usedPc`, the `%2` of `acc.held.listsAre` | A moment: "just now", "5 minutes ago", "yesterday" or a date such as "Dec 3, 2026", written by the browser in your language. The sentence has to fit all four |
| `acc.c.onDay` | `%1` is a date. Stands where otherwise "yesterday" or "5 days ago" does |
| `acc.pro.joined`, `acc.c.badge.unlocked`, `acc.c.badge.staffSince` | `%1` is a day, "Dec 5, 2026", as your browser writes it on its own (Russian: "5 дек. 2026 г."). Unlocked: when somebody got the badge |
| `acc.c.since`, `acc.friends.since`, `acc.friends.newSince`, `acc.pro.friendsSince` | `%1` is a month and a year, "December 2026", as your browser writes it on its own (Russian: "декабрь 2026 г."), so choose words that need no other case, or a colon |
| `acc.pro.number` | `%1` is the number of somebody's account, as it stands in the address of their profile: "Portal ID: 18" for portallauncher.com/18. It stands beside your name in Settings. The launcher calls it the same |
| `acc.pro.lockFriendsBody`, `acc.pro.lockNobodyBody` | `%1` is the name of the player whose profile it is |
| `acc.pro.hoursSince` | `%1` is the hours, large and bold, `%2` a month and a year |
| `acc.pro.hoursYear` | `%2` is a year |
| `acc.pro.hoursIn` | `%1` is the hours, large and bold, `%2` is `acc.c.sessions` with its number: "12 hours in 5 sessions" |
| `acc.pro.doing`, `acc.pro.doingMore` | `%1` is what a friend is doing (`acc.friends.playing`, `acc.friends.idle`), bold, `%2` the version and whether their world is open |
| `acc.pro.inPack`, `acc.pro.inPackHours` | Above a comparison in one pack. `%1` is the pack's title, `%2` its hours |
| `acc.now.playing`, `acc.now.here` | `%1` is one name, or two with "and" between them. The number that chooses the form is how many names there are |
| `acc.now.more` | `%2` is all of `acc.now.playing`, `acc.now.playingIt` or `acc.now.here`, bold, `%1` how many more friends |
| `acc.vs.you…`, `acc.vs.they…` | Under two numbers beside each other, and says who has more and by how much. "You, 1.5 times as far": hours are "long", distances "far", the rest "many". For `they…`, `%2` is the other player's name |
| `acc.vs.youBy`, `acc.vs.theyBy` | A percentage: "You, by 12%" |
| `acc.vs.hoursSince` | `%1` is `acc.c.hours`, `%2` a month and a year |
| `acc.skin.in`, `acc.skin.fromTo`, `acc.skin.put`, `acc.skin.worn` | When a skin was worn: a day or a month. In `put` and `worn`, `%1` is one of `acc.c.since`, `acc.skin.in`, `acc.skin.fromTo`, `acc.skin.earlier` or a date |
| `acc.edit.both` | `%1` is a list of `acc.edit.it…`: "your nickname, your links and your background". In a language with cases these are what was changed |
| `acc.links.also`, `acc.links.checkBody`, `acc.links.came` | `%1` is a list of websites, such as "Twitch and YouTube" |
| `acc.see.askBody` | `%1` is what is about to be shown: `acc.see.whole` or one of `acc.c.part.…` |
| `acc.see.viewAs` | `%1` and `%2` are the links `acc.see.asFriend` and `acc.see.asEveryone` |
| `acc.set.deleteStays` | `%1` is `acc.set.noUndo`, bold, a sentence of its own |
| `acc.chat.away` | Once under the field, for a friend who is not on Portal. `%1` is the days a message waits, today always 30, and chooses the form. `%2` is the friend, and may be said twice |
| `acc.chat.you` | The last message in the list of conversations when it was yours: "You: see you at 8" |
| `acc.chat.linkBody` | `%1` is the address of the website alone, bold: "example.com" |
| `acc.chat.keptBack` | "Show my messages on the website" is a switch in the launcher's settings: the same words as there |
| `acc.held.foot` | `%1` is the link `acc.held.privacyPage` |
| `acc.held.*` | A list of what Portal has stored. The left side names it, the right side counts it. All that begin with a small letter stand after each other with commas between |
| `acc.held.settings` to `acc.held.hosting` | The names of the lists the launcher syncs, in the middle of a list |
| `acc.col.kindBy`, `acc.col.byMaker`, `acc.col.by` | Kind of project and who made it: "Modpack by Robin". `acc.col.by` begins the line, `acc.col.byMaker` stands alone in it |
| `acc.col.theirs` | `%1` is the name of the curator who made it, bold |
| `acc.sort.place` | Read out while something is moved in a list: "Twitch, 2 of 5" |

**What the word means**

| Key | |
| --- | --- |
| `acc.c.did.*` | Stands under a large number, "48,211 / blocks mined", and in a comparison as a heading of its own, where its first letter becomes a capital. No verb that needs a subject |
| `acc.c.road.*`, `acc.c.like.*` | A distance or a number, compared with something known. Small text under it |
| `acc.c.kinds.*`, `acc.c.kind.*`, `acc.c.n.*` | Several of a kind, one of it, and counted. As Modrinth's own site says them in your language |
| `acc.c.part.words`, `acc.c.badge.words` | The text players write about themselves, and the badge for translators |
| `acc.pro.played` | A tab, with the packs that were played |
| `acc.pro.follow`, `acc.friends.block`, `acc.c.report`, `acc.links.connect`, `acc.c.hide`, `acc.c.show` | What a button does |
| `acc.friends.followYou`, `acc.friends.youFollow` | Headings over people: those who follow you, and those you follow |
| `acc.friends.forget` | A button beside a Modrinth friend who is not on Portal: takes them off the list |
| `acc.rev.like`, `acc.rev.dislike` | A thumb up and a thumb down, said to screen readers |
| `acc.chat.message` | A button: write a message to this friend |
| `acc.chat.sending`, `.sent`, `.delivered`, `.failed` | How your newest message stands, in small text under it. Sent: Portal has it. Delivered: the friend's launcher has it, whether they read it or not, so never "seen" or "read" |
| `acc.chat.mute`, `.unmute`, `.isMuted` | About the notices for one conversation. Not `acc.err.muted`, which is the staff stopping somebody from writing |
| `acc.chat.others` | A heading over friends with whom there are no messages yet |
| `acc.chat.secret` | Asked before something is sent that looks like a sign-in code or a key |
| `acc.rev.doYes`, `acc.rev.yes`, `acc.rev.recommends` | What you do ("Recommend"), what a review says ("Recommended"), and the heading over what a player recommends |
| `acc.c.badge.guide` | A curator chooses what Discover shows. Not "guide" |
| `acc.c.badge.years` | The badge has a candle for each year |
| `acc.col.onDiscover`, `acc.col.opened` | "On Discover" and "Opened" are two pictures of the same collection: the card, and the page behind it |
| `acc.cover.*` | The picture on the front of a collection |
| `acc.set.here` | A small label beside this browser in the list of sign-ins |
| `acc.col.titleEg`, `acc.col.textEg`, `acc.col.noteEg`, `acc.edit.nicknameEg`, `acc.edit.pronounsEg`, `acc.edit.placeEg` | Grey examples in an empty field. Choose what is natural in your language. `Robin` is any first name |
| `acc.err.*` | What Portal's service answers when something cannot be done. The English is also what the code looks it up by, so it changes only together with the service |

**Where there is little room**

- `acc.nav.*`, `acc.c.nNew`: the menu on top, all of it in one line on a phone, which slides if it is longer.
- `acc.see.friendsOnly`, `acc.see.onlyYou`, `acc.c.everyone`: a list to choose from beside its name. About 16 letters on a phone.
- `acc.friends.accept` and `acc.friends.decline`, `acc.c.cancel` and `acc.c.save`: two buttons side by side on a phone. About 14 letters each.
- `acc.friends.field`: grey text in a field beside a button. About 16 letters.
- `acc.pro.overview` to `acc.pro.played`: about 18 letters.
