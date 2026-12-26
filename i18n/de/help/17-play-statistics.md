source: 2a2112f6
title: Spielstatistiken
seo: Deine Minecraft-Statistiken in Portal Launcher
section: Dein Spiel
description: Was Portal über dein Spielen speichert, in deinen Welten und auf Servern, und wie du es ausschaltest oder löschst.
keywords: Statistiken, Stats, Spielstatistiken, Spielzeit, Stunden gespielt, Serie, abgebaute Blöcke, Server, Tracking, Statistiken ausschalten, Statistiken löschen, Minecraft Spielzeit
needs: accounts
---
Portal führt mit deinem [Portal-Konto](/help/portal-account) Buch über dein Spielen. Die Stunden und Zahlen in [deinem Profil](/help/your-profile) kommen daher. Bei einem neuen Konto ist das eingeschaltet. Du kannst es jederzeit ausschalten oder löschen, was gespeichert wurde.

## Was aufgezeichnet wird

- Wann du gespielt hast und wie lange, in welchem Paket, mit welcher Minecraft-Version und welchem Mod-Loader, und die Mods des Pakets.
- Wie weit die Uhr deines PCs von UTC abweicht, damit eine lange Nacht dort als Nacht zählt, wo du bist. Wo das ist, wird nicht aufgezeichnet.
{{^release.asksHelp}}- Wie eine Sitzung geendet hat, auch mit einem Absturz.
{{/release.asksHelp}}- Die öffentlichen Server, denen du beigetreten bist, und die Freunde, mit denen du gespielt hast.
- Die Zähler, die Minecraft für dich führt, etwa abgebaute Blöcke, gelaufene Strecke und erreichte Fortschritte, in deinen eigenen Welten und [auf Servern](#on-servers).
{{^release.asksHelp}}- Welche Funktionen von Portal du nutzt und auf was für einem PC du spielst.{{/release.asksHelp}}

Nie Weltnamen, Seeds, Koordinaten oder Chat.

**Download my data** (Meine Daten herunterladen) auf [deiner Kontoseite](/account) gibt dir alles davon in einer Datei. Der Admin von Portal kann es auch sehen, um herauszufinden, warum etwas kaputtgeht: Die [Datenschutzseite](/privacy) sagt, was der Admin sieht und wie jeder Blick festgehalten wird.

{{#release.asksHelp}}Welche Funktionen von Portal du nutzt, was für einen PC du hast, wie Spiele starten und was abgestürzt ist, gehört nicht dazu. Das ist [Portal besser machen](#help-make-portal-better), eine eigene Entscheidung.

{{/release.asksHelp}}Sitzungen, die ohne Verbindung gespielt wurden, warten auf deinem PC und werden mit der nächsten gesendet.

## Auf Servern

In einer Welt auf deinem PC schreibt Minecraft seine Zähler in eine Datei, und Portal liest diese Datei, nachdem das Spiel geschlossen wurde. Auf einem Server führt der Server die Zähler, deshalb fügt Portal beim Start des Spiels einen eigenen kleinen Helfer hinzu. Er kommt nur in die Minecraft-Versionen und Loader, mit denen er getestet wurde. Überall sonst wird nichts hinzugefügt, und in den Statistiken der Instanz steht, dass Server dort nicht gezählt werden. Der Helfer ist kein Mod und landet nie in deinem Mods-Ordner.

Der Helfer fragt den Server auf dieselbe Weise nach deinen Statistiken wie der Statistik-Bildschirm des Spiels: etwa eine Minute nach dem Beitreten, dann alle 2 Stunden, solange du bleibst, und immer dann, wenn du diesen Bildschirm selbst öffnest. Er sendet sonst nichts und spricht mit nichts außer dem Server, auf dem du bist. Was der Server antwortet, wird im Ordner der Instanz aufbewahrt und nach dem Schließen des Spiels mit deinen Statistiken gesendet.

Realms werden noch nicht gezählt.

Um den Helfer aus einer Instanz herauszulassen, schalte in den Einstellungen dieser Instanz **Ohne den Portal-Agent starten** ein. Sind die Statistiken aus, bleibt er aus jeder Instanz heraus.

## Aus- oder einschalten

- **Im Launcher:** **Einstellungen**, dann {{^release.asksHelp}}**Portal-Konto**{{/release.asksHelp}}{{#release.asksHelp}}**Konto**{{/release.asksHelp}}, dann **Meine Spielstatistiken speichern**.
- **Auf dieser Website:** **Play statistics** (Spielstatistiken) auf [deiner Kontoseite](/account), unter **Privacy** (Datenschutz).
{{#release.asksStatistics}}- **Beim Installieren:** Schalte **Spielstatistiken** in den **Optionen** des Installers aus oder entferne das Häkchen bei **Spielstatistiken** auf der Seite **Komponenten** des vollständigen Installers. Portal schaltet sie dann in deinem Konto aus, wenn es sich zum ersten Mal anmeldet, bevor irgendetwas gesendet wird.{{/release.asksStatistics}}

Ausschalten beendet die Aufzeichnung, und der Kontodienst lehnt alles über dein Spielen ab, solange es aus ist. Was bis dahin gesammelt wurde, bleibt, bis du es löschst.

Ein Konto, das vor Portal 2.1.0 angelegt wurde, behält die Wahl, die es hatte, seine Statistiken bleiben also aus, bis du sie einschaltest.

{{#release.asksHelp}}## Portal besser machen

{{^release.helpsFromStart}}Portal fragt das ein einziges Mal, während der Einrichtung, und nichts ist vorausgewählt. Hast du Portal eingerichtet, bevor es die Frage gab, sagt dir ein Hinweis einmal, wo der Schalter ist. Sagst du Ja, sendet Portal,{{/release.helpsFromStart}}{{#release.helpsFromStart}}Das ist an, bis du es ausschaltest. Die Einrichtung sagt, was gesendet wird, und dort kannst du das Häkchen wegnehmen. Hast du Portal schon vorher eingerichtet, sagt dir ein Hinweis einmal, dass es an ist und wo du es ausschaltest. Bevor du eines von beiden gesehen hast, wird nichts gesendet. Portal sendet,{{/release.helpsFromStart}} wie oft du seine Funktionen nutzt, was für einen PC du hast, mit den Namen seines Prozessors und seiner Grafikkarten, wie weit du damit gekommen bist, wie jeder Start des Spiels lief und wie lange er gedauert hat, ob der PC oder Portal ausging, während du gespielt hast, ob die Zahlen eines Servers erfasst wurden, wie jede Sitzung geendet hat und, wenn ein Spiel abstürzt, worauf es lief und welcher Mod schuld war. Die Angaben zu deinem PC werden gesendet, wenn du dich anmeldest, noch bevor du irgendetwas gespielt hast, und wenn sie sich ändern. {{^release.helpsFromStart}}Bis du Ja sagst, wird nichts davon gesendet. {{/release.helpsFromStart}}{{#release.helpsFromStart}}Gesendet werden auch die Bildrate, wie viele Mods das Spiel hatte, was für ein Absturz es war, wo in Entdecken du etwas installiert hast, wie oft eine Suche nichts gefunden hat (nie, wonach du gesucht hast), und welche Installationen, Updates, Importe, Anmeldungen und Versuche, einem Freund beizutreten, nicht geklappt haben und warum. Solange du Spielstatistiken speicherst, auch, zu welchem Paket ein Start gehörte. {{/release.helpsFromStart}}Nie Dateien, Logs oder Chat, und nie eine Seriennummer oder der Name deines PCs.

{{#release.helpsFromStart}}Dafür zeigen die Statistiken einer Instanz, wie lange Pakete derselben Größe auf PCs mit so viel Arbeitsspeicher wie deinem zum Starten brauchen, sobald genug Leute hinter der Zahl stehen.

{{/release.helpsFromStart}}Die Namen deines Prozessors und deiner Grafikkarten lassen sich für sich allein ausschalten, mit **Meinen Prozessor und meine Grafikkarte nennen** direkt darunter. Hast du Ja gesagt, bevor Portal nach diesen Namen gefragt hat, werden sie nicht gesendet, bis du das einschaltest.

Mit deinen Spielstatistiken hat das nichts zu tun: Beides kann ohne das andere an sein. Schalte es wieder aus, wann immer du willst: Dann wird nichts mehr gesendet, und was vorher gesendet wurde, wird sofort gelöscht.

- **Im Launcher:** **Einstellungen**, dann **Konto**, dann **Portal besser machen**.
- **Auf dieser Website:** **Help make Portal better** (Portal besser machen) auf [deiner Kontoseite](/account), unter **Privacy** (Datenschutz).

Ein Konto aus der Zeit, bevor Portal danach fragte, hatte einen einzigen Schalter für beides und macht mit dem weiter, was er gesagt hat. War dieser Schalter eingeschaltet, zählt das als dein Ja, auch wenn du ihn nie angerührt hast.

{{/release.asksHelp}}## Löschen, was gesammelt wurde

Drück **Delete my statistics** (Meine Statistiken löschen) unter **Your data** (Deine Daten) auf [deiner Kontoseite](/account) oder **Meine Statistiken entfernen** im Launcher in den Einstellungen unter {{^release.asksHelp}}**Portal-Konto**{{/release.asksHelp}}{{#release.asksHelp}}**Konto**{{/release.asksHelp}}. Jedes bisher gesammelte Jahr wird entfernt, und das lässt sich nicht rückgängig machen.{{#release.asksHelp}} Was gesendet wurde, um Portal besser zu machen, wird auch entfernt. Solange das eingeschaltet ist, sendet dein Launcher kurz danach wieder, was für einen PC du hast.{{/release.asksHelp}} Der Schalter entscheidet, ob neue Statistiken gespeichert werden, schalte ihn also auch aus, um aufzuhören.

Wenn du dein ganzes Konto löschst, werden auch deine Statistiken entfernt. Siehe [Deine Kontodaten herunterladen oder löschen](/help/account-data).
