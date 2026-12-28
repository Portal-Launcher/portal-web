source: 89aee778
title: Instalar Portal
seo: Cómo instalar Portal Launcher en Windows, Mac y Linux
section: Primeros pasos
description: Instala Portal Launcher en Windows, macOS o Linux: descárgalo, pasa el aviso de la primera vez, inicia sesión en Minecraft y abre tu primer pack.
keywords: descargar, instalar, instalador, smartscreen, windows protegió su pc, ejecutar de todas formas, administrador, permisos de administrador, zip, primer inicio, dónde están los archivos, appdata, estadísticas de juego, opciones, 2.0.1, mac, macos, dmg, abrir igualmente, gatekeeper, no se puede abrir, apple no pudo verificar, linux, appimage, chmod, steam deck, fuse
---
Portal funciona en Windows 10 y Windows 11{{#release.dmg}}, en macOS 13 o posterior{{/release.dmg}}{{#release.appimage}}, en Linux{{/release.appimage}}, y es gratis. En Windows, su instalador se ejecuta con tu usuario, sin permisos de administrador, e instala Portal en tu propia carpeta de usuario.{{#release.dmg}} En una Mac, consulta [En una Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} En Linux, consulta [En Linux](#on-linux).{{/release.appimage}}

## Descargar y ejecutar

1. [Descarga el instalador]({{release.web}}). Es pequeño y descarga la versión más reciente de Portal durante la instalación. Si prefieres tenerlo todo en un solo archivo, descarga el [instalador completo]({{release.setup.url}}) ({{release.setupSize}}).
2. Abre el archivo.{{^config.signed}} Puede que Windows muestre un recuadro azul que dice **Windows protegió su PC**. Presiona **Más información** y luego **Ejecutar de todas formas**.{{/config.signed}}
3. Presiona **Instalar Portal**, o antes **Opciones**. En Opciones puedes elegir otra carpeta u otra versión{{^release.asksStatistics}} y agregar un acceso directo en el escritorio{{/release.asksStatistics}}{{#release.asksStatistics}}, agregar un acceso directo en el escritorio y desactivar **Estadísticas de juego**, que una cuenta de Portal guarda para tu perfil{{/release.asksStatistics}}. En cualquier caso, el instalador hace que Portal sea la app que abre los enlaces `modrinth://` y `curseforge://`.
4. Cuando termine, tendrás Portal en el menú Inicio.

{{^config.signed}}> **¿Por qué el aviso?** El instalador de Portal todavía no tiene firma de código, y Windows avisa de todos los archivos sin firmar. Si prefieres comprobarlo en vez de confiar, consulta [Comprobar tu descarga](/help/check-your-download).{{#config.signPath}} Cómo funcionará la firma está en la [Política de firma de código](/code-signing).{{/config.signPath}}

{{/config.signed}}> **El instalador completo pregunta lo mismo, en su página Components.** **Visual Studio Runtime** y **Start Menu Shortcut** ya vienen seleccionados{{#release.asksStatistics}}, y también **Play statistics**{{/release.asksStatistics}}. **Shell Association**, que viene desactivado, agrega Portal a **Abrir con** para los archivos de pack. La parte **Visual Studio Runtime** descarga de Microsoft el runtime de Visual C++ y ejecuta el propio instalador de Microsoft, que puede pedir permiso de administrador. Ninguna otra parte del instalador completo lo hace.

{{#release.dmg}}## En una Mac

Portal funciona en macOS 13 Ventura o posterior, en las Mac con Apple silicon y en las Mac con Intel. Es una sola app para las dos.

1. [Descarga la imagen de disco]({{release.dmg.url}}) ({{release.dmgSize}}) y ábrela.
2. Arrastra **Portal Launcher** a **Aplicaciones**.
3. Abre Portal desde **Aplicaciones**. La primera vez, macOS dice que no puede comprobar que Portal no tenga malware, porque Apple todavía no notarizó Portal. Presiona **Listo**.
4. Abre **Configuración del Sistema** y luego **Privacidad y seguridad**. Cerca del final, junto a la línea sobre Portal Launcher, presiona **Abrir de todos modos** y confirma con tu contraseña o con Touch ID. A partir de ahí, Portal se abre como cualquier otra app.

En macOS 13 y 14 hay un camino más corto: haz Control-clic en Portal Launcher en **Aplicaciones**, elige **Abrir** y luego **Abrir** otra vez.

> **¿Por qué el aviso?** Para que una app se abra sin ese aviso, hay que firmarla con una cuenta de desarrollador de Apple, que es de pago, y enviársela a Apple para que la revise. Con la app de Portal para Mac eso todavía no se hizo. Si prefieres comprobarlo en vez de confiar, consulta [Comprobar tu descarga](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## En Linux

Portal para Linux es un solo AppImage para PC x86 de 64 bits, Steam Deck incluida. Trae todo lo que necesita, así que funciona en la mayoría de las distribuciones sin instalar nada.

1. [Descarga el AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Permite que se ejecute como programa: en tu administrador de archivos, abre las **Propiedades** del archivo y activa **Permitir ejecutar el archivo como un programa** (el texto cambia de un escritorio a otro), o ejecuta `chmod +x {{release.appimage.name}}` en una terminal.
3. Ábrelo. La primera vez, Portal se agrega a tu menú de aplicaciones, con su icono, y pasa a ser la app que abre los enlaces `modrinth://` y `curseforge://`, salvo que otra app ya lo haga. Guarda el archivo donde quieras: la entrada del menú lo sigue si lo mueves, y Portal actualiza este mismo archivo cuando sale una versión nueva.

Si usas AppImageLauncher o Gear Lever, son ellos los que crean la entrada del menú, y Portal no toca la suya. Para quitar Portal del menú, elimina `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`: no se vuelve a crear.

Si no arranca, inícialo desde una terminal para ver por qué. En algunas distribuciones antiguas, un AppImage necesita FUSE: instala el paquete que tu distribución llama `fuse` o `libfuse2`, o ejecútalo con `--appimage-extract-and-run`.

{{/release.appimage}}## El primer inicio

![La primera pantalla de la configuración, con un selector de idioma en una esquina, Omitir la configuración en la otra y un botón Cruza al otro lado en el centro.](setup)

Portal te pregunta algunas cosas la primera vez que se abre:

- **Tu cuenta de Minecraft.** Inicias sesión en la propia página de Microsoft en tu navegador, con un código corto que te muestra Portal. Portal nunca ve tu contraseña. Puedes dejarlo para más tarde, pero el juego no se inicia hasta que inicies sesión con una cuenta que tenga Minecraft: Java Edition. Consulta [Cuentas de Minecraft](/help/minecraft-accounts).
- **Las instancias que ya tienes.** Si hay otro launcher instalado, Portal te ofrece copiar sus instancias. Consulta [Traer tus instancias de otro launcher](/help/move-in).
- **Cómo quieres que se vea.** Oscuro, claro o lo que use Windows, y un color de énfasis. Puedes cambiar las dos cosas más tarde en Ajustes.
- **Rendimiento.** Portal ajusta la memoria y Java según lo que tenga tu PC. Cambia lo que no te parezca bien.
- **Tu primera instancia.** Elige Minecraft sin mods o un modpack popular, o sáltatelo.

## Dónde va cada cosa

| Qué | Dónde |
|---|---|
| El launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Tus instancias, mundos, ajustes y cuentas | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| En una Mac: tus instancias, mundos, ajustes y cuentas | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| En Linux: tus instancias, mundos, ajustes y cuentas | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
En Windows, pega cualquiera de las dos en la barra de direcciones del Explorador de archivos para abrirla. Para guardar las instancias en otra unidad, consulta [Mover tus instancias y tus datos](/help/folders).

## Sin el instalador

[Descarga el zip]({{release.zip.url}}) en su lugar, descomprímelo donde quieras y ejecuta `portallauncher.exe`. No se agrega nada al menú Inicio. Tus instancias y ajustes siguen yendo a `%APPDATA%\PortalLauncher`, igual que con el instalador.

## Si vienes de la 2.0.1 o anterior

El actualizador de esas versiones no puede instalar la 2.0.2 ni posteriores, porque los archivos del launcher cambiaron de nombre. Descarga el instalador de arriba y ejecútalo una vez. Reemplaza la instalación antigua, y en el primer inicio te ofrece traer tus instancias y cuentas desde la carpeta antigua. La carpeta antigua se queda como estaba.
