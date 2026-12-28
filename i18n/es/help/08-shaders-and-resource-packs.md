source: 5dc5b1f9
title: Shaders y paquetes de recursos
seo: Agregar shaders y paquetes de recursos en Portal Launcher
section: Mods y packs
description: Cómo agregar paquetes de shaders y paquetes de recursos a una instancia, y qué necesita un paquete de shaders para aparecer en el juego.
keywords: shaders, paquetes de shaders, shader packs, iris, optifine, texturas, paquetes de texturas, texture packs, paquetes de recursos, resource packs, resourcepacks, shaderpacks, paquetes de datos, data packs, zip, cómo poner shaders en minecraft
---
Los paquetes de recursos y los paquetes de shaders se agregan igual que los mods, en la pestaña **Contenido** de la instancia. La pestaña tiene cuatro listas: **Mods**, **Paquetes de recursos**, **Shaders** y **Paquetes de datos**.

![La pestaña Contenido de una instancia, con Mods, Paquetes de recursos, Shaders y Paquetes de datos arriba y un botón Agregar contenido a la derecha.](content)

## Agregar uno

1. Abre la instancia y ve a **Contenido**.
2. Elige **Paquetes de recursos** o **Shaders**.
3. Presiona **Agregar contenido** para buscar en Modrinth y CurseForge para esta instancia, o arrastra a la lista un `.zip` que ya tengas.

**Descubrir** también tiene las pestañas **Paquetes de recursos** y **Shaders**, por si prefieres explorar primero y elegir la instancia después.

## Los shaders necesitan un mod de shaders

Minecraft no puede mostrar paquetes de shaders por sí solo. Un paquete de shaders necesita Iris u OptiFine instalado como mod en la misma instancia.

- **Iris** está en Modrinth y CurseForge. Agrégalo desde la lista **Mods** como cualquier otro mod.
- **OptiFine** no se publica en Modrinth ni en CurseForge, así que Portal no puede descargarlo por ti. Si lo usas, agrega su `.jar` a mano: consulta [Agregar mods](/help/add-mods#a-file-you-already-have).

Si la instancia no tiene loader de mods, primero hay que instalar uno. Su pestaña Contenido ofrece **Instalar un loader de mods**.

Después, inicia el juego y elige el paquete de shaders en los ajustes del propio mod de shaders.

## Paquetes de recursos

Un paquete de recursos tiene que estar seleccionado en el juego para cambiar algo. Puedes hacerlo desde Portal: abre el menú del paquete en su fila y elige **Seleccionar en el juego**. **Quitar la selección en el juego** lo deshace. La elección se escribe en las opciones del propio juego, así que esta opción aparece cuando ya jugaste la instancia al menos una vez.

Cada fila tiene además un interruptor, igual que los mods. Un paquete desactivado se queda en la instancia, pero el juego no lo ve.

## Dónde están los archivos

Los paquetes de recursos están en la carpeta `resourcepacks` de la instancia y los paquetes de shaders, en su carpeta `shaderpacks`. **Mostrar archivo en la carpeta**, en el menú de una fila, abre la que corresponde.

Portal guarda en el disco una sola copia de cada paquete, aunque lo usen muchas instancias. Consulta [Espacio en disco](/help/disk-space).

## Los mismos paquetes en todas partes

La [sincronización](/help/sync-options) puede copiar entre instancias el orden de los paquetes de recursos y tus ajustes de shaders. Un [pack compartido](/help/share-a-pack) lleva sus paquetes de recursos a todos sus miembros.
