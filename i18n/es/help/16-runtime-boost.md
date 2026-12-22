source: af6e48be
title: Mejora de rendimiento
seo: Mejora de rendimiento: inicios más rápidos en Portal
section: Tu juego
description: Un interruptor en cada instancia ajusta Java, la elección de tarjeta gráfica y el proceso del juego, y mide cuánto tarda Minecraft en iniciarse.
keywords: fps, lag, va lento, tirones, rendimiento, optimizar, más rápido, minecraft va lento, sodium, lithium, mods de rendimiento, mods de optimización, tarjeta gráfica, gpu, portátil, laptop, tiempo de inicio, recolector de basura, garbage collector, fotogramas más estables, portal runtime, pocos fps, más fps
---
**Mejora de rendimiento** es un interruptor, desactivado hasta que lo actives. Cuando está activado, Portal prepara algunas cosas cada vez que se inicia el juego, y mide cuánto tarda el inicio. En el registro se llama Portal Runtime.

Portal no promete ninguna cifra. Cuánto ayuda depende de tu PC y del pack, así que pruébalo en una instancia y juzga por ti mismo.

## Actívalo

Abre la instancia. **Mejora de rendimiento** está en el panel de la derecha del **Resumen**, con un interruptor.

![El Resumen de una instancia. El panel de la derecha muestra Contenido, Uso compartido, Memoria y Mejora de rendimiento, que está desactivada.](crash)

Los **Ajustes** del propio Portal, en **Rendimiento**, tienen el interruptor para todas las instancias a la vez. Una instancia puede tener su propio ajuste en su pestaña **Ajustes**, en **Rendimiento**.

## Qué hace

Con el interruptor activado, cada inicio de esa instancia recibe lo siguiente.

| Qué | En detalle |
|---|---|
| Ajustes de Java | Portal elige la memoria y el recolector de basura según cuántos mods tiene la instancia y cuánta memoria tiene el PC. Deja una buena parte de la memoria para Windows. Lo que hayas configurado tú para la instancia, como su memoria o tus propios argumentos de Java para el recolector, no se toca. |
| La mejor tarjeta gráfica | En un PC con dos tarjetas gráficas, como muchos portátiles, Portal configura la preferencia de Windows que envía Java a la de alto rendimiento. Es el mismo ajuste por aplicación que tiene Windows en Gráficos, escrito solo para tu usuario. |
| El proceso del juego | Minecraft se ejecuta con una prioridad un poco más alta, queda fuera del ahorro de energía de Windows para aplicaciones en segundo plano y prefiere los núcleos más rápidos en los procesadores que tienen dos tipos. |
| Mods de rendimiento | Portal le pregunta a Modrinth qué mods de una lista corta encajan con la versión de Minecraft y el loader de la instancia, y los descarga. La lista tiene mods conocidos como Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast y ModernFix, y sus equivalentes para Forge y NeoForge. |
| Tiempo de inicio | Portal mide el inicio. Después de un inicio medido, el Resumen muestra una fila **Arranque**, como "12 s hasta la pantalla de título", y cómo se compara con lo habitual. |

## Sobre los mods que añade

- Se guardan en la carpeta propia de Portal, no en la carpeta `mods` de la instancia, así que los archivos de la instancia no cambian.
- Un mod que la instancia ya tiene no se añade dos veces, y un mod que choca con uno que tienes se omite.
- Una instancia simple sin loader de mods no recibe ninguno.
- Con un loader o una versión para los que Portal no tiene una forma comprobada de pasar mods desde fuera de la carpeta `mods`, no se añade ninguno, y el registro lo dice.

La pestaña **Registros** muestra todo lo que hizo la mejora en un inicio, en líneas que empiezan por "Portal Runtime": los argumentos de Java que eligió, el ajuste de la tarjeta gráfica y cada mod que pasó al juego.

## Nada de esto puede impedir que el juego se inicie

Si un paso falla, por ejemplo porque Modrinth no responde, Portal se salta ese paso e inicia el juego igualmente.

## Cuando algo se comporta mal

Desactiva el interruptor e inicia el juego otra vez. Si el problema ha desaparecido, la mejora tenía que ver, y el registro del inicio con ella activada dice qué añadió. Esto también es lo primero que hay que probar cuando un mod da problemas en una instancia que tiene la mejora activada.

## Fotogramas más estables

Bajo el mismo encabezado **Rendimiento**, **Fotogramas más estables** configura el recolector de basura de Java para pausas cortas, así el juego da menos tirones mientras ordena la memoria. **Recolector de basura** elige entonces entre dos:

- **G1**, con ajustes pensados para Minecraft. Funciona con todas las versiones de Java.
- **Shenandoah**, que hace las pausas más cortas. Necesita Java 11 o más reciente.

Mientras la mejora de rendimiento está activada, elige ella misma el recolector, y estas dos filas quedan en espera. También se pueden configurar para todas las instancias a la vez, en **Ajustes**, en **Minecraft**.

## Más memoria

La memoria es un ajuste aparte, y a menudo el que más importa en un pack grande. Consulta [Memoria y Java](/help/memory-and-java).
