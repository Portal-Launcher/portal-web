source: c53a2217
title: Runtime boost
seo: Runtime boost: mas mabilis na simula sa Portal Launcher
section: Ang laro mo
description: Inaayos ng isang switch sa bawat instance ang Java, ang graphics card at ang process ng laro, at inoorasan nito kung gaano katagal magsimula ang Minecraft.
keywords: fps, lag, malag ang minecraft, bawasan ang lag, mabagal, slow, stutter, performance, optimize, pabilisin ang minecraft, faster, sodium, lithium, performance mods, graphics card, gpu, laptop, startup time, garbage collector, steadier frames, portal runtime, mababang fps, low fps, pataasin ang fps, more fps
---
Isang switch ang **Runtime boost**, at naka-off ito hanggang i-on mo. Kapag naka-on, may ilang bagay na inihahanda ang Portal tuwing magsisimula ang laro, at sinusukat nito kung gaano katagal ang pagsisimula. Portal Runtime ang tawag dito ng log.

Walang ipinapangakong numero ang Portal. Nakadepende sa PC mo at sa pack kung gaano ito makakatulong, kaya subukan sa isang instance at ikaw ang humusga.

## I-on ito

Buksan ang instance. Nasa panel sa kanan ng **Overview** ang **Runtime boost**, may kasamang switch.

![Ang Overview ng isang instance. Nakalista sa panel sa kanan ang Content, Pag-share, Memory at Runtime boost, na naka-off.](crash)

Sa **Mga Setting** ng Portal mismo, sa ilalim ng **Performance**, nandoon ang switch para sa lahat ng instance. Puwedeng may sariling setting ang isang instance sa tab nitong **Mga Setting**, sa ilalim din ng **Performance**.

## Ano ang ginagawa nito

Kapag naka-on ang switch, ito ang nangyayari sa bawat launch ng instance.

| Ano | Detalye |
|---|---|
| Mga setting ng Java | Pinipili ng Portal ang memory at garbage collector ayon sa dami ng mod ng instance at sa laki ng memory ng PC. Nagtitira ito ng sapat na memory para sa Windows. Hindi nito gagalawin ang anumang ikaw ang nagtakda para sa instance, gaya ng memory nito o ng sarili mong mga Java argument para sa collector. |
| Ang mas malakas na graphics card | Sa PC na may dalawang graphics card, gaya ng maraming laptop, itinatakda ng Portal ang setting ng Windows na nagdadala sa Java sa high performance na card. Ito rin ang per-app na setting sa ilalim ng Graphics sa Windows, at para sa user mo lang ito itinatakda. |
| Ang process ng laro | Mas mataas nang kaunti ang priority ng Minecraft, hindi ito isinasama sa pagtitipid ng kuryente ng Windows para sa mga app sa background, at inuuna nito ang mas mabibilis na core sa mga processor na may dalawang uri. |
| Mga performance mod | Tinatanong ng Portal ang Modrinth kung aling mga mod sa isang maikling listahan ang tugma sa bersyon ng Minecraft at loader ng instance, at dina-download ang mga iyon. Nasa listahan ang mga kilalang mod gaya ng Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast at ModernFix, at ang mga katumbas ng mga ito sa Forge at NeoForge. |
| Oras ng launch | Inoorasan ng Portal ang pagsisimula. Pagkatapos nito, may row na **Pag-start** sa Overview, gaya ng “12 s hanggang sa title screen”, at kung paano iyon kumpara sa karaniwan. |

## Tungkol sa mga mod na idinadagdag nito

- Nasa sariling folder ng Portal ang mga ito, hindi sa `mods` folder ng instance, kaya walang nababago sa sariling mga file ng instance.
- Hindi idinadagdag nang doble ang mod na nasa instance na, at nilalaktawan ang mod na hindi kasundo ng isa sa mga mod mo.
- Walang idinadagdag sa plain na instance na walang mod loader.
- May mga loader at bersyon na wala pang nasubukang paraan ang Portal para magpasa ng mod mula sa labas ng `mods` folder. Walang idinadagdag sa mga iyon, at sinasabi iyon ng log.

Nakalista sa tab na **Mga log** ang lahat ng ginawa ng boost sa isang launch, sa mga linyang nagsisimula sa “Portal Runtime”: ang mga Java argument na pinili nito, ang setting ng graphics card, at bawat mod na ipinasa nito.

## Hindi nito mapipigilan ang laro

Kung may hakbang na pumalya, halimbawa hindi sumagot ang Modrinth, lalaktawan iyon ng Portal at sisimulan pa rin ang laro.

## Kung may problema

I-off ang switch at simulan ulit ang laro. Kung nawala ang problema, may kinalaman ang boost, at nasa log ng launch na naka-on ito kung ano ang idinagdag nito. Ito rin ang unang subukan kapag may mod na nagloloko sa isang instance na naka-on ang boost.

## Mas steady na frames

Sa ilalim din ng **Performance**, inaayos ng **Mas steady na frames** ang garbage collector ng Java para maiikli lang ang pause, at mabawasan ang stutter habang nililinis ng laro ang memory. Sa **Garbage collector**, dalawa ang pagpipilian:

- **G1**, na may mga setting na inayos para sa Minecraft. Gumagana ito sa lahat ng bersyon ng Java.
- **Shenandoah**, na may pinakamaikling pause. Kailangan nito ng Java 11 o mas bago.

Habang naka-on ang Runtime boost, ito na mismo ang pumipili ng collector, at hindi ginagamit ang dalawang setting na ito. Puwede ring itakda ang mga ito para sa lahat ng instance, sa **Mga Setting**, sa ilalim ng **Minecraft**.

## Dagdag na memory

Hiwalay na setting ang memory, at madalas ito ang pinakamahalaga sa malaking pack. Tingnan ang [Memory at Java](/help/memory-and-java).
