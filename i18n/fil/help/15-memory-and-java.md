source: 4d96bd1a
title: Memory at Java
seo: Mga setting ng memory at Java sa Portal Launcher
section: Ang laro mo
description: Dagdagan o bawasan ang memory ng Minecraft, para sa lahat ng instance o sa isa lang, at hayaan ang Portal na pumili ng tamang Java o ikaw ang pumili.
keywords: ram, memory, dagdagan ang ram ng minecraft, paano mag-allocate ng ram, allocate more ram, out of memory, kulang ang memory, xmx, xms, java, jdk, jre, java version, maling java, wrong java, temurin, zulu, jvm arguments, java arguments, garbage collector, lag
---
Sa Java tumatakbo ang Minecraft, at sinasabihan ang Java kung gaano karaming memory ang puwedeng gamitin ng laro. Portal ang nagtatakda ng dalawang ito para sa iyo. Baguhin lang kapag humihingi ang isang pack ng mas maraming memory, o kapag sinabi ng laro na naubusan ito.

## Gaano karaming memory ang ibibigay

Sa unang bukas ng Portal, itinatakda nito ang memory ayon sa mayroon ang PC mo. Hindi ito umaabot sa 75% ng memory ng PC at hindi bumababa sa 1 GB.

Hindi laging mas mabuti ang mas marami. Ito mismo ang payo sa setting: kailangan ng malalaking modpack ng mas marami, pero hindi bibilis ang laro kapag sobra-sobra ang ibinigay mo sa kailangan nito.

## Baguhin para sa lahat ng instance

Buksan ang **Mga Setting**, tapos **Minecraft**. Ito ang laman ng grupong **Memory**:

| Setting | Ano ito |
|---|---|
| **Memory para sa laro** | Ang pinakamaraming memory na puwedeng gamitin ng Minecraft. Ito ang dapat baguhin. |
| **Panimulang memory** | Ang kinukuha agad ng Java pagsimula ng laro, bago ito umabot sa halagang nasa itaas. |
| **Magbabala kapag kulang ang memory ng PC** | Bago ang launch, tinitingnan ng Portal kung may ganoong karaming memory na libre ang PC, at sinasabihan ka kapag wala. |

## Baguhin para sa isang instance

Puwedeng mas marami ang memory ng isang mabigat na modpack kaysa sa iba.

1. Buksan ang instance at pumunta sa tab nitong **Mga Setting**.
2. Sa ilalim ng **Java at memory**, baguhin ang **Memory**. Ipinapakita ng Portal sa tabi nito kung gaano karami ang inirerekomenda.

Para sa instance na ito lang ang row na binago mo. Ibinabalik ito ng arrow sa tabi nito sa kung ano ang nasa **Mga Setting**.

Kapag gumagawa ka ng instance, nasa **Advanced** ng window na **Bagong instance** ang **Bigyan ng sariling limit ang instance na ito** para sa ganito ring bagay.

## Kapag kulang

- Kung nag-crash ang laro dahil naubusan ng memory, sasabihin iyon sa Overview ng instance at mag-aalok itong dagdagan. Tingnan ang [Ayusin ang crash](/help/fix-a-crash).
- Kung walang ganoong karaming libreng memory ang PC kapag pinindot mo ang **Maglaro**, magtatanong muna ang Portal, at mag-aalok na simulan ang laro nang mas kaunti ang memory.

## Java

Hayaang naka-on ang **Portal na ang bahala sa Java**. Dina-download ng Portal ang tamang Java para sa bawat bersyon ng Minecraft at pinapanatili itong updated. Magkakaibang bersyon ng Java ang kailangan ng magkakaibang bersyon ng Minecraft, at ito ang madalas magkamali kapag mano-manong itinakda.

Nasa **Mga Setting** ang iba pang pagpipilian, sa ilalim ng **Minecraft**, sa grupong **Java**:

| Setting | Ano ang ginagawa nito |
|---|---|
| **Mag-download ng Java kapag walang tugma** | Pinapayagan ang Portal na kumuha ng Java kapag walang tugma sa bersyon ng Minecraft sa mga nasa PC. |
| **Ito na lang ang gamiting Java** | Pumipili ng iisang Java para sa lahat ng instance. Puwedeng hanapin ng Portal ang mga nasa PC na, o gamitin mo ang **Mag-browse**. |
| **Kumuha ng ibang Java** | Nagda-download ng isang partikular na Java sa sariling folder ng Portal, para sa pack na nangangailangan ng bersyon o brand na hindi pipiliin ng Portal. Eclipse Temurin at Azul Zulu ang puwedeng pagpilian. |
| **Mga Java argument** | Mga dagdag na opsyon sa command na nagsisimula ng laro. Huwag isama ang `-Xmx` at `-Xms`: ang mga setting ng memory sa itaas ang nagsusulat ng mga iyon. |
| **Laktawan ang pagsusuri sa bersyon ng Java** | Hinahayaang magsimula ang laro sa Java na hindi suportado ng bersyon ng Minecraft nito. Kadalasan, magka-crash ito. Kailangan ito ng ilang lumang modpack. |

May ilang row na lumalabas lang kapag naka-on ang **Mga advanced na setting**, sa ibaba ng listahan ng Mga Setting.

## Ibang Java para sa isang instance

Sa tab na **Mga Setting** ng instance, sa ilalim ng **Java at memory**, pindutin ang **Gumamit ng iba** sa tabi ng **Java**, o hanapin ito gamit ang **Mag-browse**. Mula noon, laging sa Java na pinili mo magsisimula ang instance, at hindi iyon ia-update o papalitan ng Portal.

## Kung saan nakalagay ang Java

Sa **Folder ng Java** ine-extract ang mga bersyon ng Java na dina-download ng Portal. Nasa **Mga Setting** ito, sa ilalim ng **Mga folder**, at sa simula, ito ang `java` folder sa loob ng data folder ng Portal.

## Pag-tune

Binabago ng **Mas steady na frames** at **Garbage collector** kung paano nililinis ng Java ang memory habang tumatakbo ang laro. Nasa [Runtime boost](/help/runtime-boost) ang tungkol sa mga ito, pati ang switch na nagtatakda ng mga ito para sa iyo.

## Gaano karami ang ibibigay

Sapat na ang 2 hanggang 4 GB sa plain na Minecraft, at 6 hanggang 8 GB naman ang kailangan ng malalaking pack. [Gaano karaming RAM ang kailangan ng Minecraft](/allocate-more-ram-to-minecraft)
