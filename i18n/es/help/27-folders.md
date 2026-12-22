source: 6d304df0
title: Mover tus instancias y tus datos
seo: Mover los datos de Portal Launcher a otra unidad
section: Hazlo tuyo
description: Guarda las instancias en otra unidad, descubre dónde guarda Portal cada cosa y ejecuta Portal con sus datos al lado.
keywords: mover instancias, otra unidad, otro disco, disco d, segundo disco, disco externo, usb, carpeta de instancias, carpeta de datos, appdata, dónde están mis archivos, portable, portátil, portable.txt, cambiar ubicación, disco c lleno, onedrive
---
Portal guarda dos tipos de cosas: el propio launcher y tus datos. Tus datos son tus instancias, con sus mundos y sus mods, y tus ajustes y cuentas.

| Qué | Dónde está al principio |
|---|---|
| El launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Tus datos | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| En un Mac: el launcher | `/Applications/Portal Launcher.app` |
| En un Mac: tus datos | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| En Linux: el launcher | el AppImage, donde lo tengas |
| En Linux: tus datos | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Tus instancias | La carpeta `instances`, dentro de tus datos |

En Windows, pega una ruta en la barra de direcciones del Explorador de archivos para abrirla.{{#release.dmg}} En un Mac, pulsa **Mayúsculas Comando G** en el Finder y pégala.{{/release.dmg}} **Abrir carpeta**, en el menú de una instancia, te lleva directamente a esa instancia.

## Guardar instancias en otra unidad

Las instancias son lo que más ocupa, y Portal puede leerlas desde más de un sitio.

1. Abre **Ajustes** y luego **Carpetas**.
2. Junto a **Carpetas de instancias**, pulsa **Añadir carpeta** y elige una carpeta en la otra unidad.
3. En la carpeta nueva, elige **Hacer predeterminada**. A partir de ahora, las instancias nuevas van ahí.

Las instancias que ya estén en una carpeta que añadas aparecen en tu biblioteca.

## Mover una instancia que ya tienes

Portal no tiene un botón para esto. Una instancia es una carpeta con una copia de Minecraft dentro, así que lo que mueves es la carpeta:

1. Cierra Portal.
2. En el Explorador de archivos, mueve la carpeta de la instancia desde la carpeta de instancias antigua a la nueva.
3. Inicia Portal. La instancia está en tu biblioteca igual que antes.

Las dos carpetas tienen que estar en la lista de **Carpetas de instancias**. Si prefieres no mover carpetas a mano, [exporta la instancia](/help/export-and-import) como **Zip de Portal** e impórtala otra vez después de hacer predeterminada la carpeta nueva.

> Las instancias que están en una unidad distinta del resto guardan copias completas de sus mods en lugar de compartirlos, así que ocupan más espacio. Lo mismo pasa con una carpeta dentro de OneDrive. Consulta [Espacio en disco](/help/disk-space).

## Una unidad que no está conectada

Si Portal no puede llegar a una carpeta de instancias, lo dice en **Ajustes**, en **Carpetas**. Conecta la unidad y sus instancias vuelven. Mientras tanto no se olvida nada.

## Quitar una carpeta de la lista

Cada carpeta de la lista se puede quitar de Portal. Sus instancias salen de tu biblioteca, y los archivos se quedan en el disco.

## Las demás carpetas

La misma página decide dónde van algunas cosas más:

| Carpeta | Qué hay dentro |
|---|---|
| **Carpeta de mods** | Un lugar compartido para archivos de mods. Portal busca aquí cuando un mod [hay que descargarlo a mano](/help/download-by-hand). |
| **Carpeta de iconos** | Los iconos de instancia que añades tú. |
| **Carpeta de Java** | Las versiones de Java que descarga Portal. |
| **Carpeta de skins** | Las skins de tu armario. |

Una ruta que no empieza por una letra de unidad (o por `/` en un Mac o en Linux) está dentro de la carpeta de datos de Portal.

## Moverlo todo, o llevar Portal en una unidad

Portal decide dónde están sus datos cada vez que se inicia. Usa lo primero de esta lista que se cumpla:

1. Una carpeta indicada en la línea de comandos: `portallauncher.exe --dir D:\PortalData`
2. Una carpeta indicada en la variable de entorno `PORTALLAUNCHER_DATA_DIR`.
3. Una carpeta llamada `UserData` junto a `portallauncher.exe`.
4. La propia carpeta del launcher, si hay un archivo llamado `portable.txt` junto a `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` en un Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` en Linux{{/release.appimage}}.

{{#release.dmg}}En un Mac solo valen las dos primeras. {{/release.dmg}}{{#release.appimage}}En Linux, el AppImage acepta `--dir` y la variable de entorno de la misma forma: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Para llevar Portal contigo en una unidad, [descarga el zip](/download), descomprímelo en la unidad y crea un archivo vacío llamado `portable.txt` junto a `portallauncher.exe` antes de iniciarlo por primera vez. Así, todo lo que escribe Portal se queda en esa carpeta.

Para mover datos que ya tienes, cierra Portal, copia el contenido de `%APPDATA%\PortalLauncher` al lugar nuevo e inicia Portal de una de las formas de arriba. Conserva la carpeta antigua hasta que hayas visto tus instancias en la nueva.

## Antes de eliminar nada

Tus mundos están dentro de tus instancias. [Mundos y copias de seguridad](/help/worlds-and-backups) explica dónde, y [Actualizar o quitar Portal](/help/update-or-remove) explica qué deja atrás la desinstalación.
