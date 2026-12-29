source: 32f98984
title: Qué envía Portal, y a quién
seo: Qué envía Portal Launcher, y a quién
section: Ayuda y seguridad
description: A qué servidores se conecta el launcher, qué recibe cada uno, qué pueden ver tus amigos y cómo desactivar las partes opcionales.
keywords: privacidad, telemetría, rastreo, analíticas, recopilación de datos, red, hosts, firewall, cortafuegos, servidores a los que se conecta, spyware, presencia, qué ven mis amigos, token, contraseña, cloudflare, código abierto
---
Portal no tiene anuncios ni analíticas de terceros.{{^accounts}} Nada registra en qué haces clic ni se lo informa a quienes hacen Portal.{{/accounts}}{{#accounts}} Sin una [cuenta de Portal](/help/portal-account), nada registra lo que haces ni se lo informa a quienes hacen Portal. Con una, tus estadísticas de juego se guardan en ella hasta que las desactives: [El servicio de cuentas de Portal](#the-portal-account-service) explica qué significa eso.{{/accounts}}

Portal sí se conecta con otros servidores para funcionar, y hay una cosa que se comparte con otras personas sin preguntarte aparte: cuando inicias sesión en Modrinth, tus amigos de Modrinth pueden ver que Portal está abierto y el nombre de la instancia a la que juegas. [Qué pueden ver tus amigos](#what-your-friends-can-see) explica cómo desactivarlo.

En las tablas de abajo está todo a lo que se conecta el launcher.

## Siempre que Portal está abierto

| Quién | Dirección | Para qué |
|---|---|---|
| Los servidores de Prism Launcher | `meta.prismlauncher.org` | Las listas de versiones de Minecraft, de loaders de mods y de Java. |
| GitHub | `api.github.com`, `github.com` | Comprobar si hay una versión nueva de Portal, y descargarla. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Buscar y descargar mods y packs, y preguntar cuáles de tus mods tienen actualizaciones. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | Lo mismo, para CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | La portada de Descubrir del día, cuando abres Descubrir. Es una sola lista, igual para todos. El launcher no dice quién pregunta. |
{{/accounts}}| Quien aloje las imágenes de un proyecto | Cualquier dirección | La página de un proyecto en Descubrir muestra la descripción que escribió su autor. Las imágenes que contiene se cargan desde donde las haya puesto el autor, y los videos desde YouTube o Vimeo. |

Para buscar actualizaciones hay que decirles a Modrinth y CurseForge qué archivos de mods tienes. Puedes desactivar la comprobación al iniciar en **Ajustes**, en **Mods y packs**, y la comprobación de actualizaciones del propio Portal en **General**.

## Cuando inicias sesión y juegas

| Quién | Dirección | Para qué |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Iniciar tu sesión. El código lo escribes en `microsoft.com/link`, en tu navegador. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Comprobar que la cuenta tiene el juego, tu nombre de jugador, tus skins y capas, y el día en que se creó tu perfil de Minecraft. Cuando buscas a un jugador por su nombre o abres su perfil: su ID de Minecraft, su nombre, su skin y su capa. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Descargar el juego y el Java que necesita. La última dirección tiene los archivos de sonido y de idioma de versiones muy antiguas. |
| Servidores de descarga que nombran las listas de versiones | Varias | Los loaders de mods se descargan de los servidores de quienes los hacen. También un Java que elijas tú de Eclipse Temurin o Azul Zulu. |
| Los servidores de Prism Launcher | `files.prismlauncher.org` | Bibliotecas antiguas de Forge, solo para Minecraft 1.5.2 y anteriores. |
| Los servidores de tu lista de servidores | Sus propias direcciones | Para mostrar si están en línea, como hace el propio juego. |

Una vez que Minecraft se abre, el juego y sus mods hacen sus propias conexiones, por ejemplo al servidor al que te unes. Esas no son de Portal.

## Solo cuando usas la función

| Quién | Dirección | Cuándo |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Si inicias sesión en Modrinth: tu lista de amigos, una conexión en vivo que indica quién está en línea, y los packs compartidos. |
| Las direcciones que lista un archivo de pack | Normalmente `cdn.modrinth.com` | Un archivo `.mrpack` indica desde dónde se descarga cada uno de sus archivos. Un archivo de pack que no vino de Modrinth puede indicar otras direcciones. |
| Un sitio para compartir registros | `api.mclo.gs`, salvo que elijas otro | Solo cuando presionas **Subir** en un registro, y después de que Portal te pregunte. **Ajustes**, en **Red**, puede cambiarlo a 0x0.st, hst.sh o paste.gg. |
| Una dirección que das tú | Esa dirección | Cuando agregas una skin desde un enlace, o creas una instancia desde un enlace. |
| Modrinth | `api.modrinth.com` | Si la [Mejora de rendimiento](/help/runtime-boost) está activada en una instancia: preguntar qué mods de rendimiento son compatibles, y descargarlos. |
| Discord, en tu propia PC | Ninguna dirección | Solo si activas **Mostrar en Discord que estoy jugando**. Portal se comunica con la app de Discord de tu PC, no con los servidores de Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Si conectas Google Drive: iniciar sesión, y guardar ahí los mundos que compartes. También cuando descargas un mundo compartido del Drive de un amigo. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Durante la configuración inicial: la imagen de la versión más reciente de Minecraft, de las notas de versión de Mojang. |
| Microsoft | `aka.ms` | Durante la instalación, si **Visual Studio Runtime** está seleccionado: el instalador descarga el runtime de Visual C++ de Microsoft. |

La [ventana clásica](/help/find-your-way#the-classic-window) tiene algunas funciones que la ventana principal no tiene. Si las usas allí, Portal también se conecta a Imgur (`api.imgur.com`) para subir una captura de pantalla, y a Feed The Beast, ATLauncher y Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) para explorar e instalar sus packs.

## Qué pueden ver tus amigos

Esto se aplica solo si iniciaste sesión en Modrinth. Sin una sesión de Modrinth, nadie ve nada.

- **Que Portal está abierto.** Siempre, mientras tengas la sesión iniciada.
- **El nombre de la instancia a la que juegas.** Viene activado. Desactiva **A qué estoy jugando** en **Ajustes**, en **Compartir y privacidad**. Así tus amigos solo ven que estás en línea.

Para que no te vean en absoluto, cierra sesión en Modrinth, en la página Amigos o en **Ajustes**, en **Cuenta**.

## Qué agrega Portal al juego

Cuando juegas, Portal le agrega a Minecraft un pequeño ayudante propio. Lee la lista de jugadores de una partida multijugador, para que la página Amigos pueda mostrarte a la gente que te cruzaste. La lee solo en tu PC y no abre ninguna conexión propia.{{#accounts}}

Mientras tus estadísticas de juego están activadas, un segundo ayudante le pide tus estadísticas al servidor en el que juegas, igual que hace la pantalla Estadísticas del juego, más o menos un minuto después de que te unas y luego cada 2 horas. Solo se comunica con ese servidor. Consulta [Estadísticas de juego](/help/play-statistics#on-servers).{{/accounts}}

## Tu cuenta de Microsoft

Portal nunca ve tu contraseña. Inicias sesión en la propia página de Microsoft, en tu navegador, y Microsoft le entrega a Portal un token. El token se guarda en tu PC, en la carpeta de datos del launcher.

## Tu cuenta de Modrinth

Esta sesión también se inicia en tu navegador. El token se guarda en `portallauncher.cfg`, en la carpeta de datos, y solo se envía a los servidores de Modrinth.

## Cambiar adónde se conecta Portal

**Ajustes**, en **Red**, tiene un ajuste de proxy y te deja cambiar el servidor de la lista de versiones, el servidor de recursos del juego y adónde se suben los registros. No toques las direcciones de los servidores si no sabes para qué las cambias.
{{#accounts}}

## El servicio de cuentas de Portal

Tu [cuenta de Portal](/help/portal-account) está en un servicio propio de Portal, en `api.portallauncher.com`. Funciona sobre Cloudflare. Esto es lo que recibe y lo que guarda.

| Qué | En detalle |
|---|---|
| Quién eres | Tu ID y tu nombre de Minecraft. Ni contraseña ni dirección de correo. Desde el launcher, tu sesión de Microsoft y de Minecraft nunca llega a Portal. Si inicias sesión en el sitio web con Microsoft, Microsoft le da a Portal una sesión que solo funciona con Xbox Live. Portal la usa una vez, para conocer tu ID de Minecraft, y no la guarda. |
| Un aviso diario | Una vez al día, el launcher dice qué sistema operativo y qué versión de Portal tiene. Con esto, Portal guarda totales diarios sin nombres: cuentas activas y nuevas, sistemas operativos y versiones del launcher. Si {{^release.asksHelp}}guardas estadísticas de juego{{/release.asksHelp}}{{#release.asksHelp}}ayudas a mejorar Portal{{/release.asksHelp}}, tu versión de Portal y el país desde el que te conectas también se guardan junto con eso. |
| Dispositivos con sesión iniciada | El nombre que le dio el launcher a cada uno y cuándo se usó por última vez. Los tokens de sesión solo se guardan como hash. No se guardan direcciones IP. |
| Amigos | Tus amigos, solicitudes y bloqueos. Las invitaciones se guardan 30 minutos, y las invitaciones a un pack, 7 días. |
| Qué ven tus amigos | Si estás en línea y a qué juegas, salvo que desactives **Mostrar a mis amigos lo que hago**. |
| Un mundo abierto | Que hay un mundo abierto y quién se une a él, solo mientras está abierto. Portal no guarda su dirección, y el juego en sí no pasa por Portal. |
{{#config.sharedWorlds}}| Mundos compartidos | Su nombre y su versión de Minecraft, quién puede unirse o ser anfitrión, quién lo tiene abierto, y quién hizo los últimos 200 guardados y cuándo. Qué PC tienen una copia, identificadas con palabras aleatorias. Nunca el mundo. Consulta [Compartir un mundo](/help/shared-worlds). |
{{/config.sharedWorlds}}| Lo que sincronizas | Los ajustes y las listas que eliges mantener iguales entre tus PC. |
| Modrinth | Si la conectas: tu ID y tu nombre de Modrinth. La sesión se usa una vez para preguntarle a Modrinth de quién es, y no se guarda. Si pides la insignia Creación, Portal mira lo que publicaste ahí y todo el mundo puede ver, y cuántas veces se descargó. |
| Reseñas | Qué respondiste, tu texto, quién puede leerlo, cuánto habías jugado y en qué versión. Una respuesta que nadie puede leer también se guarda, porque cuenta en la calificación. También se guarda qué reseñas marcaste como útiles y cuáles denunciaste, y no se muestra a otros. |
| Creadores que sigues | La lista, para que sea la misma en todas tus PC. |
| Tu perfil | Lo que escribiste (una descripción, tu apodo, tus pronombres, un lugar), quién puede ver cada parte, tus [insignias](/help/badges) y cuáles de ellas muestras, los nombres, las capas y las skins que Portal vio, el día en que se creó tu perfil de Minecraft, que el launcher le pregunta a Minecraft, y un resumen para tus amigos: las horas totales de cada año, lo que más haces y los packs a los que más juegas. El día en que hiciste algo por primera vez, como encontrar diamantes, se guarda junto con el resumen, pero no se muestra en tu perfil. El resumen se envía como máximo cada tres días, solo mientras alguien más que tú pueda ver tu página, y nunca dice cuánto tiempo estuviste ausente. Consulta [Tu perfil](/help/your-profile). |
| Cuentas que conectaste | Para tu perfil, solo si las conectas: el sitio, tu nombre allí y el número con el que el sitio te identifica. Si conectas Discord, también las cuentas comprobadas que vinculaste allí. El inicio de sesión se usa una vez, para preguntar de quién es la cuenta, y no se guarda. En Twitch y Bluesky, Portal también pregunta al sitio si la cuenta está verificada: cuando la conectas y, después, más o menos una vez por semana. |
| Tu registro acumulado | Mientras las estadísticas de juego están activadas, también si no sincronizas nada: tus horas de cada mes y de cada instancia, las horas y los contadores de cada mundo, tus primeras veces y dos totales por cada PC: cuánto tiempo estuviste frente al teclado y cuánto ausente. Sirve para que tus horas totales sean correctas en todas tus PC. Ningún otro jugador lo ve, y desaparece cuando eliminas tus estadísticas. |
| Skins de tu perfil | Qué skin usaste y desde qué día, y las más antiguas que agregaste. Todo el mundo puede verlas, excepto las que ocultes. Portal guarda el nombre que Mojang le dio a la imagen, nunca la imagen en sí. |
| Comentarios | Los comentarios que escribiste y los que hay en tu perfil, con el día y quién los escribió. |
{{#config.messages}}| Mensajes a tus amigos | Solo mientras uno espera a un amigo que no está, 30 días como máximo, o a tu propia PC si lo escribiste en el sitio web. La conversación está en tu PC y en la de tu amigo. Si denuncias mensajes: los que elegiste. |
{{/config.messages}}| Personas | A quién sigues y quién te sigue. |
| Jugadores que buscas | Cuando abres el perfil de cualquier jugador de Minecraft con la sesión iniciada, Portal obtiene el nombre, la skin y la capa de ese jugador tal como los firmó Mojang, para llevar un historial de lo que cambió. No se guarda quién lo buscó. Tu propio historial forma parte de tu perfil. Todo el mundo puede verlo, excepto los nombres y las skins que ocultes. |
| Denuncias | Si denuncias lo que alguien escribió o una skin: qué era, por qué, y que fuiste tú. A esa persona no se le dice. |
{{^release.asksHelp}}| Estadísticas de juego | Activadas en una cuenta nueva hasta que las desactives: cada sesión, cuándo y cuánto duró, el pack y sus mods, cómo terminó, los servidores públicos a los que te uniste y los amigos con los que jugaste, los contadores propios de Minecraft de tus mundos y servidores, qué funciones de Portal usas y qué tipo de PC tienes. También cuánto tardó el juego en iniciarse, cuánta memoria y qué Java se le dio, cuántas capturas de pantalla tomaste y cuántas personas más había en una sesión. De cada instancia: su versión de Minecraft, su loader, sus mods, cuántos paquetes de recursos y de shaders tiene, y el shader que está activado. De un cierre inesperado: su código de salida, el mod que señaló el informe de error y si el arreglo de Portal funcionó. Nunca nombres de mundos, semillas, coordenadas ni el chat. Consulta [Estadísticas de juego](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Estadísticas de juego | Activadas en una cuenta nueva hasta que las desactives: cada sesión, cuándo y cuánto duró, el pack y sus mods, los servidores públicos a los que te uniste y los amigos con los que jugaste, y los contadores propios de Minecraft de tus mundos y servidores. También cuánto tardó el juego en iniciarse y cuántas capturas de pantalla tomaste. De cada instancia: su versión de Minecraft, su loader, sus mods, cuántos paquetes de recursos y de shaders tiene, y el shader que está activado. Nunca nombres de mundos, semillas, coordenadas ni el chat. Consulta [Estadísticas de juego](/help/play-statistics). |
| Lo que ayuda a mejorar Portal | {{^release.helpsFromStart}}Solo después de que aceptes, durante la configuración inicial o en Ajustes: {{/release.helpsFromStart}}{{#release.helpsFromStart}}Activado hasta que lo desactives, durante la configuración inicial o en Ajustes: {{/release.helpsFromStart}}cuántas veces al día usas las funciones de Portal, qué tipo de PC tienes (los nombres de su procesador y sus tarjetas gráficas y en cuál de ellas se ejecutó el juego, sistema, memoria, núcleos del procesador, pantallas, y la memoria y el Java que se le dieron al juego), cuándo tuviste una instancia, presionaste Jugar y viste aparecer el juego por primera vez, o qué lo impidió, cómo fue cada inicio del juego y cuánto tardó, si la PC se apagó o Portal se cerró mientras jugabas, si se contaron los números de un servidor, cómo terminó cada sesión y, de un cierre inesperado, cuándo fue, la versión de Minecraft, el loader, su código de salida, el mod que señaló el informe de error y si el arreglo de Portal funcionó. {{#release.helpsFromStart}}También envía los FPS, cuántos mods tenía el juego, qué tipo de cierre inesperado hubo, en qué parte de Descubrir instalaste algo, cuántas veces una búsqueda no encontró nada (nunca lo que buscaste) y qué instalaciones, actualizaciones, importaciones, inicios de sesión e intentos de unirte a un amigo fallaron, y por qué. Mientras guardes estadísticas de juego, también dice de qué pack fue cada inicio. Además, el launcher descarga una lista de cuánto tardan los packs en iniciarse, igual para todo el mundo, para mostrarla junto a tus tiempos. {{/release.helpsFromStart}}Los datos de tu PC se envían cuando inicias sesión y cuando cambian. Los nombres se pueden desactivar por separado. Una cuenta de antes de que Portal lo preguntara tenía un solo interruptor para esto y para las estadísticas: si estaba activado, eso cuenta como que aceptaste. Nunca archivos, registros ni el chat, y nunca un número de serie ni el nombre de tu PC. |
{{/release.asksHelp}}

Cuando un amigo se une al mundo de otro, los dos se conectan directamente, así que cada uno puede ver la dirección IP del otro. Si no es posible una conexión directa, el launcher puede usar un servidor intermedio de Cloudflare.

Portal tiene un administrador: la persona que lo hace. El administrador puede ver los nombres, quién está en línea, a qué se está jugando, qué mundos están abiertos, las estadísticas de cada jugador y lo que envía para ayudar a mejorar Portal. Buscar a una persona, abrir su cuenta y mirar sus estadísticas queda anotado cada vez en un registro.

Puedes verlo todo, descargarlo y eliminarlo. Consulta [Descargar o eliminar los datos de tu cuenta](/help/account-data).
{{/accounts}}

## Este sitio web

El sitio web cuenta las visitas sin cookies, a través de Vercel, el servicio donde está alojado. Sus fuentes, imágenes y sonidos vienen del propio sitio. El color y el tema que eliges se recuerdan en tu propio navegador, y en ningún otro lugar.{{#accounts}} Si inicias sesión en el sitio web, guarda una cookie para esa sesión, que los scripts de la propia página no pueden leer, y otra más para el idioma que elijas, si eliges uno.{{/accounts}}{{^accounts}} Su única cookie guarda el idioma que elijas, y solo si eliges uno.{{/accounts}} Más información en la [página de privacidad](/privacy).

## Leer el código

Portal es de código abierto, con licencia GPL-3.0. Todo lo anterior se puede comprobar en el [código fuente](https://github.com/{{config.repo}}).
