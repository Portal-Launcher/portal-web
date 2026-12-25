source: 8948f9a7
title: Einen Absturz beheben
seo: Hilfe bei Abstürzen: was jede Schaltfläche in Portal tut
section: Hilfe und Sicherheit
description: Was Portal tut, wenn das Spiel abstürzt, und wie du den schuldigen Mod findest, wenn das Log es nicht verrät.
keywords: Absturz, abgestürzt, stürzt ab, Spiel startet nicht, Minecraft schließt sich, Exit Code, Fehler, Fehlercode, kaputter Mod, fehlende Abhängigkeit, zu wenig Arbeitsspeicher, out of memory, falsches Java, Bisect, schuldigen Mod finden, Absturzbericht, crash report, Log
---
Wenn Minecraft abstürzt, öffne die Instanz. Die Übersicht zeigt **Beim letzten Spielen abgestürzt**, dazu in einem Satz, was schiefgelaufen ist, und die Lösung auf einer Schaltfläche.

![Die Übersicht nach einem Absturz. Sie sagt, dass ein benötigter Mod fehlt, und bietet eine Schaltfläche, um diesen Mod zu holen, und ein Menü namens „Andere Wege“.](p-crash)

## Was sie dir sagen kann

| Was schiefgelaufen ist | Was Portal anbietet |
|---|---|
| Ein Mod braucht einen anderen Mod, der fehlt oder zu alt ist | Ihn holen. |
| Nicht genug Arbeitsspeicher | Der Instanz mehr geben. |
| Das falsche Java für dieses Minecraft | Zum richtigen wechseln. |
| Ein Mod ist veraltet | Ihn aktualisieren. |
| Vor dem letzten Update ging es | Dieses Update rückgängig machen. |
| Bevor du mehreres geändert hast, ging es | Zu den letzten Mods zurückkehren, die funktioniert haben. |
| Ein Mod wird im Absturz genannt | Diesen Mod ausschalten. |

**Andere Wege** neben der Hauptschaltfläche listet alles andere auf, was infrage kommt.

## Wenn das Log es nicht verrät

Drück auf **Den schuldigen Mod finden**. Portal schaltet die Hälfte deiner Mods ab und bittet dich, „Spielen“ zu drücken. Meist erkennt es selbst, ob das Spiel abgestürzt ist. Wenn nicht, sagst du es: **Es ist abgestürzt** oder **Es hat funktioniert**. Dann halbiert es wieder. Bei einem Paket mit 200 Mods bleibt nach etwa neun Versuchen ein Name übrig.

Wenn es fertig ist, wird jeder Mod wieder eingeschaltet, auch der gefundene. Du entscheidest, was mit ihm passiert: ihn aus lassen, ihn aktualisieren, falls es eine neuere Version gibt, oder ihn lassen, wie er ist.

## Immer noch nicht gelöst

Ist in der Instanz der [Laufzeit-Boost](/help/runtime-boost) an, schalte ihn aus und versuch es noch einmal, um ihn auszuschließen.

Der Tab **Logs** enthält alles, was das Spiel ausgegeben hat. Wenn du [um Hilfe bittest](/help/get-help), macht genau dieses Log das Problem lösbar.

Du nutzt Portal nicht oder willst das Log selbst lesen? [Füg es in den Absturzleser ein](/fix-minecraft-modpack-crash#read).
