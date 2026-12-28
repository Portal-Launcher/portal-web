source: 1f3f801f
title: Mundos y copias de seguridad
seo: Copias de seguridad de mundos de Minecraft - Portal Launcher
section: Tu juego
description: Dónde están tus mundos, cómo hacer una copia de seguridad de uno y volver a una copia anterior, y cómo mover un mundo entre instancias.
keywords: copia de seguridad, backup, saves, partidas guardadas, restaurar, mundo perdido, mundo corrupto, mundo dañado, mundo borrado, importar un mundo, copiar un mundo, carpeta del mundo, mapa, juego rápido, quick play
---
Cada instancia tiene sus propios mundos. Están en la pestaña **Mundos** de la instancia, con su modo de juego, su tamaño y cuándo los jugaste por última vez.

![La pestaña Mundos de una instancia, con una tarjeta por cada mundo. Cada tarjeta tiene los botones Jugar y Hacer copia, y encima hay un botón Importar un mundo.](worlds)

## Hacer una copia de seguridad de un mundo

Presiona **Hacer copia** en la tarjeta del mundo. Portal hace una copia del mundo tal como está ahora y la guarda con la instancia.

Una copia de seguridad es un zip normal del mundo, así que se puede importar en cualquier lugar que acepte el zip de un mundo. Si el mundo no cambió desde su última copia de seguridad, no se crea una copia nueva.

## Hacer una copia de seguridad antes de cada inicio

Portal puede hacerlo por ti. Viene desactivado, y lo activas en cada instancia donde lo quieras.

1. Abre la instancia y ve a su pestaña **Ajustes**.
2. En **Copias de seguridad de mundos**, activa **Hacer una copia de seguridad de los mundos antes de cada inicio**.
3. Pon **Cuántas copias de seguridad conservar** en 3, 5, 10 o 20.

Solo se copian los mundos que cambiaron desde su última copia de seguridad. Ese número se aplica a cada mundo. Las copias más antiguas se eliminan para hacer lugar, salvo las que hiciste tú con **Hacer copia**.

## Volver a una copia de seguridad

1. Abre el menú del mundo en su tarjeta y elige **Restaurar una copia de seguridad**.
2. Elige el momento al que quieres volver.
3. Presiona **Restaurar**.

Antes de restaurar, el mundo se guarda tal como está ahora en una copia de seguridad nueva, así que la restauración también se puede deshacer.

## Jugar un mundo directamente

**Jugar** en la tarjeta de un mundo inicia el juego y abre ese mundo, sin pasar por la pantalla de título. Para entrar directamente a un mundo hace falta una versión de Minecraft lo bastante reciente como para permitirlo. En una versión más antigua, abre el mundo desde el menú del propio juego.

Para que una instancia abra siempre el mismo mundo, ve a su pestaña **Ajustes** y pon **Al iniciar el juego** en **Un mundo**. Esa opción solo aparece cuando la versión de Minecraft de la instancia lo permite.

## Traer un mundo

Presiona **Importar un mundo** y elige un `.zip`, o suelta una carpeta de mundo o un `.zip` en cualquier parte de la pestaña Mundos.

## Copiar un mundo a otra instancia

Abre el menú del mundo y elige **Copiar a otra instancia**. El original se queda donde está.

> Un mundo que se abre en un Minecraft más reciente no puede volver a uno más antiguo. Cópialo, y conserva el original, antes de probarlo en una versión más reciente.

## Eliminar un mundo

Elige **Eliminar** en el menú del mundo. El mundo no se pierde: se mueve a las copias de seguridad de la instancia, y Portal te ofrece **Deshacer**. Más adelante, el botón **Eliminados** de la pestaña Mundos muestra los mundos que eliminaste, cada uno con un **Restaurar**.

No se puede eliminar un mundo mientras el juego lo tiene abierto.

## Dónde están los archivos

| Qué | Dónde |
|---|---|
| Mundos | La carpeta `saves` dentro de la carpeta `minecraft` de la instancia, que en algunas instancias se llama `.minecraft` |
| Copias de seguridad | La carpeta `backups\worlds` dentro de la carpeta de la instancia, con una carpeta por cada mundo |

**Abrir carpeta** en el menú de un mundo te lleva directamente a ella. Como las copias de seguridad están dentro de la instancia, al eliminar la instancia también se eliminan. Para tener una copia a salvo de eso, [exporta la instancia](/help/export-and-import) con sus mundos, o copia los zips de las copias de seguridad a otro lugar.

**Ajustes** y luego **Almacenamiento** muestra cuánto espacio ocupan todas tus copias de seguridad.
{{#config.accounts}}{{#config.sharedWorlds}}

## Compartir un mundo con amigos

Tú y tus amigos pueden turnarse como anfitriones de un mundo, sin necesidad de un servidor. Consulta [Compartir un mundo](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
