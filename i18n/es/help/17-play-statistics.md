source: 2a2112f6
title: Estadísticas de juego
seo: Tus estadísticas de Minecraft en Portal Launcher
section: Tu juego
description: Qué guarda Portal sobre cómo juegas, en tus mundos y en servidores, y cómo desactivarlo o eliminarlo.
keywords: estadísticas, stats, tiempo jugado, horas jugadas, racha, bloques minados, servidores, seguimiento, desactivar estadísticas, eliminar estadísticas, borrar estadísticas
needs: accounts
---
Portal guarda un registro de cómo juegas con tu [cuenta de Portal](/help/portal-account). Las horas y los números de [tu perfil](/help/your-profile) salen de ahí. Una cuenta nueva empieza con esto activado. Puedes desactivarlo, o eliminar lo que se ha guardado, cuando quieras.

## Qué se registra

- Cuándo jugaste y durante cuánto tiempo, en qué pack, versión de Minecraft y loader de mods, y los mods del pack.
- Cuánto se diferencia el reloj de tu PC de UTC, para que una noche hasta tarde cuente como noche donde estás. No dónde estás.
{{^release.asksHelp}}- Cómo terminó una sesión, incluido un cierre inesperado.
{{/release.asksHelp}}- Los servidores públicos a los que te uniste y los amigos con los que jugaste.
- Los contadores que Minecraft lleva por ti, como bloques minados, distancia recorrida a pie y progresos conseguidos, en tus propios mundos y [en servidores](#on-servers).
{{^release.asksHelp}}- Qué funciones de Portal usas y en qué tipo de PC juegas.{{/release.asksHelp}}

Nunca nombres de mundos, semillas, coordenadas ni el chat.

**Download my data** (Descargar mis datos) en [la página de tu cuenta](/account) te lo da todo en un archivo. También puede verlo el administrador de Portal, para averiguar por qué algo falla: la [página de privacidad](/privacy) explica qué ve el administrador y cómo queda anotada cada consulta.

{{#release.asksHelp}}Qué funciones de Portal usas, qué tipo de PC tienes, cómo se inician los juegos y qué se cerró inesperadamente no forman parte de esto. Eso es [Ayudar a mejorar Portal](#help-make-portal-better), que se decide por separado.

{{/release.asksHelp}}Las sesiones jugadas sin conexión esperan en tu PC y se envían con la siguiente.

## En servidores

En un mundo en tu PC, Minecraft escribe sus contadores en un archivo, y Portal lee ese archivo cuando se cierra el juego. En un servidor, los contadores los guarda el servidor, así que Portal añade un pequeño ayudante propio al iniciar el juego. Solo se añade a las versiones de Minecraft y a los loaders con los que se ha probado. En los demás casos no se añade nada, y las estadísticas de la instancia dicen que ahí no se cuentan los servidores. No es un mod y nunca va en tu carpeta de mods.

El ayudante le pide al servidor tus estadísticas de la misma forma que lo hace la pantalla Estadísticas del juego: más o menos un minuto después de que te unas, luego cada 2 horas mientras sigas, y siempre que abras tú esa pantalla. No envía nada más, y no se comunica con nada salvo el servidor en el que estás. Lo que responde el servidor se guarda en la carpeta de la instancia y se envía con tus estadísticas cuando se cierra el juego.

Los Realms todavía no se cuentan.

Para dejar el ayudante fuera de una instancia, activa **Iniciar sin el agente de Portal** en los ajustes de esa instancia. Con las estadísticas desactivadas, se deja fuera de todas las instancias.

## Desactivarlo o activarlo

- **En el launcher:** **Ajustes**, luego {{^release.asksHelp}}**Cuenta de Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Cuenta**{{/release.asksHelp}}, luego **Guardar mis estadísticas de juego**.
- **En esta web:** **Play statistics** (Estadísticas de juego) en [la página de tu cuenta](/account), en **Privacy** (Privacidad).
{{#release.asksStatistics}}- **Al instalar:** desactiva **Estadísticas de juego** en las **Opciones** del instalador, o desmarca **Play statistics** en la página **Components** del instalador completo. Portal las desactiva entonces en tu cuenta la primera vez que inicia sesión, antes de enviar nada.{{/release.asksStatistics}}

Desactivarlo detiene el registro, y el servicio de cuentas rechaza cualquier dato sobre cómo juegas mientras esté desactivado. Lo que se ha recogido hasta entonces se guarda hasta que lo elimines.

Una cuenta creada antes de Portal 2.1.0 conserva la opción que tenía, así que sus estadísticas siguen desactivadas hasta que las actives.

{{#release.asksHelp}}## Ayudar a mejorar Portal

{{^release.helpsFromStart}}Portal lo pregunta una sola vez, durante la configuración inicial, sin nada elegido de antemano. Si configuraste Portal antes de que existiera la pregunta, un aviso te dice una sola vez dónde está el interruptor. Si dices que sí, envía{{/release.helpsFromStart}}{{#release.helpsFromStart}}Está activado hasta que lo desactives. La configuración inicial dice qué se envía, y ahí puedes quitar la marca. Si configuraste Portal antes de eso, un aviso te dice una sola vez que está activado y dónde desactivarlo. No se envía nada antes de que hayas visto una de las dos cosas. Envía{{/release.helpsFromStart}} con qué frecuencia usas las funciones de Portal, qué tipo de PC tienes (con los nombres de su procesador y sus tarjetas gráficas), hasta dónde llegaste en él, cómo fue cada inicio del juego y cuánto tardó, si el PC se apagó o Portal se cerró mientras jugabas, si se contaron los números de un servidor, cómo terminó cada sesión y, cuando un juego se cierra inesperadamente, en qué se ejecutaba y qué mod resultó ser la causa. Los datos de tu PC se envían cuando inicias sesión, antes de que hayas jugado a nada, y cuando cambian. {{^release.helpsFromStart}}Hasta que digas que sí, no se envía nada de esto. {{/release.helpsFromStart}}{{#release.helpsFromStart}}También envía los fotogramas por segundo, cuántos mods tenía el juego, qué tipo de cierre inesperado hubo, en qué parte de Descubrir instalaste algo, cuántas veces una búsqueda no encontró nada (nunca lo que buscaste) y qué instalaciones, actualizaciones, importaciones, inicios de sesión e intentos de unirte a un amigo fallaron, y por qué. Mientras guardes estadísticas de juego, también de qué pack fue cada inicio. {{/release.helpsFromStart}}Nunca archivos, registros ni el chat, y nunca un número de serie ni el nombre de tu PC.

{{#release.helpsFromStart}}A cambio, las estadísticas de una instancia muestran cuánto tardan en iniciarse los packs del mismo tamaño en PC con tanta memoria como el tuyo, en cuanto haya suficientes personas detrás de la cifra.

{{/release.helpsFromStart}}Los nombres de tu procesador y tus tarjetas gráficas se pueden desactivar por separado, con **Indicar mi procesador y mi tarjeta gráfica** (en esta web, **Name my processor and graphics card**), justo debajo. Si dijiste que sí antes de que Portal pidiera esos nombres, no se envían hasta que actives esa opción.

No tiene nada que ver con tus estadísticas de juego: puedes tener activada una cosa sin la otra. Vuelve a desactivarla cuando quieras: no se envía nada más, y lo que se envió antes se elimina de inmediato.

- **En el launcher:** **Ajustes**, luego **Cuenta**, luego **Ayudar a mejorar Portal**.
- **En esta web:** **Help make Portal better** (Ayudar a mejorar Portal) en [la página de tu cuenta](/account), en **Privacy** (Privacidad).

Una cuenta de antes de que Portal lo preguntara tenía un solo interruptor para las dos cosas, y sigue con lo que este decía. Si ese interruptor estaba activado, eso cuenta como tu sí, aunque nunca lo hayas tocado.

{{/release.asksHelp}}## Eliminar lo que se ha recogido

Pulsa **Delete my statistics** (Eliminar mis estadísticas) en **Your data** (Tus datos), en [la página de tu cuenta](/account), o **Quitar mis estadísticas** en los ajustes de {{^release.asksHelp}}**Cuenta de Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Cuenta**{{/release.asksHelp}} del launcher. Se borran todos los años recogidos hasta ahora, y no se puede deshacer.{{#release.asksHelp}} También se borra lo que se envió para ayudar a mejorar Portal. Mientras eso siga activado, tu launcher vuelve a enviar poco después qué tipo de PC tienes.{{/release.asksHelp}} El interruptor decide si se guardan estadísticas nuevas, así que desactívalo también para que pare.

Eliminar toda tu cuenta también elimina tus estadísticas. Consulta [Descarga o elimina los datos de tu cuenta](/help/account-data).
