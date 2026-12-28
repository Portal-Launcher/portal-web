source: 1f3f801f
title: Mga world at backup
seo: Mag-backup at mag-restore ng Minecraft world sa Portal
section: Ang laro mo
description: Kung nasaan ang mga world mo, paano mag-back up at bumalik sa mas lumang kopya, at paano maglipat ng world sa ibang instance.
keywords: backup, paano mag-backup ng minecraft world, saves, save files, i-restore, restore, nawala ang world, world lost, corrupted world, sirang world, na-delete na world, mag-import ng world, kopyahin ang world, world folder, map, quick play
---
May sariling mga world ang bawat instance. Nasa tab na **Mga world** ng instance ang mga ito, kasama ang game mode, ang laki at kung kailan mo huling nilaro.

![Ang tab na Mga world ng isang instance, may isang card para sa bawat world. May mga button na Maglaro at I-back up ang bawat card, at nasa itaas ng mga ito ang button na Mag-import ng world.](worlds)

## Mag-back up ng world

Pindutin ang **I-back up** sa card ng world. Gagawa ang Portal ng kopya ng world sa lagay nito ngayon at itatabi ito kasama ng instance.

Ordinaryong zip ng world ang backup, kaya puwede itong i-import saanman tumatanggap ng zip ng world. Kung walang nagbago sa world mula noong huling backup, walang gagawing bagong kopya.

## Mag-back up bago ang bawat launch

Kaya itong gawin ng Portal para sa iyo. Naka-off ito hanggang i-on mo, sa bawat instance na gusto mong magkaroon nito.

1. Buksan ang instance at pumunta sa tab nitong **Mga Setting**.
2. Sa ilalim ng **Mga backup ng world**, i-on ang **I-back up ang mga world bago ang bawat launch**.
3. Itakda ang **Ilang backup ang pananatilihin** sa 3, 5, 10 o 20.

Ang mga world lang na nagbago mula noong huling backup ang kinokopya. Para sa bawat world ang numerong iyon. Dine-delete ang mga mas lumang backup para magkalugar, maliban sa mga ginawa mo mismo gamit ang **I-back up**.

## Bumalik sa isang backup

1. Buksan ang menu ng world sa card nito at piliin ang **Mag-restore ng backup**.
2. Piliin kung saang backup ka babalik.
3. Pindutin ang **I-restore**.

Sine-save muna bilang bagong backup ang world sa lagay nito ngayon, kaya puwede ring bawiin ang pag-restore.

## Laruin agad ang isang world

Sinisimulan ng **Maglaro** sa card ng world ang laro at diretsong binubuksan ang world na iyon, wala nang title screen. Kailangan ng sapat na bagong bersyon ng Minecraft para makadiretso sa world. Kung mas luma, buksan ang world mula sa menu ng laro mismo.

Kung gusto mong iisang world ang laging buksan ng isang instance, pumunta sa tab nitong **Mga Setting** at itakda ang **Kapag nagsimula ang laro** sa **Isang world**. Lumalabas lang ang pagpipiliang iyon kapag kaya ito ng Minecraft ng instance.

## Magdala ng world dito

Pindutin ang **Mag-import ng world** at pumili ng `.zip`, o i-drop ang isang world folder o `.zip` kahit saan sa tab na Mga world.

## Kopyahin ang world sa ibang instance

Buksan ang menu ng world at piliin ang **Kopyahin sa ibang instance**. Mananatili ang orihinal kung nasaan ito.

> Hindi na maibabalik sa mas lumang Minecraft ang world na nabuksan na sa mas bago. Kopyahin ito, at itabi ang orihinal, bago mo subukan sa mas bagong bersyon.

## Mag-delete ng world

Piliin ang **I-delete** sa menu ng world. Hindi ito basta itinatapon: inililipat ito sa mga backup ng instance, at mag-aalok ang Portal ng **I-undo**. Kung mamaya mo pa maisipan, inililista ng button na **Na-delete** sa tab na Mga world ang mga na-delete mo, at may **I-restore** ang bawat isa.

Hindi puwedeng i-delete ang world habang bukas ito sa laro.

## Nasaan ang mga file

| Ano | Saan |
|---|---|
| Mga world | Sa `saves` folder sa loob ng `minecraft` folder ng instance, na `.minecraft` ang pangalan sa ilang instance |
| Mga backup | Sa `backups\worlds` folder sa loob ng folder ng instance, isang folder para sa bawat world |

Diretso roon ang **Buksan ang folder** sa menu ng world. Dahil nasa loob ng instance ang mga backup, kasama silang nawawala kapag nag-delete ka ng instance. Kung gusto mo ng kopyang ligtas kahit ganoon, [i-export ang instance](/help/export-and-import) kasama ang mga world nito, o kopyahin sa ibang lugar ang mga zip ng backup.

Sa **Mga Setting**, sa **Storage**, makikita kung gaano kalaking space ang gamit ng lahat ng backup mo.
{{#config.accounts}}{{#config.sharedWorlds}}

## Mag-share ng world sa mga kaibigan

Puwede kayong magsalitan ng mga kaibigan mo sa pagho-host ng iisang world, nang walang server. Tingnan ang [Mag-share ng world](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
