source: df35a9cf
title: Portal no se instala o no se abre
seo: Portal Launcher no se instala o no se abre: soluciones
section: Ayuda y seguridad
description: Qué hacer cuando Windows o tu antivirus bloquea el instalador, cuando no pasa nada al iniciar Portal o cuando su ventana no se ve bien.
keywords: virus, antivirus, defender, malware, troyano, falso positivo, smartscreen, bloqueado, editor desconocido, no se abre, no arranca, no inicia, no pasa nada, ventana en blanco, pantalla negra, vcruntime140.dll, msvcp140.dll, falta dll, ventana clásica, registro del launcher, pantalla blanca, no abre, se cierra al abrir, se cierra solo, won't open
---
Esta página trata del launcher en sí. Si Portal se abre pero el juego no, consulta [Solucionar un cierre inesperado](/help/fix-a-crash).

## Windows bloquea el instalador

Aparece un recuadro azul que dice **Windows protegió su PC**. Presiona **Más información** y luego **Ejecutar de todas formas**.

Windows muestra esto con todos los archivos que no tienen firma de código, y el instalador de Portal todavía no está firmado. El aviso es por el certificado que falta, no por lo que hay en el archivo.

## Tu antivirus muestra una advertencia

Por el mismo motivo, un antivirus puede advertirte sobre el instalador o sobre los archivos de Portal. No te quedes solo con nuestra palabra de que es un error. Comprueba el archivo:

1. Asegúrate de que lo descargaste de este sitio o de las [versiones de Portal en GitHub](https://github.com/{{config.repo}}/releases).
2. Sigue [Comprobar tu descarga](/help/check-your-download). Demuestra que el archivo es el que se compiló en público a partir del código fuente de Portal, y que nadie lo cambió después.

Si la comprobación sale bien, el archivo es el que publicó el proyecto, y puedes permitirlo en tu antivirus. Si sale mal, elimina el archivo y vuelve a descargarlo desde aquí.

## El instalador pide permisos de administrador

El propio instalador de Portal no los pide. Una de sus partes, **Visual Studio Runtime**, descarga de Microsoft el runtime de Visual C++ y ejecuta el instalador de Microsoft, y ese sí puede pedirlos. Si la descarga falla, el instalador de Portal sigue sin él.

## Windows dice que falta un archivo

Si al iniciar Portal aparece un mensaje sobre `VCRUNTIME140.dll` o `MSVCP140.dll`, el runtime de Visual C++ no está en la PC. Puedes:

- volver a ejecutar el instalador de Portal y dejar seleccionado **Visual Studio Runtime**, o
- instalarlo por tu cuenta desde Microsoft, con el [instalador de Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). Es el mismo archivo que descarga el instalador de Portal.

{{#release.dmg}}## En una Mac: dice que no se puede abrir

La primera vez, macOS dice que no puede comprobar que Portal Launcher no tenga malware, porque Apple todavía no notarizó Portal. Presiona **Listo**, abre **Configuración del Sistema** y luego **Privacidad y seguridad**, y presiona **Abrir de todos modos** junto a Portal Launcher. En macOS 13 y 14, haz Control-clic en la app en **Aplicaciones** y elige **Abrir**. Solo tienes que hacerlo una vez. Consulta [Instalar Portal](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## En Linux: el AppImage no hace nada

Asegúrate de que pueda ejecutarse como programa (`chmod +x`) y luego inícialo desde una terminal para ver qué dice. En algunas distribuciones antiguas, un AppImage necesita FUSE: instala el paquete llamado `fuse` o `libfuse2`, o inícialo con `--appimage-extract-and-run`. Consulta [Instalar Portal](/help/install#on-linux).

{{/release.appimage}}## La ventana está en blanco o se ve mal

Portal tiene dos ventanas: la que tiene desde la 2.0 y la clásica de antes. Si la ventana nueva no se puede mostrar en tu PC, Portal abre la clásica automáticamente.

Para abrir tú la ventana clásica, presiona **Windows R**, pega esto y presiona Enter:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}En una Mac, en Terminal: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}En Linux: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Si la ventana clásica funciona y la nueva no, [avísanos](/help/get-help). Es un error que nos interesa conocer.

## Dice que no se pudo crear la carpeta de datos

Portal guarda tus instancias y ajustes en `%APPDATA%\PortalLauncher`, y no puede seguir si no logra crear esa carpeta. El mensaje indica la carpeta que intentó crear. Asegúrate de que tu cuenta de usuario tenga permiso para escribir ahí.{{#release.dmg}} En una Mac, esa carpeta es `~/Library/Application Support/PortalLauncher`.{{/release.dmg}}{{#release.appimage}} En Linux es `~/.local/share/PortalLauncher`.{{/release.appimage}}

## Tienes la 2.0.1 o anterior y la actualización falla

El actualizador de esas versiones no puede instalar la 2.0.2 ni posteriores. Descarga el instalador y ejecútalo una vez. Consulta [Instalar Portal](/help/install).

## Encontrar el registro del propio launcher

Portal escribe su propio registro cada vez que se inicia. Es distinto del registro del juego.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}En una Mac está en `~/Library/Application Support/PortalLauncher/logs`. {{/release.dmg}}{{#release.appimage}}En Linux está en `~/.local/share/PortalLauncher/logs`. {{/release.appimage}}El archivo que termina en `-0` es la ejecución más reciente, y de `-1` a `-4` son las anteriores. Léelo antes de enviárselo a alguien, porque puede contener tu nombre de usuario en las rutas de archivo. Luego [pide ayuda](/help/get-help) y adjúntalo.

## Volver a instalarlo

Ejecutar el [instalador]({{release.setup.url}}) otra vez reemplaza los archivos del launcher. Tus instancias y ajustes están en otra carpeta y no se tocan.
