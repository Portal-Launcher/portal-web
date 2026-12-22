source: b9e35de4
title: Dein Jahr: Spielstatistiken
section: Dein Spiel
description: Was Portal über dein Spielen speichert, in deinen Welten und auf Servern, wie du dein Jahr auf der Website siehst und wie du es ausschaltest oder löschst.
keywords: Statistiken, Stats, Spielstatistiken, Jahresrückblick, Wrapped, Spielzeit, Stunden gespielt, Serie, abgebaute Blöcke, Server, Tracking, Statistiken ausschalten, Statistiken löschen, Minecraft Spielzeit
needs: accounts
---
Portal führt mit deinem [Portal-Konto](/help/portal-account) Buch über dein Spielen und zeigt dir dein Jahr in Minecraft. Bei einem neuen Konto ist das eingeschaltet. Du kannst es jederzeit ausschalten oder löschen, was gespeichert wurde.

## Was aufgezeichnet wird

- Wann du gespielt hast und wie lange, in welchem Paket, mit welcher Minecraft-Version und welchem Mod-Loader, und die Mods des Pakets.
- Wie weit die Uhr deines PCs von UTC abweicht, damit eine lange Nacht dort als Nacht zählt, wo du bist. Nicht, wo du bist.
- Wie eine Sitzung geendet hat, auch mit einem Absturz.
- Die öffentlichen Server, denen du beigetreten bist, und die Freunde, mit denen du gespielt hast.
- Die Zähler, die Minecraft für dich führt, etwa abgebaute Blöcke, gelaufene Strecke und erreichte Fortschritte, in deinen eigenen Welten und [auf Servern](#on-servers).
- Welche Funktionen von Portal du nutzt und auf was für einem PC du spielst.

Nie Weltnamen, Seeds, Koordinaten oder Chat.

Du kannst alles davon auf dieser Website sehen. Der Admin von Portal auch, um herauszufinden, warum etwas kaputtgeht: Die [Datenschutzseite](/privacy) sagt, was der Admin sieht und wie jeder Blick festgehalten wird.

Sitzungen, die ohne Verbindung gespielt wurden, warten auf deinem PC und werden mit der nächsten gesendet.

## Auf Servern

In einer Welt auf deinem PC schreibt Minecraft seine Zähler in eine Datei, und Portal liest diese Datei, nachdem das Spiel geschlossen wurde. Auf einem Server führt der Server die Zähler, deshalb fügt Portal beim Start des Spiels einen eigenen kleinen Helfer hinzu. Er funktioniert mit Vanilla, Fabric, Forge und NeoForge ab Minecraft 1.19. Er ist kein Mod und landet nie in deinem Mods-Ordner.

Der Helfer fragt den Server auf dieselbe Weise nach deinen Statistiken wie der Statistik-Bildschirm des Spiels: etwa eine Minute nach dem Beitreten, dann alle 2 Stunden, solange du bleibst, und immer dann, wenn du diesen Bildschirm selbst öffnest. Er sendet sonst nichts und spricht mit nichts außer dem Server, auf dem du bist. Was der Server antwortet, wird im Ordner der Instanz aufbewahrt und nach dem Schließen des Spiels mit deinen Statistiken gesendet.

Realms werden noch nicht gezählt.

Um den Helfer aus einer Instanz herauszulassen, schalte in den Einstellungen dieser Instanz **Kein Portal-Agent** ein. Sind die Statistiken aus, bleibt er aus jeder Instanz heraus.

## Was die Seite zeigt

- **Time played** (Spielzeit), die Zahl der **Sessions** (Sitzungen), deine **Longest sitting** (Längste Sitzung) und deine **Longest streak** (Längste Serie) von Tagen hintereinander.
- **Through the year** (Übers Jahr): ein Kästchen für jeden Tag, schattiert von wenig bis viel Spielzeit.
- **When you play** (Wann du spielst): an welchen Wochentagen und zu welchen Uhrzeiten du am meisten spielst.
- **What you played** (Was du gespielt hast), mit **Minecraft versions** (Minecraft-Versionen) und **Mod loaders** (Mod-Loader), jeweils nach Zeit.
- **In the game** (Im Spiel): die eigenen Zähler des Spiels, zusammengezählt aus den Welten, die du in dem Jahr gespielt hast.

Öffne sie unter [dein Jahr](/stats). Dafür musst du angemeldet sein: Siehe [Dein Portal-Konto](/help/portal-account#sign-in-to-the-website).

## Aus- oder einschalten

- **Im Launcher:** **Einstellungen**, dann **Portal-Konto**, dann **Meine Spielstatistiken speichern**.
- **Auf dieser Website:** **Play statistics** (Spielstatistiken) auf [deiner Kontoseite](/account), unter **Privacy** (Datenschutz), oder die Schaltfläche unten auf [dein Jahr](/stats).
{{#release.asksStatistics}}- **Beim Installieren:** Schalte **Spielstatistiken** in den **Optionen** des Installers aus oder entferne das Häkchen bei **Spielstatistiken** auf der Seite **Komponenten** des vollständigen Installers. Portal schaltet sie dann in deinem Konto aus, wenn es sich zum ersten Mal anmeldet, bevor irgendetwas gesendet wird.{{/release.asksStatistics}}

Ausschalten beendet die Aufzeichnung, und der Kontodienst lehnt alles über dein Spielen ab, solange es aus ist. Was bis dahin gesammelt wurde, bleibt, bis du es löschst.

Ein Konto, das vor Portal 2.1.0 angelegt wurde, behält die Wahl, die es hatte, seine Statistiken bleiben also aus, bis du sie einschaltest.

## Löschen, was gesammelt wurde

Drück **Delete my statistics** (Meine Statistiken löschen) unten auf [dein Jahr](/stats) oder **Meine Statistiken entfernen** in den Einstellungen **Portal-Konto** des Launchers. Jedes bisher gesammelte Jahr wird entfernt, und das lässt sich nicht rückgängig machen. Der Schalter entscheidet, ob neue gespeichert werden, schalte ihn also auch aus, um aufzuhören.

Wenn du dein ganzes Konto löschst, werden auch deine Statistiken entfernt. Siehe [Deine Kontodaten herunterladen oder löschen](/help/account-data).
