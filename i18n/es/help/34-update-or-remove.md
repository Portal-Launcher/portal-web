source: ed330f43
title: Actualizar o quitar Portal
seo: Actualizar o desinstalar Portal Launcher
section: Ayuda y seguridad
description: Actualiza Portal Launcher con un clic, elige cuándo, y desinstálalo en Windows, Mac o Linux sin perder tus mundos de Minecraft.
keywords: actualizar, actualización, nueva versión, buscar actualizaciones, actualización automática, desinstalar, quitar, eliminar portal, borrar portal, reinstalar, conservar mundos, no perder mundos, archivos sobrantes, mac, appimage, linux, papelera
---
## Actualizar

Portal busca una versión nueva una vez al día, y te avisa cuando hay una. No se instala nada sin preguntarte. Actualizar reemplaza el launcher y deja tranquilas tus instancias, tus ajustes y tus cuentas.

Para comprobarlo a mano, presiona **Ctrl K**, escribe **versión más nueva** y elige **Buscar una versión más nueva de Portal**. Se abren los Ajustes, donde presionas **Comprobar ahora**.

Cada cuánto busca Portal, y si recibe versiones terminadas o anticipadas, está en **Ajustes**, en **General**. Consulta [Recibir las versiones nuevas antes](/help/beta-channel).

{{#release.dmg}}**En un Mac,** Portal te avisa cuando sale una versión nueva, y **Buscar actualizaciones**, en **Ajustes**, en **General**, descarga su imagen de disco. Ábrela, arrastra de nuevo Portal Launcher a **Aplicaciones** y elige **Reemplazar**. Tus instancias se quedan donde están.

{{/release.dmg}}{{#release.appimage}}**En Linux,** el AppImage se actualiza solo: Portal descarga, en el mismo archivo, solo las partes de la versión nueva que cambiaron.

{{/release.appimage}}> **Desde la 2.0.1 o anterior,** el actualizador integrado no puede instalar la 2.0.2 o posterior. [Descarga el instalador]({{release.setup.url}}) y ejecútalo una vez. Consulta [Instala Portal](/help/install).

## Quitar Portal

Abre la **Configuración** de Windows, luego **Aplicaciones** y luego **Aplicaciones instaladas**. Busca Portal Launcher y elige **Desinstalar**. Eso quita el programa, sus accesos directos y su entrada en la lista de aplicaciones instaladas.

Desinstalar deja tus datos donde están. Tus instancias, mundos, ajustes y cuentas se quedan en `%APPDATA%\PortalLauncher` hasta que elimines tú esa carpeta.
{{#release.dmg}}
**En un Mac,** arrastra Portal Launcher desde **Aplicaciones** a la Papelera. Tus datos se quedan en `~/Library/Application Support/PortalLauncher` hasta que elimines esa carpeta.
{{/release.dmg}}{{#release.appimage}}
**En Linux,** elimina el AppImage y su entrada del menú, `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Tus datos se quedan en `~/.local/share/PortalLauncher` hasta que elimines esa carpeta.
{{/release.appimage}}
## Conservar tus mundos

Tus instancias, con sus mundos, están en `%APPDATA%\PortalLauncher`. Antes de eliminar esa carpeta, copia lo que quieras conservar. Los mundos de una instancia están en su carpeta `saves`. Si también tienes instancias en otras carpetas, **Ajustes**, en **Carpetas**, las enumera: consulta [Mover tus instancias y tus datos](/help/folders).

Si usaste el zip en lugar del instalador, no hay nada que desinstalar: elimina la carpeta que descomprimiste. En ese caso, tus datos también están en `%APPDATA%\PortalLauncher`.
