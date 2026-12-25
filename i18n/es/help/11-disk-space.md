source: cb7b5ed2
title: Espacio en disco
seo: Cómo ahorra espacio en disco Portal Launcher
section: Mods y packs
description: Portal guarda una sola copia de un archivo que usan varias instancias. Así es como funciona, cuánto ha ahorrado y cómo recuperar más espacio.
keywords: almacenamiento, espacio, disco duro, ssd, disco lleno, archivos duplicados, archivos compartidos, enlaces, caché, borrar caché, archivar, onedrive, otra unidad, liberar espacio
---
Cuando dos instancias tienen exactamente el mismo archivo, la mayoría de los launchers lo guardan dos veces en el disco. Portal lo guarda una vez y lo enlaza en cada instancia que lo usa.

Esto solo vale para archivos idénticos, byte a byte. Dos instancias con la misma versión de un mod comparten una sola copia. Dos instancias con versiones distintas de ese mod guardan cada una la suya, porque son archivos distintos.

No tienes que hacer nada. Portal revisa tu biblioteca un poco después de iniciarse, y otra vez cada vez que llegan archivos a una instancia. Abarca mods, paquetes de recursos y paquetes de shaders.

## Nada más cambia

Cada instancia sigue teniendo su propio archivo, con su nombre, en su propia carpeta `mods`. Activar o desactivar un mod, actualizarlo o eliminarlo en una instancia no afecta a las demás. Si actualizas un mod en una, esa instancia recibe el archivo nuevo y las demás conservan el antiguo.

Un archivo solo se sustituye por uno compartido después de comparar sus bytes, y no se toca nada mientras el juego de esa instancia está en marcha.

## Cuánto ha ahorrado

**Ajustes** y luego **Almacenamiento** muestra cuánto espacio usa Portal, cuánto ahorran las copias compartidas y cuánto ocupa cada instancia. **Volver a comprobar** revisa ahora todas las instancias en lugar de esperar.

Los archivos que ya no usa ninguna instancia se eliminan automáticamente. Portal los conserva un tiempo más si todavía podrían hacer falta para deshacer algo o para restaurarlo desde la papelera de reciclaje.

## Instancias que guardan sus propias copias

Estos enlaces solo funcionan dentro de una misma unidad, y no en todas partes. Una instancia guarda copias completas de sus archivos, como en cualquier launcher, cuando su carpeta está:

- en una unidad distinta de las demás,
- dentro de OneDrive,
- en una unidad que no puede darle dos nombres a un archivo, como las unidades FAT, exFAT y de red.

La página Almacenamiento indica cada carpeta a la que le pasa esto, y por qué.

## Recuperar más espacio

La misma página tiene más:

- **Archivar** empaqueta en un solo archivo una instancia a la que no estás jugando y la saca de tu biblioteca. **Restaurar** la devuelve tal como estaba.
- **Liberar espacio** borra lo que Portal puede volver a descargar: packs e imágenes descargados, listas de versiones y registros de hace más de 30 días.
- **Comprobar archivos guardados** lee cada archivo compartido y lo compara con lo que se descargó. Un archivo dañado se vuelve a descargar.
