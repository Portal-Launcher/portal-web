source: 32f98984
title: Was Portal sendet, und an wen
seo: Was Portal Launcher sendet, und an wen
section: Hilfe und Sicherheit
description: Jede Stelle, mit der der Launcher spricht, was jede davon erfährt, was deine Freunde sehen können und wie du die optionalen Teile ausschaltest.
keywords: Datenschutz, Telemetrie, Tracking, Analyse, Datenerfassung, Daten sammeln, Netzwerk, Hosts, Firewall, kontaktierte Server, Spyware, Online-Status, was Freunde sehen, Token, Passwort, Cloudflare, Open Source, DSGVO, privacy, telemetry
---
Portal hat keine Werbung und keine Analysedienste von Dritten.{{^accounts}} Es wird nicht gezählt, worauf du klickst, und nichts davon an die Macher von Portal gemeldet.{{/accounts}}{{#accounts}} Ohne [Portal-Konto](/help/portal-account) wird nicht gezählt, was du tust, und nichts davon an die Macher von Portal gemeldet. Mit einem werden deine Spielstatistiken bei ihm gespeichert, bis du sie ausschaltest: [Der Dienst für das Portal-Konto](#the-portal-account-service) sagt, was das bedeutet.{{/accounts}}

Portal spricht mit anderen Computern, um seine Arbeit zu tun, und eine Sache wird ohne eigene Nachfrage mit anderen Menschen geteilt: Sobald du dich bei Modrinth anmeldest, können deine Modrinth-Freunde sehen, dass Portal offen ist, und den Namen der Instanz, die du spielst. [Was deine Freunde sehen können](#what-your-friends-can-see) sagt, wie du das ausschaltest.

In den Tabellen unten steht alles, was der Launcher kontaktiert.

## Immer, wenn Portal offen ist

| Wer | Adresse | Wofür |
|---|---|---|
| Die Server von Prism Launcher | `meta.prismlauncher.org` | Die Listen der Versionen von Minecraft, Mod-Loadern und Java. |
| GitHub | `api.github.com`, `github.com` | Nach einer neuen Version von Portal suchen und sie herunterladen. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Mods und Packs suchen und herunterladen und nachfragen, für welche deiner Mods es Updates gibt. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | Dasselbe für CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | Die Titelseite von „Entdecken“ für den Tag, wenn du „Entdecken“ öffnest. Es ist eine einzige Liste, für alle dieselbe. Der Launcher sagt nicht, wer fragt. |
{{/accounts}}| Wer auch immer die Bilder eines Projekts bereitstellt | Beliebige Adresse | Die Seite eines Projekts in „Entdecken“ zeigt die Beschreibung, die sein Autor geschrieben hat. Bilder darin werden von dort geladen, wo der Autor sie abgelegt hat, und Videos von YouTube oder Vimeo. |

Nach Updates fragen heißt, Modrinth und CurseForge mitzuteilen, welche Mod-Dateien du hast. Die Prüfung beim Start kannst du in **Einstellungen** unter **Mods und Packs** ausschalten, und die Update-Prüfung von Portal selbst unter **Allgemein**.

## Wenn du dich anmeldest und spielst

| Wer | Adresse | Wofür |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Dich anmelden. Den Code gibst du in deinem Browser auf `microsoft.com/link` ein. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Prüfen, dass dem Konto das Spiel gehört, dein Spielername, deine Skins und Umhänge und der Tag, an dem dein Minecraft-Profil angelegt wurde. Wenn du einen Spieler über den Namen suchst oder sein Profil öffnest: seine Minecraft-ID, sein Name, sein Skin und sein Umhang. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Das Spiel und das Java herunterladen, das es braucht. Die letzte Adresse hält die Sound- und Sprachdateien sehr alter Versionen bereit. |
| Downloadserver, die in den Versionslisten genannt sind | Verschiedene | Mod-Loader werden von den eigenen Servern ihrer Macher geholt. Genauso ein Java, das du selbst bei Eclipse Temurin oder Azul Zulu auswählst. |
| Die Server von Prism Launcher | `files.prismlauncher.org` | Alte Forge-Bibliotheken, nur für Minecraft 1.5.2 und älter. |
| Die Server in deiner Serverliste | Ihre eigenen Adressen | Um zu zeigen, ob sie erreichbar sind, so wie das Spiel selbst es tut. |

Sobald Minecraft läuft, bauen das Spiel und seine Mods ihre eigenen Verbindungen auf, zum Beispiel zu dem Server, dem du beitrittst. Die gehören nicht zu Portal.

## Nur, wenn du die Funktion nutzt

| Wer | Adresse | Wann |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Wenn du dich bei Modrinth anmeldest: deine Freundesliste, eine dauerhafte Verbindung, die übermittelt, wer online ist, und geteilte Packs. |
| Die Adressen, die eine Packdatei auflistet | Meist `cdn.modrinth.com` | Eine `.mrpack`-Datei nennt, woher jede ihrer Dateien heruntergeladen wird. Eine Packdatei, die nicht von Modrinth kommt, kann andere Adressen nennen. |
| Eine Seite zum Teilen von Logs | `api.mclo.gs`, außer du hast eine andere gewählt | Nur, wenn du bei einem Log auf **Hochladen** drückst, und nachdem Portal gefragt hat. In **Einstellungen** unter **Netzwerk** kannst du auf 0x0.st, hst.sh oder paste.gg umstellen. |
| Eine Adresse, die du angibst | Diese Adresse | Wenn du einen Skin über einen Link hinzufügst oder eine Instanz aus einem Link erstellst. |
| Modrinth | `api.modrinth.com` | Wenn der [Laufzeit-Boost](/help/runtime-boost) für eine Instanz an ist: nachfragen, welche Performance-Mods passen, und sie herunterladen. |
| Discord, auf deinem eigenen PC | Keine Adresse | Nur, wenn du **Auf Discord zeigen, dass ich spiele** einschaltest. Portal spricht mit der Discord-App auf deinem PC, nicht mit den Servern von Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Wenn du Google Drive verbindest: dich anmelden und die Welten, die du teilst, dort speichern. Auch wenn du eine geteilte Welt aus dem Drive eines Freundes holst. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Bei der ersten Einrichtung: das Bild zur neuesten Minecraft-Version, aus den Patch Notes von Mojang. |
| Microsoft | `aka.ms` | Bei der Einrichtung, wenn **Visual Studio Runtime** ausgewählt ist: Der Installer lädt die Visual-C++-Laufzeit von Microsoft herunter. |

Das [klassische Fenster](/help/find-your-way#the-classic-window) hat ein paar Funktionen, die das Hauptfenster nicht hat. Wenn du sie dort nutzt, kontaktiert Portal auch Imgur (`api.imgur.com`), um einen Screenshot hochzuladen, und Feed The Beast, ATLauncher und Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`), um ihre Packs zu durchsuchen und zu installieren.

## Was deine Freunde sehen können

Das gilt, sobald du bei Modrinth angemeldet bist. Ohne Anmeldung bei Modrinth sieht niemand etwas.

- **Dass Portal offen ist.** Immer, solange du angemeldet bist.
- **Den Namen der Instanz, die du spielst.** Standardmäßig an. Schalte **Was ich spiele** in **Einstellungen** unter **Teilen und Datenschutz** aus. Freunde sehen dann nur, dass du online bist.

Wenn du gar nicht gesehen werden willst, melde dich bei Modrinth ab, auf der Seite „Freunde“ oder in **Einstellungen** unter **Konto**.

## Was Portal dem Spiel hinzufügt

Wenn du spielst, hängt Portal einen kleinen eigenen Helfer an Minecraft. Er liest die Liste der Spieler in einem Mehrspielerspiel, damit die Seite „Freunde“ Leute zeigen kann, denen du begegnet bist. Er liest das nur auf deinem PC und baut keine eigene Verbindung auf.{{#accounts}}

Solange deine Spielstatistiken an sind, fragt ein zweiter Helfer den Server, auf dem du spielst, nach deinen Statistiken, so wie es der Statistikbildschirm des Spiels tut, etwa eine Minute nach dem Beitreten und danach alle 2 Stunden. Er spricht mit nichts außer diesem Server. Siehe [Spielstatistiken](/help/play-statistics#on-servers).{{/accounts}}

## Dein Microsoft-Konto

Portal sieht dein Passwort nie. Du meldest dich in deinem Browser auf der eigenen Seite von Microsoft an, und Microsoft gibt Portal ein Token. Das Token wird auf deinem PC gespeichert, im Datenordner des Launchers.

## Dein Modrinth-Konto

Auch hier meldest du dich in deinem Browser an. Das Token wird in `portallauncher.cfg` im Datenordner gespeichert und immer nur an die eigenen Server von Modrinth geschickt.

## Ändern, womit Portal sich verbindet

**Einstellungen** hat unter **Netzwerk** eine Proxy-Einstellung und lässt dich den Server für die Versionsliste, den Server für die Spielressourcen und den Ort ändern, an den Logs hochgeladen werden. Lass die Serveradressen in Ruhe, außer du weißt, warum du sie änderst.
{{#accounts}}

## Der Dienst für das Portal-Konto

Dein [Portal-Konto](/help/portal-account) liegt auf einem eigenen Dienst von Portal unter `api.portallauncher.com`. Er läuft bei Cloudflare. Das hier erfährt er, und das hier speichert er.

| Was | Im Einzelnen |
|---|---|
| Wer du bist | Deine Minecraft-ID und dein Name. Kein Passwort und keine E-Mail-Adresse. Aus dem Launcher geht deine Anmeldung bei Microsoft und Minecraft nie an Portal. Wenn du dich auf der Website mit Microsoft anmeldest, gibt Microsoft Portal eine Anmeldung, die nur mit Xbox Live funktioniert. Portal nutzt sie einmal, um deine Minecraft-ID zu erfahren, und speichert sie nicht. |
| Eine tägliche Meldung | Einmal am Tag sagt der Launcher, auf welchem Betriebssystem und mit welcher Portal-Version er läuft. Portal speichert daraus Tagessummen ohne Namen: aktive und neue Konten, Betriebssysteme und Launcher-Versionen. Wenn du {{^release.asksHelp}}Spielstatistiken speichern lässt{{/release.asksHelp}}{{#release.asksHelp}}hilfst, Portal besser zu machen{{/release.asksHelp}}, werden deine Portal-Version und das Land, aus dem du dich verbindest, ebenfalls mit ihnen gespeichert. |
| Angemeldete Geräte | Der Name, den der Launcher jedem gegeben hat, und wann es zuletzt benutzt wurde. Anmelde-Tokens werden nur als Hash gespeichert. Es werden keine IP-Adressen gespeichert. |
| Freunde | Deine Freunde, Anfragen und Blockierungen. Einladungen werden 30 Minuten aufbewahrt, Einladungen zu einem Pack 7 Tage. |
| Was Freunde sehen | Ob du online bist und was du spielst, außer du schaltest **Freunden zeigen, was ich mache** aus. |
| Eine geöffnete Welt | Dass eine Welt geöffnet ist und wer ihr beitritt, nur solange sie geöffnet ist. Portal speichert keine Adresse dafür, und das Spiel selbst läuft nicht über Portal. |
{{#config.sharedWorlds}}| Geteilte Welten | Der Name der Welt und ihre Minecraft-Version, wer ihr beitreten oder sie hosten darf, wer sie offen hat und wer die letzten 200 Spielstände gemacht hat und wann. Welche PCs eine Kopie haben, als zufällige Wörter. Nie die Welt. Siehe [Eine Welt teilen](/help/shared-worlds). |
{{/config.sharedWorlds}}| Was du synchronisierst | Die Einstellungen und Listen, die du auf all deinen PCs auf demselben Stand halten willst. |
| Modrinth | Wenn du es verbindest: deine Modrinth-ID und dein Name. Die Anmeldung wird einmal genutzt, um Modrinth zu fragen, wem sie gehört, und wird nicht gespeichert. Wenn du das Abzeichen „Ersteller“ anforderst, sieht Portal nach, was du dort für alle sichtbar veröffentlicht hast und wie oft es heruntergeladen wurde. |
| Bewertungen | Was du geantwortet hast, dein Text, wer ihn lesen darf, wie lange du gespielt hattest und mit welcher Version. Eine Antwort, die niemand lesen darf, wird auch gespeichert, weil sie in die Wertung zählt. Was du als hilfreich markiert oder gemeldet hast, wird gespeichert und anderen nicht gezeigt. |
| Ersteller, denen du folgst | Die Liste, damit sie auf all deinen PCs dieselbe ist. |
| Dein Profil | Was du geschrieben hast (eine Beschreibung, dein Spitzname, Pronomen, ein Ort), wer welchen Teil sehen darf, deine [Abzeichen](/help/badges) und welche davon du zeigst, die Namen, Umhänge und Skins, die Portal gesehen hat, der Tag, an dem dein Minecraft-Profil angelegt wurde und nach dem der Launcher bei Minecraft fragt, und eine Zusammenfassung für deine Freunde: deine Stunden insgesamt nach Jahren, was du am meisten machst und welche Packs du am meisten spielst. Der Tag, an dem du etwas zum ersten Mal gemacht hast, zum Beispiel Diamanten gefunden, wird mitgespeichert, aber nicht in deinem Profil gezeigt. Die Zusammenfassung wird höchstens jeden dritten Tag gesendet, nur solange andere deine Seite sehen dürfen, und sie sagt nie, wie lange du abwesend warst. Siehe [Dein Profil](/help/your-profile). |
| Verbundene Konten | Für dein Profil, nur wenn du sie verbindest: die Seite, dein Name dort und die Nummer, unter der die Seite dich kennt. Wenn du Discord verbindest, auch die geprüften Konten, die du dort verknüpft hast. Die Anmeldung wird einmal benutzt, um zu fragen, wem das Konto gehört, und nicht behalten. Bei Twitch und Bluesky fragt Portal die Seite auch, ob das Konto dort verifiziert ist: wenn du es verbindest und danach etwa einmal pro Woche. |
| Deine Gesamtbilanz | Solange Spielstatistiken an sind, auch wenn du nichts synchronisierst: deine Stunden für jeden Monat und jede Instanz, die Stunden und Zähler jeder Welt, deine Meilensteine und zwei Summen für jeden PC: wie lange du an der Tastatur warst und wie lange abwesend. Damit stimmen deine Stunden insgesamt auch über mehrere PCs. Kein anderer Spieler sieht sie, und sie verschwindet, wenn du deine Statistiken löschst. |
| Skins in deinem Profil | Welchen Skin du ab welchem Tag getragen hast, und ältere, die du hinzugefügt hast. Alle können sie sehen, außer denen, die du ausblendest. Portal speichert den Namen, den Mojang dem Bild gegeben hat, nie das Bild selbst. |
| Kommentare | Die Kommentare, die du geschrieben hast, und die in deinem Profil, mit dem Tag und wer sie geschrieben hat. |
{{#config.messages}}| Nachrichten an Freunde | Nur solange eine auf einen Freund wartet, der nicht da ist, höchstens 30 Tage, oder auf deinen eigenen PC, wenn du sie auf der Website geschrieben hast. Die Unterhaltung liegt auf deinem PC und auf dem deines Freundes. Wenn du Nachrichten meldest: die, die du ausgewählt hast. |
{{/config.messages}}| Personen | Wem du folgst und wer dir folgt. |
| Spieler, die du ansiehst | Wenn du angemeldet das Profil eines Minecraft-Spielers öffnest, holt Portal den Namen, den Skin und den Umhang dieses Spielers, so wie Mojang sie signiert hat, um einen Verlauf der Änderungen zu speichern. Wer nachgesehen hat, wird nicht gespeichert. Dein eigener Verlauf gehört zu deinem Profil. Alle können ihn sehen, außer den Namen und Skins, die du ausblendest. |
| Meldungen | Wenn du einen Skin meldest oder was jemand geschrieben hat: was es war, der Grund und dass die Meldung von dir kam. Die Person erfährt es nicht. |
{{^release.asksHelp}}| Spielstatistiken | Bei einem neuen Konto an, bis du sie ausschaltest: jede Sitzung, wann und wie lange, das Pack und seine Mods, wie sie geendet hat, die öffentlichen Server, denen du beigetreten bist, und die Freunde, mit denen du gespielt hast, die eigenen Zählungen von Minecraft aus deinen Welten und von Servern, welche Funktionen von Portal du nutzt und was für einen PC du hast. Außerdem, wie lange das Spiel zum Starten gebraucht hat, wie viel Arbeitsspeicher und welches Java es bekommen hat, wie viele Screenshots du gemacht hast und wie viele andere Leute in einer Sitzung waren. Für jede Instanz: ihre Minecraft-Version, ihr Loader, ihre Mods, wie viele Ressourcen- und Shaderpacks sie hat und welcher Shader an ist. Für einen Absturz: sein Exit-Code, die Mod, der der Absturzbericht die Schuld gab, und ob die angebotene Lösung geholfen hat. Nie Weltnamen, Seeds, Koordinaten oder Chat. Siehe [Spielstatistiken](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Spielstatistiken | Bei einem neuen Konto an, bis du sie ausschaltest: jede Sitzung, wann und wie lange, das Pack und seine Mods, die öffentlichen Server, denen du beigetreten bist, und die Freunde, mit denen du gespielt hast, und die eigenen Zählungen von Minecraft aus deinen Welten und von Servern. Außerdem, wie lange das Spiel zum Starten gebraucht hat und wie viele Screenshots du gemacht hast. Für jede Instanz: ihre Minecraft-Version, ihr Loader, ihre Mods, wie viele Ressourcen- und Shaderpacks sie hat und welcher Shader an ist. Nie Weltnamen, Seeds, Koordinaten oder Chat. Siehe [Spielstatistiken](/help/play-statistics). |
| Was hilft, Portal besser zu machen | {{^release.helpsFromStart}}Erst, nachdem du Ja gesagt hast, bei der Einrichtung oder in den Einstellungen: {{/release.helpsFromStart}}{{#release.helpsFromStart}}An, bis du es ausschaltest, bei der Einrichtung oder in den Einstellungen: {{/release.helpsFromStart}}wie oft am Tag du die Funktionen von Portal nutzt, was für einen PC du hast (die Namen seines Prozessors und seiner Grafikkarten und auf welcher davon das Spiel lief, System, Arbeitsspeicher, Prozessorkerne, Bildschirme sowie Arbeitsspeicher und Java, die das Spiel bekommen hat), wann du zum ersten Mal eine Instanz hattest, auf „Spielen“ gedrückt und das Spiel auf dem Bildschirm gesehen hast, oder was das verhindert hat, wie jeder Start des Spiels lief und wie lange er gedauert hat, ob der PC oder Portal ausging, während du gespielt hast, ob die Zahlen eines Servers erfasst wurden, wie jede Sitzung geendet hat, und bei einem Absturz, wann er war, die Minecraft-Version, der Loader, sein Exit-Code, die Mod, der der Absturzbericht die Schuld gab, und ob die angebotene Lösung geholfen hat. {{#release.helpsFromStart}}Gesendet werden auch die Bildrate, wie viele Mods das Spiel hatte, was für ein Absturz es war, wo in „Entdecken“ du etwas installiert hast, wie oft eine Suche nichts gefunden hat (nie, wonach du gesucht hast), und welche Installationen, Updates, Importe, Anmeldungen und Versuche, einem Freund beizutreten, nicht geklappt haben und warum. Solange du Spielstatistiken speicherst, auch, zu welchem Pack ein Start gehörte. Der Launcher holt außerdem eine Liste, wie lange Packs zum Starten brauchen. Sie ist für alle gleich, und er zeigt sie neben deinen Zeiten. {{/release.helpsFromStart}}Die Angaben zu deinem PC werden gesendet, wenn du dich anmeldest und wenn sie sich ändern. Die Namen lassen sich für sich allein ausschalten. Ein Konto aus der Zeit, bevor Portal danach fragte, hatte dafür und für die Statistiken einen gemeinsamen Schalter: War er eingeschaltet, zählt das als dein Ja. Nie Dateien, Logs oder Chat, und nie eine Seriennummer oder der Name deines PCs. |
{{/release.asksHelp}}

Freunde, die der Welt des anderen beitreten, verbinden sich direkt, deshalb können sie gegenseitig ihre IP-Adresse sehen. Wenn keine direkte Verbindung möglich ist, nutzt der Launcher vielleicht ein Relay, das von Cloudflare betrieben wird.

Portal hat einen Admin, die Person, die es macht. Der Admin kann Namen sehen, wer online ist, was gespielt wird, welche Welten geöffnet sind, die Statistiken jedes Spielers und was er sendet, um Portal besser zu machen. Jedes Mal, wenn der Admin nach einer Person sucht, ihr Konto öffnet oder ihre Statistiken ansieht, wird das in einem Log festgehalten.

Du kannst alles davon sehen, herunterladen und löschen. Siehe [Deine Kontodaten herunterladen oder löschen](/help/account-data).
{{/accounts}}

## Diese Website

Die Website zählt Besuche ohne Cookies, über ihren Host Vercel. Ihre Schriften, Bilder und Sounds kommen von der Website selbst. Die Farbe und das Design, die du wählst, werden in deinem eigenen Browser gespeichert und nirgends sonst.{{#accounts}} Wenn du dich auf der Website anmeldest, speichert sie ein Cookie für diese Anmeldung, das die Skripte der Seite selbst nicht lesen können, und noch eins für die Sprache, die du wählst, falls du eine wählst.{{/accounts}}{{^accounts}} Ihr einziges Cookie hält die Sprache, die du wählst, und nur, falls du eine wählst.{{/accounts}} Mehr auf der [Datenschutzseite](/privacy).

## Den Code lesen

Portal ist Open Source unter GPL-3.0. Alles oben lässt sich im [Quellcode](https://github.com/{{config.repo}}) überprüfen.
