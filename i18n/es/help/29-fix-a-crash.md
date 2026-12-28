source: 8948f9a7
title: Solucionar un cierre inesperado
seo: Cierres inesperados en Portal Launcher: qué hace cada botón
section: Ayuda y seguridad
description: Qué hace Portal cuando el juego se cierra inesperadamente, y cómo buscar el mod problemático cuando el registro no lo dice.
keywords: crash, crashea, cierre inesperado, se cierra, minecraft se cierra solo, minecraft no abre, el juego no inicia, código de salida, exit code, error, mod roto, dependencia que falta, sin memoria, out of memory, java incorrecto, bisección, encontrar el mod que falla, informe de error, crash report, registro, log
---
Cuando Minecraft se cierre inesperadamente, abre la instancia. El Resumen dice **Se cerró inesperadamente la última vez que jugaste**, con una frase que explica qué salió mal y un botón con la solución.

![El Resumen después de un cierre inesperado. Dice que falta un mod necesario, y ofrece un botón para conseguir ese mod y un menú llamado Otras formas.](p-crash)

## Lo que te puede decir

| Qué salió mal | Qué ofrece Portal |
|---|---|
| Un mod necesita otro mod que falta o es demasiado antiguo | Conseguirlo. |
| No hay suficiente memoria | Darle más a la instancia. |
| El Java no es el adecuado para este Minecraft | Cambiar al correcto. |
| Un mod está desactualizado | Actualizarlo. |
| Funcionaba antes de la última actualización | Deshacer esa actualización. |
| Funcionaba antes de que cambiaras varias cosas | Volver a los últimos mods que funcionaban. |
| El informe del cierre nombra un mod | Desactivar ese mod. |

**Otras formas**, junto al botón principal, muestra todo lo demás que podría aplicarse.

## Cuando el registro no lo dice

Presiona **Buscar el mod problemático**. Portal desactiva la mitad de tus mods y te pide que presiones Jugar. Normalmente ve por sí mismo si el juego se cerró. Cuando no puede saberlo, se lo dices tú: **Se cerró inesperadamente** o **Funcionó**. Luego vuelve a dividir por la mitad. En un pack de 200 mods, llega al culpable en unos nueve intentos.

Cuando termina, todos los mods vuelven a estar activados, incluido el que encontró. Tú eliges qué pasa con ese: dejarlo desactivado, actualizarlo si hay una versión más reciente, o dejarlo como está.

## Si sigue sin funcionar

Si la instancia tiene activada la [Mejora de rendimiento](/help/runtime-boost), desactívala y prueba una vez más, para descartarla.

La pestaña **Registros** tiene todo lo que escribió el juego. Si [pides ayuda](/help/get-help), ese registro es lo que permite solucionar el problema.

¿No usas Portal, o prefieres leer el registro por tu cuenta? [Pégalo en el lector de cierres inesperados](/fix-minecraft-modpack-crash#read).
