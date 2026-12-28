source: 4d96bd1a
title: Memoria y Java
seo: Ajustes de memoria y Java en Portal Launcher
section: Tu juego
description: Dale a Minecraft más o menos memoria, en todas las instancias o en una, y deja que Portal elija el Java adecuado o elígelo tú.
keywords: ram, memoria, asignar más ram, dar más ram a minecraft, sin memoria, out of memory, xmx, xms, java, jdk, jre, versión de java, java incorrecto, temurin, zulu, argumentos jvm, argumentos de java, recolector de basura, garbage collector, lag, minecraft va lento
---
Minecraft funciona con Java, y Java necesita saber cuánta memoria puede usar el juego. Portal configura ambas cosas por ti. Cámbialas cuando un pack pida más memoria o cuando el juego diga que se quedó sin ella.

## Cuánta memoria darle

La primera vez que se abre, Portal ajusta la memoria según la que tiene tu PC. Se queda por debajo de tres cuartas partes de la memoria de la PC y nunca baja de 1 GB.

Más no siempre es mejor. Como explica el propio ajuste, los modpacks grandes necesitan más, pero darle al juego mucha más memoria de la que necesita no lo hace más rápido.

## Cambiarla para todas las instancias

Abre **Ajustes** y luego **Minecraft**. El grupo **Memoria** tiene:

| Ajuste | Qué es |
|---|---|
| **Memoria para el juego** | La memoria máxima que puede usar Minecraft. Este es el que hay que cambiar. |
| **Memoria inicial** | La que Java toma apenas empieza el juego, antes de ir subiendo hasta la cantidad de arriba. |
| **Avisar cuando a la PC le falte memoria** | Antes de iniciar, Portal comprueba que la PC tenga libre toda la memoria que se le da al juego, y te avisa si no la tiene. |

## Cambiarla para una instancia

Puedes darle más memoria a un modpack pesado que al resto.

1. Abre la instancia y ve a su pestaña **Ajustes**.
2. En **Java y memoria**, cambia **Memoria**. Portal muestra al lado una cantidad recomendada.

Si cambias una fila, queda configurada solo para esta instancia. La flecha que tiene al lado devuelve la fila a lo que dice **Ajustes**.

Al crear una instancia, **Avanzado**, en la ventana **Nueva instancia**, tiene **Darle a esta instancia su propio límite**, que hace lo mismo.

## Cuando no alcanza

- Si el juego se cerró inesperadamente porque se quedó sin memoria, el Resumen de la instancia lo dice y te ofrece darle más. Consulta [Solucionar un cierre inesperado](/help/fix-a-crash).
- Si la PC no tiene libre esa cantidad de memoria cuando presionas **Jugar**, Portal te pregunta primero y te ofrece iniciar el juego con menos.

## Java

Deja activado **Dejar que Portal gestione Java**. Así Portal descarga el Java adecuado para cada versión de Minecraft y lo mantiene actualizado. Cada versión de Minecraft necesita una versión de Java distinta, y esto es lo que más suele salir mal cuando se configura a mano.

Las demás opciones están en **Ajustes**, en **Minecraft**, en el grupo **Java**:

| Ajuste | Qué hace |
|---|---|
| **Descargar Java si ninguno es adecuado** | Deja que Portal descargue un Java cuando ninguno de los que hay en la PC sirve para la versión de Minecraft. |
| **Usar este Java** | Elige un mismo Java para todas las instancias. Portal puede buscar los que ya hay en esta PC, o puedes usar **Explorar** para elegir uno. |
| **Obtener otro Java** | Descarga un Java específico en la carpeta de Portal, para un pack que pide una versión o un proveedor que Portal no elegiría. Puedes elegir entre Eclipse Temurin y Azul Zulu. |
| **Argumentos de Java** | Opciones adicionales para el comando que inicia el juego. No pongas `-Xmx` ni `-Xms`: los ajustes de memoria de arriba ya los agregan. |
| **Omitir la comprobación de la versión de Java** | Deja que un juego se inicie con un Java que su versión de Minecraft no admite. Lo normal es que se cierre inesperadamente. Algunos modpacks antiguos lo necesitan. |

Algunas de estas filas solo aparecen cuando **Ajustes avanzados** está activado, al final de la lista de Ajustes.

## Otro Java para una instancia

En la pestaña **Ajustes** de la instancia, en **Java y memoria**, presiona **Usar otro** junto a **Java**, o usa **Explorar** para elegir uno. A partir de ahí, la instancia siempre se inicia con el Java que elegiste, y Portal no lo actualiza ni lo reemplaza.

## Dónde se guarda Java

Las versiones de Java que descarga Portal se descomprimen en la **Carpeta de Java**. Se configura en **Ajustes**, en **Carpetas**, y al principio es la carpeta `java` dentro de la carpeta de datos de Portal.

## Ajuste fino

**Fotogramas más estables** y **Recolector de basura** cambian cómo limpia Java la memoria mientras el juego está abierto. [Mejora de rendimiento](/help/runtime-boost) los explica, junto con el interruptor que los configura por ti.

## Cuánta darle

A Minecraft sin mods le bastan de 2 a 4 GB, y los packs grandes piden de 6 a 8 GB. [Cuánta RAM necesita Minecraft](/allocate-more-ram-to-minecraft)
